import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Dashboard — Iftopia",
  description: "Your overview, campaigns, applications, orders, earnings, profile and settings.",
  robots: { index: false, follow: false }, // i314 pass2 round18: private dashboard noindex meta too (robots.txt is crawl guidance, not indexing control)
  openGraph: { title: "Dashboard — Iftopia", description: "Your overview, campaigns, applications, orders, earnings, profile and settings.", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
