import type { Metadata } from "next";
import { posts } from "@/lib/content";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = posts.find((x) => x.slug === slug);
  const title = p ? `${p.titleEn} | bhuiyan Blog` : "Blog | bhuiyan";
  const description = p ? p.descEn : "Guides for brands and creators.";
  return { title, description, openGraph: { title, description, type: "article" } };
}
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
