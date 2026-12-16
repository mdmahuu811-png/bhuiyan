import type { Metadata } from "next";
import { langAlternates } from "@/lib/seo";
// i232 own canonical, never inherited root.
export const metadata: Metadata = {
  title: "Forgot password — Iftopia",
  description: "Reset your Iftopia promoter account password with a secure email link.",
  alternates: langAlternates("/forgot-password"),
  openGraph: { url: "/forgot-password", title: "Forgot password — Iftopia", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return <>{children}</>; }
