import type { Metadata } from "next";
// i278 legacy route explained + noindex: no on-site checkout exists.
export const metadata: Metadata = {
  title: "No on-site checkout — Iftopia",
  description: "Iftopia has no checkout: promoters apply to campaigns and earn US dollars per million counted views, paid via Payment Methods to bKash, Nagad or Binance.",
  robots: { index: false, follow: true },
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
