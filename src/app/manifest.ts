import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Iftopia — Logo Promotion Marketplace",
    short_name: "Iftopia",
    description: "Hire verified creators, pay per million verified views.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: "#6d28d9",
    lang: "en",
    categories: ["business", "shopping"],
    icons: [
      { src: "/icon", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon", sizes: "48x48", type: "image/png", purpose: "any" },
      // i197: /icon is transparent (tab favicon) — maskable stays on
      // icon.svg with its cream tile so Android does not crop/whiten it.
      { src: "/apple-icon", sizes: "180x180", type: "image/png", purpose: "any" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Find creators", url: "/creators" },
      { name: "Campaigns", url: "/campaigns" },
      { name: "Views calculator", url: "/calculator" },
    ],
  };
}
