import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Dashboard — bhuiyan",
  description: "Your campaigns, applications, orders, messages, earnings and analytics.",
  openGraph: { title: "Dashboard — bhuiyan", description: "Your campaigns, applications, orders, messages, earnings and analytics.", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
