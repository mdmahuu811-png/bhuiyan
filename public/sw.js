// bhuiyan PWA service worker: offline shell + runtime cache (iteration 4)
const CACHE = "bhuiyan-v4";
const SHELL = ["/", "/offline", "/creators", "/campaigns", "/calculator", "/icon.svg"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const { request } = e;
  if (request.method !== "GET" || !request.url.startsWith(self.location.origin)) return;
  if (request.mode === "navigate") {
    e.respondWith(fetch(request).then((r) => {
      const copy = r.clone();
      caches.open(CACHE).then((c) => c.put(request, copy));
      return r;
    }).catch(async () => (await caches.match(request)) || caches.match("/offline")));
    return;
  }
  e.respondWith(caches.match(request).then((hit) => hit || fetch(request).then((r) => {
    if (r.ok && /\.(?:js|css|svg|png|woff2?)$/.test(new URL(request.url).pathname)) {
      const copy = r.clone();
      caches.open(CACHE).then((c) => c.put(request, copy));
    }
    return r;
  })));
});
