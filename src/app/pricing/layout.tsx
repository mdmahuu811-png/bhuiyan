import type { Metadata } from "next";
import { langAlternates } from "@/lib/seo";
// i218 rounds35-45: own canonical/og — root layout alternates "/" was
// inherited by every child route, telling search engines each page is a
// homepage duplicate (faq canonical P0, round37/38/40).
export const metadata: Metadata = { title: "Pricing — Iftopia", description: "Free promoter account and per-million-views earnings in US dollars. Campaigns posted by Iftopia; payout bKash, Nagad or Binance.", alternates: langAlternates("/pricing"), openGraph: { url: "/pricing" } };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
