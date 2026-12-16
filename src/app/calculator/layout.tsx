import type { Metadata } from "next";
import { langAlternates } from "@/lib/seo"; // i218 own canonical, root "/" leak fixed
export const metadata: Metadata = { alternates: langAlternates("/calculator"),   title: "Views Calculator — Iftopia",
  description: "Model per-million-views pricing with your own rate. Budget to views and views to cost.",
  openGraph: { url: "/calculator", title: "Views Calculator — Iftopia", description: "Model per-million-views pricing with your own rate. Budget to views and views to cost.", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
