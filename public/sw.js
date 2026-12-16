// Iftopia PWA service worker v8 (i234): network-first navigations/static,
// dashboard never cached, image/font cache capped + TTL so it cannot grow
// forever. Cache is offline fallback only, never a stale shell.
const CACHE = "bhuiyan-v8";
const SHELL = ["/offline", "/icon.svg"];
const MAX_ENTRIES = 80, IMG_TTL = 7 * 24 * 3600 * 1000;
async function trim(cache) { const ks = await cache.keys(); for (const k of ks.slice(0, Math.max(0, ks.length - MAX_ENTRIES))) await cache.delete(k); }
async function putStamped(cache, request, response) {
  const h = new Headers(response.headers); h.set("x-sw-cached-at", String(Date.now()));
  await cache.put(request, new Response(await response.clone().blob(), { status: response.status, headers: h }));
  await trim(cache);
}
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const { request } = e;
  if (request.method !== "GET" || !request.url.startsWith(self.location.origin)) return;
  const url = new URL(request.url);
  if (request.mode === "navigate") { e.respondWith(fetch(request).catch(async () => caches.match("/offline"))); return; }
  if (url.pathname.startsWith("/_next/static/")) {
    e.respondWith(fetch(request).then(async (r) => { if (r.ok) await putStamped(await caches.open(CACHE), request, r); return r; }).catch(() => caches.match(request)));
    return;
  }
  e.respondWith((async () => {
    const cache = await caches.open(CACHE); const hit = await cache.match(request);
    const fresh = hit && Date.now() - Number(hit.headers.get("x-sw-cached-at") || 0) < IMG_TTL;
    if (hit && fresh) return hit;
    try { const r = await fetch(request);
      if (r.ok && /\.(?:svg|png|webp|woff2?)$/.test(url.pathname)) await putStamped(cache, request, r);
      return r;
    } catch { return hit || Response.error(); }
  })());
});
