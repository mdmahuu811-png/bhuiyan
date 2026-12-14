import type { Metadata } from "next";
import { creators } from "@/lib/data";
import { JsonLd } from "@/components/seo";
import { breadcrumbLd, langAlternates } from "@/lib/seo";
export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params;
  const c = creators.find((x) => x.username === username);
  const title = c ? `${c.name} — ${c.category} creator | bhuiyan` : `@${username} | bhuiyan`;
  const description = c ? `${c.tagline} ${c.followers} followers from ${c.location}. Hire with held-payment process.` : "Creator profile on bhuiyan logo-promotion marketplace.";
  return { title, description, alternates: langAlternates(`/${username}`), robots: c ? { index: false, follow: true } : { index: false, follow: false }, // I23: demo/sample profile noindex until real consented supply
    openGraph: { title, description, type: "profile", url: `/${username}` },
    twitter: { card: "summary_large_image", title, description } };
}
export default async function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ username: string }> }) {
  const { username } = await params;
  const c = creators.find((x) => x.username === username);
  return (<>
    <JsonLd data={breadcrumbLd([
      { name: "Home", path: "/" }, { name: "Creators", path: "/creators" },
      { name: c ? c.name : username, path: `/${username}` },
    ])} />
    {children}
  </>);
}
