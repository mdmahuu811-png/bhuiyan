import type { Metadata } from "next";
import { langAlternates } from "@/lib/seo"; // i218 own canonical, root "/" leak fixed
export const metadata: Metadata = { alternates: langAlternates("/creators"),   title: "Find Creators — Iftopia",
  description: "Browse verified Bangladeshi creators by category, platform, district, budget and average views.",
  openGraph: { url: "/creators", title: "Find Creators — Iftopia", description: "Browse verified Bangladeshi creators by category, platform, district, budget and average views.", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
