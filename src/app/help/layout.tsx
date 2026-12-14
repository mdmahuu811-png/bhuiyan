import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Help Centre — bhuiyan",
  description: "Answers for promoters in English, Bangla, Hindi and Nepali: accounts, verification, payouts, disputes.",
  openGraph: { title: "Help Centre — bhuiyan", description: "Answers for promoters in English, Bangla, Hindi and Nepali: accounts, verification, payouts, disputes.", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
