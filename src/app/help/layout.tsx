import type { Metadata } from "next";
import { langAlternates } from "@/lib/seo"; // i218 own canonical, root "/" leak fixed
export const metadata: Metadata = { alternates: langAlternates("/help"),   title: "Help Centre — Iftopia",
  description: "Answers for promoters in English, Bangla, Hindi and Nepali: accounts, verification, payouts, disputes.",
  openGraph: { url: "/help", title: "Help Centre — Iftopia", description: "Answers for promoters in English, Bangla, Hindi and Nepali: accounts, verification, payouts, disputes.", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
