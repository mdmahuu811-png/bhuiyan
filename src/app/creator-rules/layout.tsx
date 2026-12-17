import type { Metadata } from "next";
import { langAlternates } from "@/lib/seo";
// i297 canonical parity: /creator-rules 308-redirects to /promoter-rules, so canonical/OG name the target, never the legacy slug.
// i218 rounds35-45: own canonical/og — root layout alternates "/" was
// inherited by every child route, telling search engines each page is a
// homepage duplicate (faq canonical P0, round37/38/40).
export const metadata: Metadata = { alternates: langAlternates("/promoter-rules"), openGraph: { url: "/promoter-rules" } };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
