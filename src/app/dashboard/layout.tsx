import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Dashboard — Iftopia",
  description: "Your overview, campaigns, applications, orders, earnings, profile and settings.",
  openGraph: { title: "Dashboard — Iftopia", description: "Your overview, campaigns, applications, orders, earnings, profile and settings.", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
