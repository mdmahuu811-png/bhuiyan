import type { Metadata } from "next";
import { creators } from "@/lib/data";
import { JsonLd } from "@/components/seo";
import { breadcrumbLd, langAlternates } from "@/lib/seo";
import { notFound } from "next/navigation";
import { isReservedUsername } from "@/lib/ops18";
export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params;
  const c = creators.find((x) => x.username === username);
  const title = c ? `${c.name} — ${c.category} promoter | Iftopia` : isReservedUsername(username) ? "Page not found | Iftopia" : "Promoter profile | Iftopia" // i244 unknown never @slug title; // i227 reserved never a profile title
  const description = c ? `${c.tagline} ${c.followers} followers from ${c.location}. Promoter applying to Iftopia campaigns, paid per million counted views.` : "Promoter profile on Iftopia.";
  return { title, description, alternates: langAlternates(`/${username}`), robots: c ? { index: false, follow: true } : { index: false, follow: false }, // I23: demo/sample profile noindex until real consented supply
    openGraph: { title, description, type: "profile", url: `/${username}` },
    twitter: { card: "summary_large_image", title, description } };
}
export default async function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ username: string }> }) {
  const { username } = await params;
  if (isReservedUsername(username)) notFound(); // i227 reserved soft-404 -> real 404 (support/admin/system)
  const c = creators.find((x) => x.username === username);
  return (<>
    <JsonLd data={breadcrumbLd([
      { name: "Home", path: "/" }, { name: "Promoters", path: "/creators" },
      { name: c ? c.name : username, path: `/${username}` },
    ])} />
    {children}
  </>);
}
