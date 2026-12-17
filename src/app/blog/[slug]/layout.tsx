import type { Metadata } from "next";
import { posts } from "@/lib/content";
import { langAlternates } from "@/lib/seo";
import { notFound } from "next/navigation";
export const dynamicParams = false; // unknown slug = server 404
export function generateStaticParams() { return posts.map((p) => ({ slug: p.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = posts.find((x) => x.slug === slug);
  if (!p) return { title: "Article not found | Iftopia Blog", robots: { index: false, follow: false } };
  const title = `${p.titleEn} | Iftopia Blog`;
  return { title, description: p.descEn, alternates: langAlternates(`/blog/${p.slug}`),
    openGraph: { title, description: p.descEn, type: "article", url: `/blog/${p.slug}`, publishedTime: p.date, authors: [p.author] }, // i281 metadata matches visible byline/date
    twitter: { card: "summary_large_image", title, description: p.descEn } };
}
export default async function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = posts.find((x) => x.slug === slug);
  if (!p) notFound();
  const ld281 = { "@context": "https://schema.org", "@type": "BlogPosting", headline: p.titleEn, description: p.descEn, datePublished: p.date, author: { "@type": "Organization", name: p.author }, inLanguage: ["en", "bn", "hi", "ne"] }; // i281 structured data = visible article only, no reach/verification promise
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld281) }} />{children}</>);
}
