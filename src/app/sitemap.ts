import type { MetadataRoute } from "next";
import { creators, campaigns, categories, slugify } from "@/lib/data";
import { posts, helpArticles } from "@/lib/content";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://bhuiyan-peach.vercel.app";
  const routes = ["", "/creators", "/campaigns", "/categories", "/blog", "/help", "/pricing", "/hire-creator", "/get-sponsor",
    "/calculator", "/trust", "/view-verification", "/about", "/contact", "/terms", "/privacy", "/refund-policy", "/creator-rules", "/status", "/accessibility", "/report", "/login", "/signup"];
  return [
    ...routes.map((r) => ({ url: base + r })),
    ...creators.map((c) => ({ url: `${base}/${c.username}` })),
    ...creators.map((c) => ({ url: `${base}/${c.username}/media-kit` })),
    ...campaigns.map((c) => ({ url: `${base}/campaigns/${c.id}` })),
    ...categories.map((c) => ({ url: `${base}/categories/${slugify(c.name)}` })),
    ...posts.map((p) => ({ url: `${base}/blog/${p.slug}` })),
    ...helpArticles.map((a) => ({ url: `${base}/help/${a.slug}` })),
  ];
}
