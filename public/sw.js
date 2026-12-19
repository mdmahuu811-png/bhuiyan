// Iftopia SW v11 (i373): named caches, essential shell awaited, optional
// assets best-effort, update waits for user (SKIP_WAITING message) so a
// dirty form is never reloaded under the user. Navigations network-first.
// i280 private routes are explicitly excluded in code below, not just in
// this comment: their HTML/data is never written to any cache.
const SHELL_CACHE = "iftopia-shell-v16";
const RUNTIME_CACHE = "iftopia-runtime-v16";
const ESSENTIAL = ["/offline"];
const OPTIONAL = ["/icon.svg", "/api/img224/poster?v=234", "/api/img224/mascot?v=234", "/api/img224/wordmark?v=234"]; // i402 auth poster precached for cold PWA
const MAX_ENTRIES = 80, IMG_TTL = 7 * 24 * 3600 * 1000;
async function trim(cache) { const ks = await cache.keys(); for (const k of ks.slice(0, Math.max(0, ks.length - MAX_ENTRIES))) await cache.delete(k); }
async function putStamped(cache, request, response) {
  try { // overnight-local cache failure must never discard a good network response
    const h = new Headers(response.headers); h.set("x-sw-cached-at", String(Date.now()));
    h.delete("content-encoding"); h.delete("content-length"); h.delete("set-cookie"); // decoded blob: stale encoding/length corrupts replay
    await cache.put(request, new Response(await response.clone().blob(), { status: response.status, headers: h }));
    await trim(cache);
  } catch { /* quota/206: caller still returns the network response */ }
}
self.addEventListener("install", (e) => { e.waitUntil((async () => { // i402r12 NO unconditional skipWaiting: update waits, banner dirty-gate posts SKIP_WAITING
  const c = await caches.open(SHELL_CACHE);
  await c.addAll(ESSENTIAL);
  await Promise.allSettled(OPTIONAL.map((u) => c.add(u)));
})()); });
self.addEventListener("message", (e) => { if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting(); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys()
  .then((ks) => Promise.all(ks.filter((k) => k.startsWith("iftopia-") && k !== SHELL_CACHE && k !== RUNTIME_CACHE) /* i265 delete only own versioned caches */.map((k) => caches.delete(k))))
  .then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const { request } = e;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return; // overnight-local prefix matched lookalike origins
  const url = new URL(request.url);
  if (url.pathname.startsWith("/api/img224/")) { e.respondWith((async () => { const cache = await caches.open(SHELL_CACHE); const hit = await cache.match(request); // overnight-local stale-while-revalidate + heal failed precache
    const net = fetch(request).then(async (r) => { if (r.ok) await putStamped(cache, request, r); return r; }).catch(() => hit || Response.error());
    return hit || net; })()); return; }
  if (url.pathname.startsWith("/api/") || url.pathname === "/sw.js") return; // i265 never cache identity/API/SW
  // i280 explicit private exclusion: account, money, report and auth routes
  // are network-only. A navigation may fall back to the saved offline page,
  // but the private response itself is never cached or replayed, so one
  // account's pages can never be served to another from this cache.
  const PRIVATE280 = ["/dashboard", "/checkout", "/report", "/claims", "/referral", "/login", "/signup", "/status", "/forgot-password"];
  if (PRIVATE280.some((p) => url.pathname === p || url.pathname.startsWith(p + "/"))) {
    if (request.mode === "navigate") e.respondWith(fetch(request).catch(async () => (await caches.match("/offline")) || Response.error()));
    return;
  }
  if (request.mode === "navigate") { e.respondWith(fetch(request).catch(async () => (await caches.match("/offline")) || Response.error())); return; }
  if (url.pathname.startsWith("/_next/static/")) {
    e.respondWith((async () => {
      const cache = await caches.open(RUNTIME_CACHE);
      try {
        const r = await fetch(request);
        const ct = r.headers.get("content-type") || "";
        const badMime = (url.pathname.endsWith(".css") && !ct.includes("text/css")) || (url.pathname.endsWith(".js") && !ct.includes("javascript"));
        if (r.ok && !badMime && !r.headers.get("set-cookie")) await putStamped(cache, request, r);
        if (!r.ok) return (await cache.match(request)) || r; // overnight-local static 5xx falls back to cached chunk
        if (!badMime) return r;
        return (await cache.match(request)) || r;
      } catch { return (await cache.match(request)) || Response.error(); }
    })());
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
