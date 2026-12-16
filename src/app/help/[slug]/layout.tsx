import type { Metadata } from "next";
import { helpArticles } from "@/lib/content";
import { langAlternates } from "@/lib/seo";
import { notFound } from "next/navigation";
export const dynamicParams = false; // unknown slug = server 404
export function generateStaticParams() { return helpArticles.map((a) => ({ slug: a.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = helpArticles.find((x) => x.slug === slug);
  if (!a) return { title: "Article not found | Iftopia Help", robots: { index: false, follow: false } };
  const title = `${a.titleEn} | Iftopia Help`;
  return { title, description: a.bodyEn[0], alternates: langAlternates(`/help/${a.slug}`),
    openGraph: { title, type: "article", url: `/help/${a.slug}` } };
}
export default async function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!helpArticles.some((x) => x.slug === slug)) notFound();
  return children;
}
