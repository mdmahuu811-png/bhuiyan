import type { MetadataRoute } from "next";
import { posts, helpArticles } from "@/lib/content";
import { SITE } from "@/lib/seo";

// Iteration 10: lastmod / changeFrequency / priority + hreflang alternates.
// lastModified is the content-build date, not a fake freshness claim per URL.
// i240 no shared deploy-time lastmod: only blog posts carry a real date.
function entry(path: string, priority: number, changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]) {
  const url = SITE + path;
  return {
    url, changeFrequency, priority,
    // i237 no hreflang alternates: ?lang is a client preference, not a
    // real localised URL — hreflang only for real localised URLs.
  };
}
export default function sitemap(): MetadataRoute.Sitemap {
  const core: [string, number][] = [["", 1], ["/campaigns", 0.9],
    ["/categories", 0.8], ["/creators", 0.8], ["/pricing", 0.8], ["/get-started", 0.9],
    ["/calculator", 0.7], ["/blog", 0.7], ["/help", 0.7], ["/faq", 0.7],
["/about", 0.5], ["/contact", 0.5], ["/terms", 0.4],
    ["/privacy", 0.4], ["/refund-policy", 0.4], ["/promoter-rules", 0.4],
    ["/accessibility", 0.3]]; // i240 referral/view-verification utility out (noindex)
  return [
    ...core.map(([r, p]) => entry(r, p, r === "" || r === "/campaigns" ? "daily" : "weekly")),
    // Iteration 23 (Duck SEO P0): demo profiles/media-kits/campaigns are
    // sample supply — excluded from sitemap + noindex until real consented
    // supply exists, so they never index as real/current.
    // i244 category detail = demo counts only, out of sitemap until real supply
    ...posts.filter((p) => p.slug !== "choosing-creators-by-district").map((p) => ({ ...entry(`/blog/${p.slug}`, 0.6, "monthly"), lastModified: new Date(p.date) })), // i237 brand/district post out, real per-post lastmod
    ...helpArticles.map((a) => entry(`/help/${a.slug}`, 0.6, "monthly")), // i296 every listed help slug exists and is promoter-truthful; renamed how-campaigns-are-posted (old create-campaign slug 308-redirects, never listed). Sitemap = intended public only: no private, auth, reserved, demo-detail or noindex-utility routes
  ];
}
