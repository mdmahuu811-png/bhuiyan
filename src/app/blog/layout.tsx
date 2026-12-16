import type { Metadata } from "next";
import { langAlternates } from "@/lib/seo"; // i218 own canonical, root "/" leak fixed
export const metadata: Metadata = { alternates: langAlternates("/blog"),   title: "Blog — Iftopia",
  description: "Guides for promoters: per-million-views pricing, verification, held payments. English + বাংলা.",
  openGraph: { url: "/blog", title: "Blog — Iftopia", description: "Guides for promoters: per-million-views pricing, verification, held payments. English + বাংলা.", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
