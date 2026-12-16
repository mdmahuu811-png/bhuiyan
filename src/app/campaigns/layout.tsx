import type { Metadata } from "next";
import { langAlternates } from "@/lib/seo";
// i214: own canonical/hreflang — root alternates "/" was inherited, telling
// search engines /campaigns is a homepage duplicate. Title drops "Live"
// (demo/sample campaigns are labelled on-page; "Live" conflicted).
export const metadata: Metadata = {
  title: "Campaigns — Iftopia",
  description: "Logo-promotion campaigns posted by Iftopia. Promoters apply free and earn per million counted views in US dollars ($).",
  alternates: langAlternates("/campaigns"),
  openGraph: { title: "Campaigns — Iftopia", description: "Logo-promotion campaigns posted by Iftopia. Promoters apply free and earn per million counted views in US dollars ($).", type: "website", url: "/campaigns" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
