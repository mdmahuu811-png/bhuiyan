"use client";
import { LineIcon } from "@/components/line-icon";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { MASCOT_FINAL178 } from "@/lib/mascot-url224";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { categories, type Creator } from "@/lib/data"; // i273 district filter removed (simplify lock), no invisible URL filter
import { CreatorCard, PageHero } from "@/components/ui";
import { DemoBadge, Pagination, toast } from "@/components/widgets";
import { fetchCreators, saveSearchDoc } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { matchesQuery, didYouMean } from "@/lib/search";
import { RankingNote } from "@/components/deals";
import { SearchToggle53 } from "@/components/onboard53";

const platforms = ["Facebook", "TikTok", "YouTube"]; // i233 promoter platforms only
const CATKEY273: Record<string, string> = { "Comedy & Entertainment": "catComedy63", "Beauty & Fashion": "catBeauty63", "Food & Cooking": "catFood63", "Tech & Gadgets": "catTech63", "Sports & Fitness": "catSports63", "Education": "catEdu63", "Village & Lifestyle": "catVillage63", "Business & Finance": "catBiz63", "Music & Dance": "catMusic63" }; // i273 category labels localised, value canonical
const PAGE = 12;
const parseN = (s: string) => { const m = s.match(/([\d.]+)\s*([KM])?/i); if (!m) return 0; return parseFloat(m[1]) * (m[2]?.toUpperCase() === "M" ? 1e6 : m[2] ? 1e3 : 1); };

