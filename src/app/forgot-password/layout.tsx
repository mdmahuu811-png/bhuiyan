import type { Metadata } from "next";
import { langAlternates } from "@/lib/seo";
// i232 own canonical, never inherited root.
export const metadata: Metadata = {
  title: "Forgot password — Iftopia",
  description: "Reset your Iftopia promoter account password with a secure email link.",
  alternates: langAlternates("/forgot-password"),
  robots: { index: false, follow: true }, // i314 pass2 round18: auth utility noindex like login
  openGraph: { url: "/forgot-password", title: "Forgot password — Iftopia", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return <>{children}</>; }
