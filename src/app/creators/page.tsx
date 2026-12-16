"use client";
import { LineIcon } from "@/components/line-icon";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { MASCOT_FINAL178 } from "@/lib/mascot-url224";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { categories, districts as allDistricts, type Creator } from "@/lib/data";
import { CreatorCard, PageHero } from "@/components/ui";
import { DemoBadge, Pagination, toast } from "@/components/widgets";
import { fetchCreators, saveSearchDoc } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { matchesQuery, didYouMean } from "@/lib/search";
import { RankingNote } from "@/components/deals";
import { SearchToggle53 } from "@/components/onboard53";

const platforms = ["Facebook", "TikTok", "YouTube"]; // i233 promoter platforms only
const PAGE = 12;
const parseN = (s: string) => { const m = s.match(/([\d.]+)\s*([KM])?/i); if (!m) return 0; return parseFloat(m[1]) * (m[2]?.toUpperCase() === "M" ? 1e6 : m[2] ? 1e3 : 1); };

function Directory() {
  const params = useSearchParams(); const router = useRouter(); const pathname = usePathname();
  const { user } = useAuth(); const { t } = useLang();
  const [items, setItems] = useState<Creator[]>([]); const [live, setLive] = useState(false);
  const [loading, setLoading] = useState(true); const [err, setErr] = useState("");
  const [q, setQ] = useState(params.get("q") ?? "");
  const [cats, setCats] = useState<string[]>(params.get("cat")?.split(",").filter(Boolean) ?? []);
  const [plats, setPlats] = useState<string[]>(params.get("platform")?.split(",").filter(Boolean) ?? []);
  const [locs, setLocs] = useState<string[]>(params.get("district")?.split(",").filter(Boolean) ?? []);
  const [sort, setSort] = useState(params.get("sort") ?? "popular");
  const [verifiedOnly, setVerifiedOnly] = useState(params.get("verified") === "1");
  const [maxBudget, setMaxBudget] = useState(+(params.get("budget") ?? 0));
  const [minFollowers, setMinFollowers] = useState(+(params.get("followers") ?? 0));
  const [minViews, setMinViews] = useState(+(params.get("views") ?? 0));
  const [page, setPage] = useState(Math.max(1, +(params.get("page") ?? 1)));
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const listRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useEffect(() => { try { setRecent(JSON.parse(localStorage.getItem("bhuiyan-recent-searches") || "[]")); } catch {} }, []);
  useEffect(() => {
    fetchCreators().then(({ items, live }) => { setItems(items); setLive(live); })
      .catch(() => setErr("Could not load creators. Showing demo data."))
      .finally(() => setLoading(false));
  }, []);
  // URL-state persistence (shareable, back-button restore)
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const p = new URLSearchParams();
    if (q) p.set("q", q); if (cats.length) p.set("cat", cats.join(","));
    if (plats.length) p.set("platform", plats.join(",")); if (locs.length) p.set("district", locs.join(","));
    if (sort !== "popular") p.set("sort", sort); if (verifiedOnly) p.set("verified", "1");
    if (maxBudget) p.set("budget", String(maxBudget)); if (minFollowers) p.set("followers", String(minFollowers));
    if (minViews) p.set("views", String(minViews)); if (page > 1) p.set("page", String(page));
    router.replace(p.toString() ? `${pathname}?${p}` : pathname, { scroll: false });
  }, [q, cats, plats, locs, sort, verifiedOnly, maxBudget, minFollowers, minViews, page, pathname, router]);

  const toggle = (list: string[], set: (v: string[]) => void, v: string) => { set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]); setPage(1); };
  const passes = (c: Creator, exclude = "") =>
    matchesQuery(`${c.name} ${c.category} ${c.location} ${c.username ?? ""} ${c.tagline} ${c.platforms.join(" ")}`, q) &&
    (exclude === "cat" || !cats.length || cats.includes(c.category)) &&
    (exclude === "plat" || !plats.length || plats.some((p) => c.platforms.includes(p))) &&
    (exclude === "loc" || !locs.length || locs.includes(c.location)) &&
    (!verifiedOnly || c.verified) &&
    (!maxBudget || c.fromPrice <= maxBudget) &&
    (!minFollowers || parseN(c.followers) >= minFollowers) &&
    (!minViews || (c.avgViews ?? 0) >= minViews);
  // Facet counts scoped to the other active filters (not global totals).
  const facetCount = (exclude: string, test: (c: Creator) => boolean) =>
    items.filter((c) => passes(c, exclude) && test(c)).length;
  const results = useMemo(() => {
    let r = items.filter((c) => passes(c));
    const by: Record<string, (a: Creator, b: Creator) => number> = {
      "price-low": (a, b) => a.fromPrice - b.fromPrice, "price-high": (a, b) => b.fromPrice - a.fromPrice,
      rating: (a, b) => b.rating - a.rating, popular: (a, b) => b.jobs - a.jobs,
      views: (a, b) => (b.avgViews ?? 0) - (a.avgViews ?? 0), followers: (a, b) => parseN(b.followers) - parseN(a.followers),
    };
    return [...r].sort(by[sort] ?? by.popular);
  }, [items, q, cats, plats, locs, sort, verifiedOnly, maxBudget, minFollowers, minViews]);
  const pages = Math.max(1, Math.ceil(results.length / PAGE));
  const safePage = Math.min(page, pages);
  const shown = results.slice((safePage - 1) * PAGE, safePage * PAGE);
  const suggestions = useMemo(() => {
    const pool = [...items.map((c) => ({ label: c.name, hint: c.category })), ...categories.map((c) => ({ label: c.name, hint: "Category" })), ...allDistricts.map((d) => ({ label: d, hint: "District" }))];
    const base = q ? pool.filter((x) => x.label.toLowerCase().includes(q.toLowerCase())) : recent.map((r) => ({ label: r, hint: "Recent search" }));
    return base.slice(0, 7);
  }, [items, q, recent]);
  function pickSearch(v: string) {
    setQ(v); setPage(1); setSuggestOpen(false);
    const next = [v, ...recent.filter((r) => r !== v)].slice(0, 6);
    setRecent(next); localStorage.setItem("bhuiyan-recent-searches", JSON.stringify(next));
  }
  async function saveAlert() {
    const payload = { q, cats, plats, locs, maxBudget, minFollowers, minViews, kind: "creators" };
    try {
      const cur = JSON.parse(localStorage.getItem("bhuiyan-saved-searches") || "[]");
      localStorage.setItem("bhuiyan-saved-searches", JSON.stringify([...cur, payload]));
      if (user) await saveSearchDoc(user.uid, payload);
      toast(t("searchSaved"));
    } catch { toast("Saved on this device — log in to sync alerts"); }
  }
  const districtOptions = [...new Set([...items.map((c) => c.location), ...allDistricts])];
  return (
    <>
      <PageHero title="Find Creators" sub="Verified Bangladeshi creators ready to carry your logo. Filter by category, platform, district, budget and views." />
      <div className="wrap"><SearchToggle53 active="creators" q={q} /></div>
      <div className="wrap directory simple49">
        <aside className="filters">
          <h3>Filters</h3>
          <div className="fgroup"><h4>Category</h4>
            {categories.map((c) => (
              <label key={c.name}><input type="checkbox" checked={cats.includes(c.name)} onChange={() => toggle(cats, setCats, c.name)} /> {c.name}
                <span style={{ color: "var(--gray)", fontSize: 12 }}>({loading ? "…" : facetCount("cat", (x) => x.category === c.name)})</span></label>
            ))}</div>
          <div className="fgroup"><h4>Platform</h4>
            {platforms.map((p) => <label key={p}><input type="checkbox" checked={plats.includes(p)} onChange={() => toggle(plats, setPlats, p)} /> {p} <span style={{ color: "var(--gray)", fontSize: 12 }}>({loading ? "…" : facetCount("plat", (x) => x.platforms.includes(p))})</span></label>)}</div>
          <div className="fgroup"><h4>District</h4>
            <div style={{ maxHeight: 190, overflowY: "auto" }}>
              {districtOptions.map((d) => <label key={d}><input type="checkbox" checked={locs.includes(d)} onChange={() => toggle(locs, setLocs, d)} /> {d} <span style={{ color: "var(--gray)", fontSize: 12 }}>({loading ? "…" : facetCount("loc", (x) => x.location === d)})</span></label>)}
            </div></div>
          <div className="fgroup"><h4>Budget (from price)</h4>
            <select className="input" value={maxBudget} onChange={(e) => { setMaxBudget(+e.target.value); setPage(1); }} aria-label="Maximum budget">
              <option value={0}>Any budget</option><option value={15}>Up to $15</option><option value={25}>Up to $25</option><option value={40}>Up to $40</option>
            </select></div>
          <div className="fgroup"><h4>Followers tier</h4>
            <select className="input" value={minFollowers} onChange={(e) => { setMinFollowers(+e.target.value); setPage(1); }} aria-label="Minimum followers">
              <option value={0}>Any size</option><option value={100000}>100K+</option><option value={500000}>500K+</option><option value={1000000}>1M+</option>
            </select></div>
          <div className="fgroup"><h4>Avg views / video</h4>
            <select className="input" value={minViews} onChange={(e) => { setMinViews(+e.target.value); setPage(1); }} aria-label="Minimum average views">
              <option value={0}>Any views</option><option value={100000}>100K+</option><option value={250000}>250K+</option><option value={500000}>500K+</option>
            </select></div>
          <div className="fgroup"><label><input type="checkbox" checked={verifiedOnly} onChange={(e) => { setVerifiedOnly(e.target.checked); setPage(1); }} /> Verified only ✔</label></div>
          <button className="btn btn-ghost" style={{ width: "100%", marginBottom: 10 }}
            onClick={() => { setQ(""); setCats([]); setPlats([]); setLocs([]); setVerifiedOnly(false); setMaxBudget(0); setMinFollowers(0); setMinViews(0); setPage(1); }}>
            Clear all filters</button>
          <button className="btn btn-purple" style={{ width: "100%" }} onClick={saveAlert}><LineIcon name="bell" size={17} /> {t("saveSearch")}</button>
        </aside>
        <div ref={listRef}>
          <div className="toolbar search51">
            <div style={{ position: "relative", flex: 1, minWidth: 220 }}>
              <input className="input" placeholder="Search by name, category or district…" value={q} role="combobox" aria-expanded={suggestOpen} aria-label="Search creators"
                onChange={(e) => { setQ(e.target.value); setPage(1); setSuggestOpen(true); }}
                onFocus={() => setSuggestOpen(true)} onBlur={() => setTimeout(() => setSuggestOpen(false), 180)}
                onKeyDown={(e) => { if (e.key === "Enter" && q) pickSearch(q); if (e.key === "Escape") setSuggestOpen(false); }} />
              {suggestOpen && suggestions.length > 0 && (
                <div className="suggest" role="listbox">
                  {suggestions.map((s) => (
                    <button key={s.label + s.hint} role="option" aria-selected={false} onMouseDown={() => pickSearch(s.label)}>
                      <LineIcon name={s.hint === "Recent search" ? "clock" : "search"} size={17} /><b>{s.label}</b><span style={{ color: "var(--gray)", fontSize: 13 }}>{s.hint}</span>
                    </button>))}
                </div>)}
            </div>
            <select className="input" value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} aria-label="Sort creators">
              <option value="popular">Most popular</option><option value="views">Highest avg views</option>
              <option value="followers">Most followers</option><option value="rating">Highest rated</option>
              <option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option>
            </select>
          </div>
          <div className="chip-row" role="group" aria-label="Category">
            <button type="button" className={!cats.length ? "on" : ""} onClick={() => { setCats([]); setPage(1); }}>{t("all49")}</button>
            {categories.map((c) => <button key={c.name} type="button" className={cats.includes(c.name) ? "on" : ""} aria-pressed={cats.includes(c.name)} onClick={() => toggle(cats, setCats, c.name)}>{c.name}</button>)}
          </div>
          <p style={{ color: "var(--gray)", marginTop: 0, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }} aria-live="polite">
            {loading ? "Loading creators…" : `${t("showing")} ${results.length ? (safePage - 1) * PAGE + 1 : 0}–${Math.min(safePage * PAGE, results.length)} ${t("of")} ${results.length} ${t("results")}`}
            {!loading && <DemoBadge live={live} />}
          </p>
          <p className="rate-note55">{t("avg55")} · {t("simple55Note")}</p>
          {err && <div className="err">{err}</div>}
          {!loading && q && results.length === 0 && (() => { const dym = didYouMean(q, [...categories.map((c) => c.name), ...allDistricts, ...platforms, ...items.map((c) => c.name)]); return dym ? (
            <p style={{ color: "var(--gray)" }}>{t("didYouMean")} <button className="btn btn-ghost" style={{ padding: "6px 16px" }} onClick={() => pickSearch(dym)}>{dym}</button> ?</p>) : null; })()}
          {loading ? <div className="grid3" role="status" aria-busy="true" aria-label="Loading">{[1, 2, 3].map((i) => <div key={i} className="skel" style={{ minHeight: 320 }} />)}</div>
            : shown.length ? (
              <div className="grid3" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(min(280px,100%),1fr))" }}>
                {shown.map((c) => <CreatorCard key={c.id} c={c} />)}
              </div>) : (
              <div className="panel" style={{ textAlign: "center", padding: 56 }}>
                <img className="empty-mascot mascot-sway" src={MASCOT_FINAL178} alt="" width={560} height={373} loading="lazy" /><h3>{t("noMatchTitle")}</h3>
                <p style={{ color: "var(--gray)" }}>{t("noMatchBody")}</p>
                <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
                <button className="btn btn-ghost" onClick={() => { setQ(""); setCats([]); setPlats([]); setLocs([]); setVerifiedOnly(false); setMaxBudget(0); setMinFollowers(0); setMinViews(0); setPage(1); }}>{t("clearFilters")}</button>
                <button className="btn btn-purple" onClick={saveAlert}><LineIcon name="bell" size={17} /> {t("saveSearch")}</button></div>
              </div>)}
          <details className="fold49"><summary>{t("guides49")}</summary><RankingNote sort={sort} /></details>
          <Pagination page={safePage} pages={pages} onPage={(p) => { setPage(p); listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }} />
        </div>
      </div>
    </>
  );
}
export default function CreatorsPage() { return <Suspense><Directory /></Suspense>; }
