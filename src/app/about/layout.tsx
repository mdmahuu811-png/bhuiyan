import type { Metadata } from "next";
import { langAlternates } from "@/lib/seo";
// i218 rounds35-45: own canonical/og — root layout alternates "/" was
// inherited by every child route, telling search engines each page is a
// homepage duplicate (faq canonical P0, round37/38/40).
export const metadata: Metadata = { title: "About — Iftopia", description: "Logo-promotion campaigns posted by Iftopia. Promoters on Facebook, TikTok and YouTube earn US dollars per million counted views; payout by bKash, Nagad or Binance.", alternates: langAlternates("/about"), openGraph: { url: "/about", title: "About — Iftopia" } }; // i273 metadata in layout, page is client-localised
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
