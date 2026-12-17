import type { Metadata } from "next";
// i297 legacy brand-implying slug: explained + noindex, own canonical,
// never in sitemap, never inherits the root homepage canonical.
export const metadata: Metadata = { title: "Promoters are not hired directly — Iftopia", description: "Iftopia posts logo-promotion campaigns; promoters apply and earn US dollars per million counted views. No company or brand accounts, no direct hiring.", alternates: { canonical: "/hire-creator" }, robots: { index: false, follow: true } };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
