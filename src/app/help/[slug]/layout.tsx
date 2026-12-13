import type { Metadata } from "next";
import { helpArticles } from "@/lib/content";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = helpArticles.find((x) => x.slug === slug);
  const title = a ? `${a.titleEn} | bhuiyan Help` : "Help | bhuiyan";
  return { title, description: a ? a.bodyEn[0] : "Help Centre", openGraph: { title, type: "article" } };
}
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
