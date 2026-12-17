import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Iftopia — Logo Promotion for Promoters",
    short_name: "Iftopia",
    description: "Promoters apply to logo-promotion campaigns and earn US dollars per million counted views.",
    id: "/",
    start_url: "/dashboard/campaigns", // i307 installed app opens like an app, login gate when signed out
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"], // i307 app window, never browser chrome first
    orientation: "portrait",
    background_color: "#faf9f7", // i307 splash matches in-app splash cream
    theme_color: "#6217ee",
    lang: "en",
    categories: ["business", "productivity"], // i234 promoter, not shopping
    icons: [
      // i279 declared sizes must match the real asset: /icon is one 512px
      // transparent mascot, not separate 192/48 files, and the artwork is
      // not padded to the maskable safe zone, so purpose stays "any".
      { src: "/icon", sizes: "512x512", type: "image/png", purpose: "any" },
      // i202  transparent mascot only everywhere, no cream tile.
      { src: "/apple-icon", sizes: "180x180", type: "image/png", purpose: "any" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon-maskable", sizes: "512x512", type: "image/png", purpose: "maskable" }, // i314 padded purple tile, mascot inside maskable safe zone
    ],
    shortcuts: [
      { name: "Browse campaigns", short_name: "Campaigns", description: "Logo-promotion campaigns promoters can apply to", url: "/campaigns" },
      // Signed-out taps land on the labelled login gate, never private data.
      { name: "My Applications", short_name: "Applications", description: "Your campaign applications (log in required)", url: "/dashboard/applications" },
      { name: "Earnings", short_name: "Earnings", description: "Your promoter earnings (log in required)", url: "/dashboard/earnings" },
      { name: "Views calculator", short_name: "Calculator", description: "Estimate promoter earnings per million counted views", url: "/calculator" },
    ],
  };
}
