"use client";
import Link from "next/link";
import { categories, creators, slugify, catDesc273 } from "@/lib/data";
import { CreatorCard, PageHero } from "@/components/ui";
import { useLang, type Lang } from "@/lib/i18n";
// i273 categories localised en/bn/hi/ne; counts are demo-only, one template
// string (never DOM concatenation), no supply/reach claim.
const CATKEY273: Record<string, string> = { "Comedy & Entertainment": "catComedy63", "Beauty & Fashion": "catBeauty63", "Food & Cooking": "catFood63", "Tech & Gadgets": "catTech63", "Sports & Fitness": "catSports63", "Education": "catEdu63", "Village & Lifestyle": "catVillage63", "Business & Finance": "catBiz63", "Music & Dance": "catMusic63" };
const L273: Record<Lang, Record<string, string>> = {
  en: { title: "Categories", sub: "Browse promoter categories. Iftopia posts campaigns in each category; promoters earn per million counted views. Counts show demo profiles while real promoters onboard.", fold: "Demo promoter profiles" },
  bn: { title: "ক্যাটাগরি", sub: "Promoter category দেখুন। Iftopia প্রতিটি category-তে campaign post করে; promoter-রা প্রতি million counted views-এ আয় করে। আসল promoter onboarding চলাকালে count-এ demo profile দেখানো হয়।", fold: "Demo promoter profile" },
  hi: { title: "श्रेणियाँ", sub: "Promoter category देखें। Iftopia हर category में campaign post करता है; promoter प्रति million counted views कमाते हैं। असली promoter onboarding के दौरान count में demo profile दिखते हैं।", fold: "Demo promoter profile" },
  ne: { title: "श्रेणीहरू", sub: "Promoter category हेर्नुहोस्। Iftopia ले हरेक category मा campaign post गर्छ; promoter ले प्रति million counted views आम्दानी गर्छन्। वास्तविक promoter onboarding चलिरहँदा count मा demo profile देखिन्छन्।", fold: "Demo promoter profile" },
};
export default function CategoriesPage() {
  const { t, lang } = useLang(); const l = L273[lang];
  const count273 = (n: number) => lang === "bn" ? `${n}টি demo promoter →` : lang === "hi" ? `${n} demo promoter →` : lang === "ne" ? `${n} demo promoter →` : `${n} demo ${n === 1 ? "promoter" : "promoters"} →`;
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
                <p className="cat295-count" style={{ fontWeight: 700, color: "var(--purple)" }}>{count273(creators.filter((x) => x.category === c.name).length)}</p>
              </Link>
            ))}
          </div>
          <details className="fold49 cat52-fold"><summary>{l.fold}</summary>
            {/* i284 three expanded samples span categories; each card count is that category's demo count only */}
            <p style={{ color: "var(--gray)", fontSize: 14, margin: "4px 0 14px" }}>{{ en: "Sample profiles and sample metrics only — not real promoters, real reach or a view promise. The count on each category card is that category's demo count; the three samples below span different categories.", bn: "শুধু sample profile ও sample metric — আসল promoter, আসল reach বা view-এর প্রতিশ্রুতি নয়। প্রতিটি category card-এর count সেই category-র demo count; নিচের তিনটি sample আলাদা আলাদা category-র।", hi: "केवल sample profile और sample metric — असली promoter, असली reach या view का वादा नहीं। हर category card का count उसी category का demo count है; नीचे के तीन sample अलग-अलग category के हैं।", ne: "Sample profile र sample metric मात्र — वास्तविक promoter, वास्तविक reach वा view को वाचा होइन। हरेक category card को count त्यही category को demo count हो; तलका तीन sample फरक-फरक category का हुन्।" }[lang]}</p>
            <div className="grid3" style={{ paddingBottom: 18 }}>
              {creators.slice(6, 9).map((c) => <CreatorCard key={c.id} c={c} />)}
            </div>
          </details>
        </div>
      </section>
    </>
  );
}
