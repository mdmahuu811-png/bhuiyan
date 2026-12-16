import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Iftopia — Logo Promotion Marketplace",
    short_name: "Iftopia",
    description: "Promoters apply to logo-promotion campaigns and earn US dollars per million counted views.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: "#6d28d9",
    lang: "en",
    categories: ["business", "productivity"], // i234 promoter, not shopping
    icons: [
      { src: "/icon", sizes: "512x512", type: "image/png", purpose: "maskable" }, // i233 maskable declared
      { src: "/icon", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon", sizes: "48x48", type: "image/png", purpose: "any" },
      // i202  transparent mascot only everywhere, no cream tile.
      { src: "/apple-icon", sizes: "180x180", type: "image/png", purpose: "any" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
    shortcuts: [
      { name: "Browse campaigns", url: "/campaigns" },
      { name: "My Applications", url: "/dashboard/applications" },
      { name: "Views calculator", url: "/calculator" },
    ],
  };
}
