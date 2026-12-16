import type { MetadataRoute } from "next";
import { categories, slugify } from "@/lib/data";
import { posts, helpArticles } from "@/lib/content";
import { SITE } from "@/lib/seo";

// Iteration 10: lastmod / changeFrequency / priority + hreflang alternates.
// lastModified is the content-build date, not a fake freshness claim per URL.
const BUILD_DATE = new Date(); // i223 real build date, never a stale hardcoded freshness claim
function entry(path: string, priority: number, changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]) {
  const url = SITE + path;
  return {
    url, lastModified: BUILD_DATE, changeFrequency, priority,
    // i237 no hreflang alternates: ?lang is a client preference, not a
    // real localised URL — hreflang only for real localised URLs.
  };
}
export default function sitemap(): MetadataRoute.Sitemap {
  const core: [string, number][] = [["", 1], ["/creators", 0.9], ["/campaigns", 0.9],
    ["/categories", 0.8], ["/pricing", 0.8], ["/get-started", 0.9],
    ["/calculator", 0.7], ["/blog", 0.7], ["/help", 0.7], ["/faq", 0.7], // i212 ["/trust", 0.6],
    ["/view-verification", 0.6], ["/about", 0.5], ["/contact", 0.5], ["/terms", 0.4],
    ["/privacy", 0.4], ["/refund-policy", 0.4], ["/creator-rules", 0.4],
    ["/accessibility", 0.3], ["/referral", 0.4]]; // i233 report/claims utility out // login noindex (I23)
  return [
    ...core.map(([r, p]) => entry(r, p, r === "" || r === "/creators" || r === "/campaigns" ? "daily" : "weekly")),
    // Iteration 23 (Duck SEO P0): demo profiles/media-kits/campaigns are
    // sample supply — excluded from sitemap + noindex until real consented
    // supply exists, so they never index as real/current.
    ...categories.map((c) => entry(`/categories/${slugify(c.name)}`, 0.7, "weekly")),
    ...posts.filter((p) => p.slug !== "choosing-creators-by-district").map((p) => ({ ...entry(`/blog/${p.slug}`, 0.6, "monthly"), lastModified: new Date(p.date) })), // i237 brand/district post out, real per-post lastmod
    ...helpArticles.filter((a) => a.slug !== "create-campaign").map((a) => entry(`/help/${a.slug}`, 0.6, "monthly")), // i237 brand help slug out of sitemap
  ];
}
