import type { Metadata } from "next";
import { langAlternates } from "@/lib/seo"; // i218 own canonical, root "/" leak fixed
export const metadata: Metadata = { alternates: langAlternates("/blog"),   title: "Blog — Iftopia",
  description: "Guides for promoters: per-million-views pricing, verification and Pending to Available earnings. English, বাংলা, हिन्दी, नेपाली.",
  openGraph: { url: "/blog", title: "Blog — Iftopia", description: "Guides for promoters: per-million-views pricing, verification and Pending to Available earnings. English, বাংলা, हिन्दी, नेपाली.", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
