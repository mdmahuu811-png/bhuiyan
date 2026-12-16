import type { Metadata } from "next";
import { langAlternates } from "@/lib/seo";
// i218 rounds35-45: own canonical/og — root layout alternates "/" was
// inherited by every child route, telling search engines each page is a
// homepage duplicate (faq canonical P0, round37/38/40).
export const metadata: Metadata = { title: "Contact — Iftopia", description: "Contact Iftopia support about campaigns, proof or payouts.", alternates: langAlternates("/contact"), openGraph: { url: "/contact" } };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
