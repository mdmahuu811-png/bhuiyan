import type { Metadata } from "next";
import { categories, slugify } from "@/lib/data";
import { JsonLd } from "@/components/seo";
import { breadcrumbLd, langAlternates } from "@/lib/seo";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = categories.find((x) => slugify(x.name) === slug);
  const title = c ? `${c.name} promoters | Iftopia` : "Category not found | Iftopia"; // i269 unknown slug honest title, never a soft categories duplicate
  const description = c ? c.desc : "Browse promoters by category.";
  return { title, description, robots: { index: false, follow: true }, alternates: langAlternates(`/categories/${slug}`), // i269 demo counts only until real promoter supply: noindex like sitemap exclusion (i244), revisit when live supply exists
    openGraph: { title, description, type: "website", url: `/categories/${slug}` },
    twitter: { card: "summary_large_image", title, description } };
}
export default async function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = categories.find((x) => slugify(x.name) === slug);
  return (<>
    <JsonLd data={breadcrumbLd([
      { name: "Home", path: "/" }, { name: "Categories", path: "/categories" },
      { name: c ? c.name : slug, path: `/categories/${slug}` },
    ])} />
    {children}
  </>);
}
