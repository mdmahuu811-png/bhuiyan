import type { Metadata } from "next";
import { langAlternates } from "@/lib/seo";
// i218 rounds35-45: own canonical/og — root layout alternates "/" was
// inherited by every child route, telling search engines each page is a
// homepage duplicate (faq canonical P0, round37/38/40).
export const metadata: Metadata = { title: "Get started — Iftopia", description: "Join as a promoter, log in, or browse campaigns. Logo promotion paid per million counted views.", alternates: langAlternates("/get-started"), openGraph: { url: "/get-started" } };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
