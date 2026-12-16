import type { Metadata } from "next";
import { langAlternates } from "@/lib/seo";
export const metadata: Metadata = { title: "Promoter Rules — Iftopia", description: "Rules for promoters: honest stats, proof, deadlines, no bought views, payout in US dollars via bKash, Nagad or Binance.", alternates: langAlternates("/promoter-rules"), openGraph: { url: "/promoter-rules", title: "Promoter Rules — Iftopia", description: "Honest profile, proof, deadlines and dollar payout rules for Iftopia promoters." } };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
