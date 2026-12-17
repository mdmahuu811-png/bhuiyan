"use client";
import Link from "next/link";
import { useState } from "react";
import { PageHero } from "@/components/ui";
import { posts, type Post } from "@/lib/content";
import { useLang, type Lang } from "@/lib/i18n";
import { LineIcon } from "@/components/line-icon";

// i272 blog shell localised en/bn/hi/ne (was English-only with Bangla
// titles only): Hindi/Nepali titles and descriptions now show, search
// covers title/description/tag in all four languages, the count is one
// localised template (never "6articles"), dates and read time follow
// the interface language, and the empty state offers a clear reset.
const L272: Record<Lang, Record<string, string>> = {
  en: { title: "Blog", sub: "Guides for promoters growing with logo promotion in Bangladesh. English, বাংলা, हिन्दी, नेपाली.",
    search: "Search articles…", all: "All", one: "{n} article", many: "{n} articles", read: "Read article →",
    none: "No articles match", scope: "No match for this search and category — articles still exist under All.", clear: "Clear search and filters", min: "{n} min read",
    tagTips: "Promoter Tips", tagCamp: "Campaigns", tagGrowth: "Growth", tagPlat: "Platform" },
  bn: { title: "ব্লগ", sub: "বাংলাদেশে লোগো প্রমোশনে এগিয়ে যাওয়া promoter-দের গাইড। English, বাংলা, हिन्दी, नेपाली।",
    search: "আর্টিকেল খুঁজুন…", all: "সব", one: "{n}টি আর্টিকেল", many: "{n}টি আর্টিকেল", read: "আর্টিকেল পড়ুন →",
    none: "কোনো আর্টিকেল মিলল না", scope: "এই খোঁজ ও ক্যাটাগরিতে মিল নেই — All-এ আর্টিকেল আছে।", clear: "খোঁজ ও ফিল্টার মুছুন", min: "{n} মিনিট পড়া",
    tagTips: "Promoter টিপস", tagCamp: "Campaign", tagGrowth: "গ্রোথ", tagPlat: "প্ল্যাটফর্ম" },
  hi: { title: "ब्लॉग", sub: "बांग्लादेश में लोगो प्रमोशन से बढ़ने वाले promoter के लिए गाइड। English, বাংলা, हिन्दी, नेपाली।",
    search: "लेख खोजें…", all: "सभी", one: "{n} लेख", many: "{n} लेख", read: "लेख पढ़ें →",
    none: "कोई लेख नहीं मिला", scope: "इस खोज और श्रेणी में कोई मेल नहीं — All में लेख हैं।", clear: "खोज और फ़िल्टर साफ़ करें", min: "{n} मिनट पढ़ना",
    tagTips: "Promoter टिप्स", tagCamp: "Campaign", tagGrowth: "ग्रोथ", tagPlat: "प्लेटफ़ॉर्म" },
  ne: { title: "ब्लग", sub: "बङ्गलादेशमा लोगो प्रमोसनबाट अगाडि बढ्ने promoter का लागि गाइड। English, বাংলা, हिन्दी, नेपाली।",
    search: "लेख खोज्नुहोस्…", all: "सबै", one: "{n} लेख", many: "{n} लेख", read: "लेख पढ्नुहोस् →",
    none: "कुनै लेख मिलेन", scope: "यो खोज र श्रेणीमा मेल छैन — All मा लेख छन्।", clear: "खोज र फिल्टर हटाउनुहोस्", min: "{n} मिनेट पढाइ",
    tagTips: "Promoter टिप्स", tagCamp: "Campaign", tagGrowth: "ग्रोथ", tagPlat: "प्लेटफर्म" },
};
const tagKey272: Record<string, string> = { "Promoter Tips": "tagTips", Campaigns: "tagCamp", Growth: "tagGrowth", Platform: "tagPlat" };
const locale272: Record<Lang, string> = { en: "en-GB", bn: "bn-BD", hi: "hi-IN", ne: "ne-NP" };

