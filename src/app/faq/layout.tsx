import type { Metadata } from "next";
import { langAlternates } from "@/lib/seo"; // i218 own canonical, root "/" leak fixed
export const metadata: Metadata = { alternates: langAlternates("/faq"), openGraph: { url: "/faq" },
  title: "FAQ — Iftopia",
  description: "How Iftopia logo promotion works: campaigns, proof, counted views and payout to bKash, Nagad or Binance.",
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
