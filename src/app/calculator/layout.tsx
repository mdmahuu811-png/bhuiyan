import type { Metadata } from "next";
import { langAlternates } from "@/lib/seo"; // i218 own canonical, root "/" leak fixed
export const metadata: Metadata = { alternates: langAlternates("/calculator"),   title: "Views Calculator — Iftopia",
  description: "Estimate promoter earnings per million counted views at your own rate. Illustrative maths only, not a platform rate.",
  openGraph: { url: "/calculator", title: "Views Calculator — Iftopia", description: "Estimate promoter earnings per million counted views at your own rate. Illustrative maths only, not a platform rate.", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