export default function BlogPage() {
  const { lang } = useLang(); const L = L272[lang];
  const [tag, setTag] = useState("All"); const [q, setQ] = useState("");
  const tags = ["All", ...new Set(posts.map((p) => p.tag))];
  const q272 = q.trim().toLowerCase();
  const shown = posts.filter((p) => (tag === "All" || p.tag === tag) &&
    (!q272 || `${p.titleEn} ${p.titleBn} ${p.titleHi ?? ""} ${p.titleNe ?? ""} ${p.descEn} ${p.descBn} ${p.descHi ?? ""} ${p.descNe ?? ""} ${p.tag}`.toLowerCase().includes(q272)));
  const titleOf = (p: Post) => lang === "bn" ? p.titleBn : lang === "hi" && p.titleHi ? p.titleHi : lang === "ne" && p.titleNe ? p.titleNe : p.titleEn;
  const descOf = (p: Post) => lang === "bn" ? p.descBn : lang === "hi" && p.descHi ? p.descHi : lang === "ne" && p.descNe ? p.descNe : p.descEn;
  const dateOf = (p: Post) => new Intl.DateTimeFormat(locale272[lang], { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${p.date}T00:00:00Z`));
  const readOf = (p: Post) => L.min.replace("{n}", String(parseInt(p.read, 10) || 0));
  return (
    <>
      <PageHero title={L.title} sub={L.sub} />
      <section className="sec" style={{ paddingTop: 48 }}>
        <div className="wrap">
          <div className="toolbar blog292 blog305">
            <div className="blog305-searchwrap"><svg className="blog305-searchicon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
            <input type="search" className="input blog305-search" placeholder={L.search} value={q} onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Escape") setQ(""); }} aria-label={L.search} maxLength={120} /></div>
            {tags.map((x) => <button key={x} type="button" className={`btn ${tag === x ? "btn-purple" : "btn-ghost"}`} aria-pressed={tag === x} onClick={() => setTag(x)}>{x === "All" ? L.all : L[tagKey272[x]] ?? x}</button>)}
          </div>
          <p className="blog298-langs blog299-langs">English · বাংলা · हिन्दी · नेपाली</p>{/* i298 language list once, not repeated on every card */}
          <p style={{ color: "var(--gray)" }} aria-live="polite">{(shown.length === 1 ? L.one : L.many).replace("{n}", String(shown.length))}</p>
          {shown.length ? (
            <div className="grid3">
              {shown.map((p) => (
                <article key={p.slug} className="card blog298-card" style={{ overflow: "hidden", position: "relative" }}>
                  <Link href={`/blog/${p.slug}`} className="card-stretch" aria-label={titleOf(p)} />
                  <div className={`blog294-cover blog299-cover tag-${p.tag.replace(/[^a-z]/gi, "").toLowerCase()}`}>{/* i294 gradient icon pattern cover, never blank panel */}
                    <span className="blog294-icon" aria-hidden="true"><LineIcon name={p.tag === "Campaigns" ? "megaphone" : p.tag === "Growth" ? "chart" : p.tag === "Platform" ? "globe" : "sparkles"} size={30} /></span>
                    <span className="chip" style={{ background: "#ede9fe", color: "#6d28d9" }}>{L[tagKey272[p.tag]] ?? p.tag}</span>{" "}
                  </div>
                  <div className="blog298-body" style={{ padding: 24 }}>
                    <h3 style={{ margin: "0 0 10px", fontSize: 19, lineHeight: 1.4 }}>{titleOf(p)}</h3>
                    <p style={{ color: "var(--gray)", lineHeight: 1.6, margin: "0 0 14px" }}>{descOf(p)}</p>
                    <p style={{ color: "var(--gray)", fontSize: 13, margin: "0 0 12px" }}>{`${p.author} · ${dateOf(p)} · ${readOf(p)}`}</p>
                    <span className="blog298-read" style={{ color: "var(--purple)", fontWeight: 700 }}>{L.read}</span>
                  </div>
                </article>))}
            </div>) : (
            <div className="panel empty" role="status">
              <div className="big big72"><LineIcon name="search" size={34} /></div>
              <h3>{L.none}</h3><p style={{ color: "var(--gray)" }}>{L.scope}</p>{/* i290 zero names its scope; comment never rendered */}
              <p><button type="button" className="btn btn-ghost" style={{ minHeight: 44 }} onClick={() => { setQ(""); setTag("All"); }}>{L.clear}</button></p>
            </div>)}
        </div>
      </section>
    </>
  );
}
