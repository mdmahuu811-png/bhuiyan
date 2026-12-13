import type { Metadata } from "next";
import { categories, slugify } from "@/lib/data";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = categories.find((x) => slugify(x.name) === slug);
  const title = c ? `${c.name} creators | bhuiyan` : "Categories | bhuiyan";
  const description = c ? c.desc : "Browse creators by category.";
  return { title, description, openGraph: { title, description, type: "website" } };
}
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
