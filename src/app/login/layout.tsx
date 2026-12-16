import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Log in — Iftopia", robots: { index: false, follow: true }, // I23 SEO
  description: "Log in to your Iftopia dashboard: campaigns, applications, orders, earnings, profile and settings.",
  openGraph: { title: "Log in — Iftopia", description: "Log in to your Iftopia dashboard: campaigns, applications, orders, earnings, profile and settings.", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
