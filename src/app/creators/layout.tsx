import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Find Creators — Iftopia",
  description: "Browse verified Bangladeshi creators by category, platform, district, budget and average views.",
  openGraph: { title: "Find Creators — Iftopia", description: "Browse verified Bangladeshi creators by category, platform, district, budget and average views.", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
