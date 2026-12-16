import type { Metadata } from "next";
import { langAlternates } from "@/lib/seo"; // i218 own canonical, root "/" leak fixed
export const metadata: Metadata = { alternates: langAlternates("/report"), openGraph: { url: "/report" },
  title: "Report a problem — Iftopia",
  description: "Report a creator, campaign or order without an account. Keep your receipt reference to check status.",
};
export default function L({ children }: { children: React.ReactNode }) { return children; }
