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
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }, /* i222 round78 */
      { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=(), payment=()" },
    ]}];
  },
};
export default nextConfig;
