import type { Metadata } from "next";
import { campaigns } from "@/lib/data";
import { JsonLd } from "@/components/seo";
import { breadcrumbLd, langAlternates } from "@/lib/seo";
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const c = campaigns.find((x) => x.id === id);
  const title = c ? `${c.title} | Iftopia Campaigns` : "Campaign | Iftopia";
  const description = c ? c.desc : "Logo-promotion campaign on Iftopia. Apply free as a promoter.";
  return { title, description, alternates: langAlternates(`/campaigns/${id}`), robots: c ? { index: false, follow: true } : { index: false, follow: false }, // I23: demo campaign noindex
    openGraph: { title, description, type: "website", url: `/campaigns/${id}` },
    twitter: { card: "summary_large_image", title, description } };
}
export default async function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = campaigns.find((x) => x.id === id);
  return (<>
    <JsonLd data={breadcrumbLd([
      { name: "Home", path: "/" }, { name: "Campaigns", path: "/campaigns" },
      { name: c ? c.title : id, path: `/campaigns/${id}` },
    ])} />
    {children}
  </>);
}
