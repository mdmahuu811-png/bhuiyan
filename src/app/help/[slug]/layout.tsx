import type { Metadata } from "next";
import { helpArticles } from "@/lib/content";
import { langAlternates } from "@/lib/seo";
export const dynamicParams = false; // unknown slug = server 404
export function generateStaticParams() { return helpArticles.map((a) => ({ slug: a.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = helpArticles.find((x) => x.slug === slug);
  if (!a) return { title: "Article not found | bhuiyan Help", robots: { index: false, follow: false } };
  const title = `${a.titleEn} | bhuiyan Help`;
  return { title, description: a.bodyEn[0], alternates: langAlternates(`/help/${a.slug}`),
    openGraph: { title, type: "article", url: `/help/${a.slug}` } };
}
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
