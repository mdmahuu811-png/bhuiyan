import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Dashboard — bhuiyan",
  description: "Your overview, campaigns, applications, packages, orders, portfolio, earnings, profile and settings.",
  openGraph: { title: "Dashboard — bhuiyan", description: "Your overview, campaigns, applications, packages, orders, portfolio, earnings, profile and settings.", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
