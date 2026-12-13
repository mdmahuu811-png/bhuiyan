import type { Metadata } from "next";
import { campaigns } from "@/lib/data";
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const c = campaigns.find((x) => x.id === id);
  const title = c ? `${c.title} | bhuiyan Campaigns` : "Campaign | bhuiyan";
  const description = c ? c.desc : "Logo-promotion campaign on bhuiyan. Apply free as a creator.";
  return { title, description, alternates: { canonical: `/campaigns/${id}` }, openGraph: { title, description, type: "website", url: `/campaigns/${id}` }, twitter: { card: "summary_large_image", title, description } };
}
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
