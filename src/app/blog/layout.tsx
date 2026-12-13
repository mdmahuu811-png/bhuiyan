import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Blog — bhuiyan",
  description: "Guides for brands and creators: per-million-views pricing, verification, held payments. বাংলা + English.",
  openGraph: { title: "Blog — bhuiyan", description: "Guides for brands and creators: per-million-views pricing, verification, held payments. বাংলা + English.", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
