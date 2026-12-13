import type { Metadata } from "next";
import { creators } from "@/lib/data";
export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params;
  const c = creators.find((x) => x.username === username);
  const title = c ? `${c.name} — ${c.category} creator | bhuiyan` : `@${username} | bhuiyan`;
  const description = c ? `${c.tagline} ${c.followers} followers from ${c.location}. Hire with held-payment protection.` : "Creator profile on bhuiyan logo-promotion marketplace.";
  return { title, description, alternates: { canonical: `/${username}` }, openGraph: { title, description, type: "profile", url: `/${username}` }, twitter: { card: "summary_large_image", title, description } };
}
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
