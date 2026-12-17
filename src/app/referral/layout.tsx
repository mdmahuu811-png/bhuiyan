import type { Metadata } from "next";
import { langAlternates } from "@/lib/seo";
// i218 rounds35-45: own canonical/og — root layout alternates "/" was
// inherited by every child route, telling search engines each page is a
// homepage duplicate (faq canonical P0, round37/38/40).
export const metadata: Metadata = { title: "Referral programme (preview) — Iftopia", description: "Invite-link preview. Referral rewards are not live, no reward amount is promised, and invite attribution is not recorded yet.", alternates: langAlternates("/referral"), robots: { index: false, follow: false }, openGraph: { url: "/referral" } };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
