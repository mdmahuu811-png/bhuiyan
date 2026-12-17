import type { Metadata } from "next";
import { langAlternates } from "@/lib/seo"; // i218 own canonical, root "/" leak fixed
export const metadata: Metadata = { alternates: langAlternates("/categories"),   title: "Categories — Iftopia",
  description: "Browse logo-promotion promoters by category: comedy, beauty, food, tech, village lifestyle and more.",
  openGraph: { url: "/categories", title: "Categories — Iftopia", description: "Browse logo-promotion promoters by category: comedy, beauty, food, tech, village lifestyle and more.", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
