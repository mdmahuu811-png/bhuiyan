import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Checkout — bhuiyan",
  description: "Held-payment checkout: deposit under the order terms, approve the live post, then payment releases.",
  openGraph: { title: "Checkout — bhuiyan", description: "Held-payment checkout: deposit under the order terms, approve the live post, then payment releases.", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
