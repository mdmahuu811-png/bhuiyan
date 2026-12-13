/** @type {import('next').NextConfig} */
// Iteration 10 perf budget: compression on, no powered-by header, strict mode.
const nextConfig = {
  reactStrictMode: true,
  compress: true,
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
};
export default nextConfig;
