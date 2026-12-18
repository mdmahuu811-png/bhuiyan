"use client";
import Link from "next/link";
import { categories, creators, slugify, catDesc273 } from "@/lib/data";
import { CreatorCard, PageHero } from "@/components/ui";
import { useLang, type Lang } from "@/lib/i18n";
// i273 categories localised en/bn/hi/ne; counts are demo-only, one template
// string (never DOM concatenation), no supply/reach claim.
const CATKEY273: Record<string, string> = { "Comedy & Entertainment": "catComedy63", "Beauty & Fashion": "catBeauty63", "Food & Cooking": "catFood63", "Tech & Gadgets": "catTech63", "Sports & Fitness": "catSports63", "Education": "catEdu63", "Village & Lifestyle": "catVillage63", "Business & Finance": "catBiz63", "Music & Dance": "catMusic63" };
const L273: Record<Lang, Record<string, string>> = {
  en: { title: "Categories", sub: "Browse promoter categories. Iftopia posts campaigns in each category; promoters earn per million counted views.", fold: "Promoter profiles" },
  bn: { title: "ক্যাটাগরি", sub: "Promoter category দেখুন। Iftopia প্রতিটি category-তে campaign post করে; promoter-রা প্রতি million counted views-এ আয় করে।", fold: "Promoter profile" },
  hi: { title: "श्रेणियाँ", sub: "Promoter category देखें। Iftopia हर category में campaign post करता है; promoter प्रति million counted views कमाते हैं।", fold: "Promoter profile" },
  ne: { title: "श्रेणीहरू", sub: "Promoter category हेर्नुहोस्। Iftopia ले हरेक category मा campaign post गर्छ; promoter ले प्रति million counted views आम्दानी गर्छन्।", fold: "Promoter profile" },
};
export default function CategoriesPage() {
  const { t, lang } = useLang(); const l = L273[lang];
  return (
    <>
      <PageHero title={l.title} sub={l.sub} />
      <section className="sec cat52 cat302 cat303 cat305" style={{ paddingTop: 36 }}>
        <div className="wrap">
          <div className="grid3 cat299-grid">
            {categories.map((c) => (
              <Link key={c.name} href={`/categories/${slugify(c.name)}`} className="card cat cat295-card cat298-card cat302-card">
                <div className="cat-ic" aria-hidden="true">{c.icon}</div>
                <h3>{t(CATKEY273[c.name] ?? c.name)}</h3>
                <p>{catDesc273(c, lang)}</p>
                {/* i392 static count removed: /creators is live-only, a static
                    count here contradicted the directory */}
              </Link>
            ))}
          </div>
          <details className="fold49 cat52-fold"><summary>{l.fold}</summary>
            {/* i284 three expanded samples span categories; each card count is that category's demo count only */}
            <div className="grid3" style={{ paddingBottom: 18 }}>
              {creators.slice(6, 9).map((c) => <CreatorCard key={c.id} c={c} />)}
            </div>
          </details>
        </div>
      </section>
    </>
  );
}
