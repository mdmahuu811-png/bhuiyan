import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Log in — bhuiyan", robots: { index: false, follow: true }, // I23 SEO
  description: "Log in to your bhuiyan dashboard: campaigns, orders, messages and wallet.",
  openGraph: { title: "Log in — bhuiyan", description: "Log in to your bhuiyan dashboard: campaigns, orders, messages and wallet.", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
