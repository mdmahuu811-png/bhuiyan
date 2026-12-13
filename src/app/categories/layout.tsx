import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Categories — bhuiyan",
  description: "Browse logo-promotion creators by category: comedy, beauty, food, tech, village lifestyle and more.",
  openGraph: { title: "Categories — bhuiyan", description: "Browse logo-promotion creators by category: comedy, beauty, food, tech, village lifestyle and more.", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
