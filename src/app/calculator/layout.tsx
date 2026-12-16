import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Views Calculator — Iftopia",
  description: "Model per-million-views pricing with your own rate. Budget to views and views to cost.",
  openGraph: { title: "Views Calculator — Iftopia", description: "Model per-million-views pricing with your own rate. Budget to views and views to cost.", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
