import type { Metadata } from "next";
// i265/i279 offline own canonical + noindex, never inherits root canonical.
export const metadata: Metadata = { title: "Offline — Iftopia", alternates: { canonical: "/offline" }, robots: { index: false, follow: false } };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
