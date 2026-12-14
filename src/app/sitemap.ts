import type { MetadataRoute } from "next";
import { creators, campaigns, categories, slugify } from "@/lib/data";
import { posts, helpArticles } from "@/lib/content";
import { SITE } from "@/lib/seo";

// Iteration 10: lastmod / changeFrequency / priority + hreflang alternates.
// lastModified is the content-build date, not a fake freshness claim per URL.
const BUILD_DATE = new Date("2026-12-14T00:00:00+06:00");
function entry(path: string, priority: number, changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]) {
  const url = SITE + path;
  return {
    url, lastModified: BUILD_DATE, changeFrequency, priority,
    alternates: { languages: {
      "bn-BD": `${url}?lang=bn`, en: `${url}?lang=en`,
      "hi-IN": `${url}?lang=hi`, "ne-NP": `${url}?lang=ne`,
    } },
  };
}
export default function sitemap(): MetadataRoute.Sitemap {
  const core: [string, number][] = [["", 1], ["/creators", 0.9], ["/campaigns", 0.9],
    ["/categories", 0.8], ["/pricing", 0.8], ["/hire-creator", 0.8], ["/get-sponsor", 0.8], ["/get-started", 0.9],
    ["/calculator", 0.7], ["/blog", 0.7], ["/help", 0.7], ["/trust", 0.6],
    ["/view-verification", 0.6], ["/about", 0.5], ["/contact", 0.5], ["/terms", 0.4],
    ["/privacy", 0.4], ["/refund-policy", 0.4], ["/creator-rules", 0.4],
    ["/status", 0.3], ["/accessibility", 0.3], ["/report", 0.3], ["/claims", 0.4], ["/referral", 0.4], ["/login", 0.3], ["/signup", 0.5]];
  return [
    ...core.map(([r, p]) => entry(r, p, r === "" || r === "/creators" || r === "/campaigns" ? "daily" : "weekly")),
    ...creators.map((c) => entry(`/${c.username}`, 0.7, "weekly")),
    ...creators.map((c) => entry(`/${c.username}/media-kit`, 0.5, "weekly")),
    ...campaigns.map((c) => entry(`/campaigns/${c.id}`, 0.7, "daily")),
    ...categories.map((c) => entry(`/categories/${slugify(c.name)}`, 0.7, "weekly")),
    ...posts.map((p) => entry(`/blog/${p.slug}`, 0.6, "monthly")),
    ...helpArticles.map((a) => entry(`/help/${a.slug}`, 0.6, "monthly")),
  ];
}
