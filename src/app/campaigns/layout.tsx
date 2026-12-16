import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Live Campaigns — Iftopia",
  description: "Logo-promotion campaigns posted by Iftopia. Promoters apply free and earn per million counted views in US dollars ($).",
  openGraph: { title: "Live Campaigns — Iftopia", description: "Logo-promotion campaigns posted by Iftopia. Promoters apply free and earn per million counted views in US dollars ($).", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
