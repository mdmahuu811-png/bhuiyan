// bhuiyan PWA service worker v6 (iteration 143): network-first for
// navigations AND static chunks so a fresh deploy never mixes old
// HTML/chunks (first-load "Something went wrong" root cause); cache
// is only an offline fallback. Dashboard HTML is never cached.
const CACHE = "bhuiyan-v7"; // i233 bump: old caches deleted on activate, no stale shell
const SHELL = ["/offline", "/icon.svg"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const { request } = e;
  if (request.method !== "GET" || !request.url.startsWith(self.location.origin)) return;
  const url = new URL(request.url);
  if (request.mode === "navigate") {
    e.respondWith(fetch(request).catch(async () => caches.match("/offline")));
    return;
  }
  if (url.pathname.startsWith("/_next/static/")) {
    e.respondWith(fetch(request).then((r) => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(request, copy)); }
      return r;
    }).catch(() => caches.match(request)));
    return;
  }
  e.respondWith(caches.match(request).then((hit) => hit || fetch(request).then((r) => {
    if (r.ok && /\.(?:svg|png|woff2?)$/.test(url.pathname)) {
      const copy = r.clone();
      caches.open(CACHE).then((c) => c.put(request, copy));
    }
    return r;
  })));
});
