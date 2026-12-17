/** @type {import('next').NextConfig} */
// i217 rounds24/28 security headers + perf budget: compression on,
// no powered-by header, strict mode, clickjacking/sniffing/referrer
// protections on every route (no CSP yet — inline splash/theme
// scripts would break; add nonce CSP as its own tested batch).
const nextConfig = {
  reactStrictMode: true,
  compress: true,
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
  async redirects() { return [{ source: "/creator-rules", destination: "/promoter-rules", permanent: true },
    { source: "/blog/niches-cheapest-reach", destination: "/blog/niches-strong-reach", permanent: true }, // i244 slug claim
    { source: "/blog/held-payments-explained", destination: "/blog/pending-to-available-explained", permanent: true }, // i244
    { source: "/promoters", destination: "/creators", permanent: true }, // i292 directory root, never promoter-not-found
    { source: "/help/how-it-works", destination: "/help", permanent: true }, // i282 legacy sitemap-listed help URL, no such article: land on Help Centre, never a generic not-found
    { source: "/help/create-campaign", destination: "/help/how-campaigns-are-posted", permanent: true }]; }, // i296 old slug implied brand posting; article is promoter truth: Iftopia posts every campaign
  async headers() {
    return [
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }, { key: "Service-Worker-Allowed", value: "/" }] },
      { source: "/api/version", headers: [{ key: "Cache-Control", value: "no-store, max-age=0" }] },
      { source: "/_next/static/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      { source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }, /* i222 round78 */
      { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" }, /* i223 Google sign-in popup still works */
      { key: "X-Permitted-Cross-Domain-Policies", value: "none" }, /* i223 */
      { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self' 'unsafe-inline' https://*.firebaseapp.com https://apis.google.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; media-src 'self' data: blob:; connect-src 'self' https://*.googleapis.com https://*.firebaseio.com wss://*.firebaseio.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com; frame-src https://*.firebaseapp.com https://accounts.google.com; object-src 'none'; base-uri 'self'; frame-ancestors 'self'; worker-src 'self' blob:; manifest-src 'self'; font-src 'self' data:; form-action 'self'; upgrade-insecure-requests" } /* i314 pass2 round17 */, /* i234 CSP enforced, same origins as report-only */
      { key: "Origin-Agent-Cluster", value: "?1" }, /* i314 pass2 round17 process isolation */
      { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=(), payment=()" },
    ]}];
  },
};
export default nextConfig;