function Directory() {
  const params = useSearchParams(); const router = useRouter(); const pathname = usePathname();
  const { user } = useAuth(); const { t, lang } = useLang();
  const L250 = { en:{search:"Search promoters",ph:"Search by name or category…",res:"results",one:"1 result",zero:"0 results",err:"Could not load promoter profiles. Please try again."},
    bn:{search:"প্রমোটার খুঁজুন",ph:"নাম বা ক্যাটাগরি দিয়ে খুঁজুন…",res:"টি ফলাফল",one:"১টি ফলাফল",zero:"০টি ফলাফল",err:"প্রমোটার প্রোফাইল লোড হয়নি। আবার চেষ্টা করুন।"},
    hi:{search:"प्रमोटर खोजें",ph:"नाम या श्रेणी से खोजें…",res:"परिणाम",one:"1 परिणाम",zero:"0 परिणाम",err:"प्रमोटर प्रोफ़ाइल लोड नहीं हुई। फिर कोशिश करें।"},
    ne:{search:"प्रमोटर खोज्नुहोस्",ph:"नाम वा श्रेणीबाट खोज्नुहोस्…",res:"नतिजा",one:"1 नतिजा",zero:"0 नतिजा",err:"प्रमोटर प्रोफाइल लोड भएन। फेरि प्रयास गर्नुहोस्।"} }[lang] || {search:"Search promoters",ph:"Search by name or category…",res:"results",one:"1 result",zero:"0 results",err:"Could not load promoter profiles. Please try again."}; // i250 a11y labels localised, no silent English
  const [items, setItems] = useState<Creator[]>([]); const [live, setLive] = useState(false);
  const [loading, setLoading] = useState(true); const [err, setErr] = useState("");
  const [q, setQ] = useState((params.get("q") ?? "").slice(0, 120)); // i283 shared-link query capped
  const [cats, setCats] = useState<string[]>((params.get("cat")?.split(",") ?? []).filter((x) => categories.some((k) => k.name === x))); // i283 unknown category cannot strand list at false 0
  const [plats, setPlats] = useState<string[]>((params.get("platform")?.split(",") ?? []).filter((x) => platforms.includes(x)));
  const [sort, setSort] = useState(["popular", "views", "followers"].includes(params.get("sort") ?? "") ? params.get("sort")! : "popular");
  const [verifiedOnly, setVerifiedOnly] = useState(params.get("verified") === "1");
  const num283 = (v: string | null, hi: number) => { const n = +(v ?? 0); return Number.isFinite(n) && n > 0 ? Math.min(hi, n) : 0; }; // i283 NaN/negative tiers never strand results
  const [minFollowers, setMinFollowers] = useState(num283(params.get("followers"), 100000000));
  const [minViews, setMinViews] = useState(num283(params.get("views"), 100000000));
  const [page, setPage] = useState(Math.max(1, Math.floor(num283(params.get("page"), 10000)) || 1));
  const L258 = { en:{vnote:"Sample profiles are never verified, so Verified only works when live promoter profiles are loaded.",vempty:"No live verified promoters to show",vemptySub:"Sample profiles are never verified. Turn off Verified only to see sample profiles, clearly labelled Sample."},
    bn:{vnote:"Sample profile কখনো verified নয়, তাই live promoter profile load হলেই Verified only কাজ করবে।",vempty:"দেখানোর মতো live verified promoter নেই",vemptySub:"Sample profile কখনো verified নয়। Sample লেখা profile দেখতে Verified only বন্ধ করুন।"},
    hi:{vnote:"Sample profile कभी verified नहीं होते, इसलिए Verified only तभी काम करेगा जब live promoter profile load हों।",vempty:"दिखाने के लिए कोई live verified promoter नहीं",vemptySub:"Sample profile कभी verified नहीं होते। Sample लिखे profile देखने के लिए Verified only बंद करें।"},
    ne:{vnote:"Sample profile कहिल्यै verified हुँदैनन्, त्यसैले live promoter profile load भएपछि मात्र Verified only काम गर्छ।",vempty:"देखाउन live verified promoter छैन",vemptySub:"Sample profile कहिल्यै verified हुँदैनन्। Sample लेखिएका profile हेर्न Verified only बन्द गर्नुहोस्।"} }[lang] || {vnote:"Sample profiles are never verified, so Verified only works when live promoter profiles are loaded.",vempty:"No live verified promoters to show",vemptySub:"Sample profiles are never verified. Turn off Verified only to see sample profiles, clearly labelled Sample."}; // i258 demo/genuine separation
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const listRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useEffect(() => { try { setRecent(JSON.parse(localStorage.getItem("bhuiyan-recent-searches") || "[]")); } catch {} }, []);
  useEffect(() => {
    fetchCreators().then(({ items, live }) => { setItems(items); setLive(live); })
      .catch(() => setErr(L250.err)) // i245 error is error, never demo-as-live
      .finally(() => setLoading(false));
  }, []);
  // URL-state persistence (shareable, back-button restore)
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const p = new URLSearchParams();
    if (q) p.set("q", q); if (cats.length) p.set("cat", cats.join(","));
    if (plats.length) p.set("platform", plats.join(","));
    if (sort !== "popular") p.set("sort", sort); if (verifiedOnly) p.set("verified", "1");
    if (minFollowers) p.set("followers", String(minFollowers));
    if (minViews) p.set("views", String(minViews)); if (page > 1) p.set("page", String(page));
    router.replace(p.toString() ? `${pathname}?${p}` : pathname, { scroll: false });
  }, [q, cats, plats, sort, verifiedOnly, minFollowers, minViews, page, pathname, router]);

  const toggle = (list: string[], set: (v: string[]) => void, v: string) => { set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]); setPage(1); };
  const passes = (c: Creator, exclude = "") =>
    matchesQuery(`${c.name} ${c.category} ${c.location} ${c.username ?? ""} ${c.tagline} ${c.platforms.join(" ")}`, q) &&
    (exclude === "cat" || !cats.length || cats.includes(c.category)) &&
    (exclude === "plat" || !plats.length || plats.some((p) => c.platforms.includes(p))) &&
    (!verifiedOnly || (live && c.verified)) && // i245 demo never passes Verified filter
    (!minFollowers || parseN(c.followers) >= minFollowers) &&
    (!minViews || (c.avgViews ?? 0) >= minViews);
  // Facet counts scoped to the other active filters (not global totals).
  const facetCount = (exclude: string, test: (c: Creator) => boolean) =>
    items.filter((c) => passes(c, exclude) && test(c)).length;
  const results = useMemo(() => {
    let r = items.filter((c) => passes(c));
    const by: Record<string, (a: Creator, b: Creator) => number> = {
      popular: (a, b) => (b.avgViews??0)-(a.avgViews??0), // i234 no price/rating/jobs sort
      views: (a, b) => (b.avgViews ?? 0) - (a.avgViews ?? 0), followers: (a, b) => parseN(b.followers) - parseN(a.followers),
    };
    return [...r].sort(by[sort] ?? by.popular);
  }, [items, q, cats, plats, sort, verifiedOnly, minFollowers, minViews]);
  const pages = Math.max(1, Math.ceil(results.length / PAGE));
  const safePage = Math.min(page, pages);
  const shown = results.slice((safePage - 1) * PAGE, safePage * PAGE);
  const suggestions = useMemo(() => {
    const hint273 = { en: ["Category", "Recent search"], bn: ["ক্যাটাগরি", "সাম্প্রতিক খোঁজ"], hi: ["श्रेणी", "हाल की खोज"], ne: ["श्रेणी", "हालको खोज"] }[lang] ?? ["Category", "Recent search"]; // i273 hints localised, no district pool
    const pool = [...items.map((c) => ({ label: c.name, hint: t(CATKEY273[c.category] ?? c.category) })), ...categories.map((c) => ({ label: t(CATKEY273[c.name] ?? c.name), hint: hint273[0] }))];
    const base = q ? pool.filter((x) => x.label.toLowerCase().includes(q.toLowerCase())) : recent.map((r) => ({ label: r, hint: hint273[1] }));
    return base.slice(0, 7);
  }, [items, q, recent, lang, t]);
  function pickSearch(v: string) {
    setQ(v); setPage(1); setSuggestOpen(false);
    const next = [v, ...recent.filter((r) => r !== v)].slice(0, 6);
    setRecent(next); localStorage.setItem("bhuiyan-recent-searches", JSON.stringify(next));
  }
  async function saveAlert() {
    const payload = { q, cats, plats, locs: [] as string[], maxBudget: 0, minFollowers, minViews, kind: "creators" }; // i273 shape kept for saved-search rules, values empty
    try {
      const cur = JSON.parse(localStorage.getItem("bhuiyan-saved-searches") || "[]");
      localStorage.setItem("bhuiyan-saved-searches", JSON.stringify([...cur, payload]));
      if (user) await saveSearchDoc(user.uid, payload);
      toast(t("searchSaved"));
    } catch { toast("Saved on this device — log in to sync alerts"); }
  }
  return (
    <>
      <PageHero title={t("promoterProfiles241")} sub={t("promoterProfilesSub241")} />
      <div className="wrap"><SearchToggle53 active="creators" q={q} /></div>
      <div className="wrap directory simple49">
        <aside className="filters filters295">
          <h3>{t("filters241")}</h3>
          <div className="fgroup"><h4>{t("category241")}</h4>
            {categories.map((c) => (
              <label key={c.name}><input type="checkbox" disabled={!loading && facetCount("cat", (x) => x.category === c.name) === 0 && !cats.includes(c.name)} checked={cats.includes(c.name)} onChange={() => toggle(cats, setCats, c.name)} /> {t(CATKEY273[c.name] ?? c.name)}
                <span style={{ color: "var(--gray)", fontSize: 12 }}>{loading ? "" : ` (${facetCount("cat", (x) => x.category === c.name)})`}</span></label>
            ))}</div>
          <div className="fgroup"><h4>{t("platform241")}</h4>
            {platforms.map((p) => <label key={p}><input type="checkbox" disabled={!loading && facetCount("plat", (x) => x.platforms.includes(p)) === 0 && !plats.includes(p)} checked={plats.includes(p)} onChange={() => toggle(plats, setPlats, p)} /> {p} <span style={{ color: "var(--gray)", fontSize: 12 }}>{loading ? "" : ` (${facetCount("plat", (x) => x.platforms.includes(p))})`}</span></label>)}</div>
          <div className="fgroup"><h4>{t("followersTier241")}</h4>
            <select className="input" value={minFollowers} onChange={(e) => { setMinFollowers(+e.target.value); setPage(1); }} aria-label={t("followersTier241")}>
              <option value={0}>{t("anySize241")}</option><option value={100000}>100K+</option><option value={500000}>500K+</option><option value={1000000}>1M+</option>
            </select></div>
          <div className="fgroup"><h4>{t("avgViews241")}</h4>
            <select className="input" value={minViews} onChange={(e) => { setMinViews(+e.target.value); setPage(1); }} aria-label={t("avgViews241")}>
              <option value={0}>{t("anyViews241")}</option><option value={100000}>100K+</option><option value={250000}>250K+</option><option value={500000}>500K+</option>
            </select></div>
          <div className="fgroup"><label><input type="checkbox" disabled={!loading && !live && !verifiedOnly} aria-describedby={!loading && !live ? "verified-note258" : undefined} checked={verifiedOnly} onChange={(e) => { setVerifiedOnly(e.target.checked); setPage(1); }} /> {t("verifiedOnly241")} ✔</label>
            {!loading && !live && <p id="verified-note258" style={{ color: "var(--gray)", fontSize: 12.5, lineHeight: 1.55, margin: "6px 0 0" }}>{L258.vnote}</p>}</div>
          {/* i290 one Clear only: empty panel owns recovery at zero */}{results.length > 0 && <button className="btn btn-ghost" style={{ width: "100%", marginBottom: 10 }}
            onClick={() => { setQ(""); setCats([]); setPlats([]); setVerifiedOnly(false); setMinFollowers(0); setMinViews(0); setPage(1); }}>
            {t("clearAll241")}</button>}
        </aside>
        <div ref={listRef}>
          <div className="toolbar search51">
            <div style={{ position: "relative", flex: 1, minWidth: 220 }}>
              <input className="input" placeholder={L250.ph} value={q} role="combobox" aria-expanded={suggestOpen} aria-controls="promoter-suggest250" aria-autocomplete="list" aria-label={L250.search}
                onChange={(e) => { setQ(e.target.value.slice(0, 120)); setPage(1); setSuggestOpen(true); }} maxLength={120}
                onFocus={() => setSuggestOpen(true)} onBlur={() => setTimeout(() => setSuggestOpen(false), 180)}
                onKeyDown={(e) => { if (e.key === "Enter" && q) pickSearch(q); if (e.key === "Escape") setSuggestOpen(false); }} />
              {suggestOpen && suggestions.length > 0 && (
                <div className="suggest" role="listbox" id="promoter-suggest250">
                  {suggestions.map((s) => (
                    <button key={s.label + s.hint} role="option" aria-selected={false} onMouseDown={() => pickSearch(s.label)}>
                      <LineIcon name={["Recent search", "সাম্প্রতিক খোঁজ", "हाल की खोज", "हालको खोज"].includes(s.hint) ? "clock" : "search"} size={17} /><b>{s.label}</b><span style={{ color: "var(--gray)", fontSize: 13 }}>{s.hint}</span>
                    </button>))}
                </div>)}
            </div>
            <select className="input" value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} aria-label={t("sortPromoters241")}>
              <option value="popular">{t("mostPopular241")}</option><option value="views">{t("highestViews241")}</option>
              <option value="followers">{t("mostFollowers241")}</option>
            </select>
          </div>
          <div className="chip-row creators294-chips" role="group" aria-label={t("category241")}>{/* i294 right fade cue, Sports never silently clipped */}
            <button type="button" className={!cats.length ? "on" : ""} onClick={() => { setCats([]); setPage(1); }}>{t("all49")}</button>
            {categories.map((c) => <button key={c.name} type="button" className={cats.includes(c.name) ? "on" : ""} aria-pressed={cats.includes(c.name)} onClick={() => toggle(cats, setCats, c.name)}>{t(CATKEY273[c.name] ?? c.name)}</button>)}
          </div>
          <p style={{ color: "var(--gray)", marginTop: 0, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }} aria-live="polite">
            {loading ? t("loadingPromoters241") : results.length === 0 ? L250.zero : results.length === 1 ? L250.one : `${t("showing")} ${(safePage - 1) * PAGE + 1}–${Math.min(safePage * PAGE, results.length)} ${t("of")} ${results.length} ${L250.res}`}
            {!loading && <DemoBadge live={live} />}
          </p>
          <p className="rate-note55">{t("avg55")} · {t("simple55Note")}</p>
          {err && <div className="err">{err}</div>}
          {!loading && q && results.length === 0 && (() => { const dym = didYouMean(q, [...categories.map((c) => c.name), ...platforms, ...items.map((c) => c.name)]); return dym ? ( // i273 no district suggestion
            <p style={{ color: "var(--gray)" }}>{t("didYouMean")} <button className="btn btn-ghost" style={{ padding: "6px 16px" }} onClick={() => pickSearch(dym)}>{dym}</button> ?</p>) : null; })()}
          {loading ? <div className="grid3" role="status" aria-busy="true" aria-label={t("loadingPromoters241")}>{[1, 2, 3].map((i) => <div key={i} className="skel" style={{ minHeight: 320 }} />)}</div>
            : shown.length ? (
              <div className="grid3" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(min(280px,100%),1fr))" }}>
                {shown.map((c) => <CreatorCard key={c.id} c={c} />)}
              </div>) : (
              <div className="panel" style={{ textAlign: "center", padding: 56 }}>
                <img className="empty-mascot mascot-sway" src={MASCOT_FINAL178} alt="" width={560} height={373} loading="lazy" /><h3>{verifiedOnly && !live ? L258.vempty : t("noMatchTitle")}</h3>
                <p style={{ color: "var(--gray)" }}>{verifiedOnly && !live ? L258.vemptySub : t("noMatchBody")}</p>
                <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
                <button className="btn btn-ghost" onClick={() => { setQ(""); setCats([]); setPlats([]); setVerifiedOnly(false); setMinFollowers(0); setMinViews(0); setPage(1); }}>{t("clearFilters")}</button></div>
              </div>)}
          <details className="fold49"><summary>{t("guides49")}</summary><RankingNote sort={sort} /></details>
          <Pagination page={safePage} pages={pages} onPage={(p) => { setPage(p); listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }} />
        </div>
      </div>
    </>
  );
}
export default function CreatorsPage() { return <Suspense><Directory /></Suspense>; }
