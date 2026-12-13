import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Help Centre — bhuiyan",
  description: "Answers for brands and creators in Bangla and English: accounts, verification, payouts, disputes.",
  openGraph: { title: "Help Centre — bhuiyan", description: "Answers for brands and creators in Bangla and English: accounts, verification, payouts, disputes.", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
