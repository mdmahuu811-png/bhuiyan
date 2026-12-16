import type { Metadata } from "next";
import { langAlternates } from "@/lib/seo"; // i218 own canonical, root "/" leak fixed
export const metadata: Metadata = { alternates: langAlternates("/creators"),   title: "Promoter Profiles — Iftopia",
  description: "Promoter profiles on Iftopia. Campaigns are posted by Iftopia and pay per million counted views.",
  openGraph: { url: "/creators", title: "Promoter Profiles — Iftopia", description: "Promoter profiles on Iftopia. Campaigns are posted by Iftopia and pay per million counted views.", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
