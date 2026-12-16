import type { Metadata } from "next";
import { langAlternates } from "@/lib/seo";
export const metadata: Metadata = { alternates: langAlternates("/promoter-rules"), openGraph: { url: "/promoter-rules" } };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
