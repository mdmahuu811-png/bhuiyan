import type { Metadata } from "next";
import { langAlternates } from "@/lib/seo";
// i218 rounds35-45: own canonical/og — root layout alternates "/" was
// inherited by every child route, telling search engines each page is a
// homepage duplicate (faq canonical P0, round37/38/40).
// i279 claim registry is a utility page, not search content: noindex,
// kept crawlable in robots.ts so the directive can actually be read.
export const metadata: Metadata = { alternates: langAlternates("/claims"), robots: { index: false, follow: true }, openGraph: { url: "/claims" } };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
