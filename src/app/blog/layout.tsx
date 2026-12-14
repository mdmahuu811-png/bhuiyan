import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Blog — bhuiyan",
  description: "Guides for brands and creators: per-million-views pricing, verification, held payments. English + বাংলা.",
  openGraph: { title: "Blog — bhuiyan", description: "Guides for brands and creators: per-million-views pricing, verification, held payments. English + বাংলা.", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
