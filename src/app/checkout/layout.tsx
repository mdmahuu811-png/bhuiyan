import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Checkout — Iftopia",
  description: "Campaign payment explained: amounts in US dollars ($), proof review before payout.",
  openGraph: { title: "Checkout — Iftopia", description: "Campaign payment explained: amounts in US dollars ($), proof review before payout.", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
