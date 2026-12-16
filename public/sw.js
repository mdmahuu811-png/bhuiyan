// Iftopia SW v9 (i235): named caches, essential shell awaited, optional
// assets best-effort, update waits for user (SKIP_WAITING message) so a
// dirty form is never reloaded under the user. Navigations network-first,
// dashboard never cached.
const SHELL_CACHE = "iftopia-shell-v9";
const RUNTIME_CACHE = "iftopia-runtime-v9";
const ESSENTIAL = ["/offline"];
const OPTIONAL = ["/icon.svg"];
const MAX_ENTRIES = 80, IMG_TTL = 7 * 24 * 3600 * 1000;
async function trim(cache) { const ks = await cache.keys(); for (const k of ks.slice(0, Math.max(0, ks.length - MAX_ENTRIES))) await cache.delete(k); }
async function putStamped(cache, request, response) {
  const h = new Headers(response.headers); h.set("x-sw-cached-at", String(Date.now()));
  await cache.put(request, new Response(await response.clone().blob(), { status: response.status, headers: h }));
  await trim(cache);
}
self.addEventListener("install", (e) => { e.waitUntil((async () => {
  const c = await caches.open(SHELL_CACHE);
  await c.addAll(ESSENTIAL);
  await Promise.allSettled(OPTIONAL.map((u) => c.add(u)));
})()); });
self.addEventListener("message", (e) => { if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting(); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys()
  .then((ks) => Promise.all(ks.filter((k) => k !== SHELL_CACHE && k !== RUNTIME_CACHE).map((k) => caches.delete(k))))
  .then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const { request } = e;
  if (request.method !== "GET" || !request.url.startsWith(self.location.origin)) return;
  const url = new URL(request.url);
  if (url.pathname === "/api/version" || url.pathname === "/sw.js") return; // never cache identity/SW
  if (request.mode === "navigate") { e.respondWith(fetch(request).catch(async () => (await caches.match("/offline")) || Response.error())); return; }
  if (url.pathname.startsWith("/_next/static/")) {
    e.respondWith(fetch(request).then(async (r) => { if (r.ok) await putStamped(await caches.open(RUNTIME_CACHE), request, r); return r; }).catch(() => caches.match(request)));
    return;
  }
  e.respondWith((async () => {
    const cache = await caches.open(RUNTIME_CACHE); const hit = await cache.match(request);
    const fresh = hit && Date.now() - Number(hit.headers.get("x-sw-cached-at") || 0) < IMG_TTL;
    if (hit && fresh) return hit;
    try { const r = await fetch(request);
      if (r.ok && /\.(?:svg|png|webp|woff2?)$/.test(url.pathname)) await putStamped(cache, request, r);
      return r;
    } catch { return hit || Response.error(); }
  })());
});
