"use client";
import Link from "next/link";
import { MASCOT_FINAL178 } from "@/lib/mascot-url224";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { campaigns as seedCampaigns214, categories, slotsRemaining, type Campaign } from "@/lib/data";
import { CampaignCard, PageHero } from "@/components/ui";
import { DemoBadge, Pagination } from "@/components/widgets";
import { fetchCampaigns } from "@/lib/store";
import { useLang } from "@/lib/i18n";
import { matchesQuery, didYouMean } from "@/lib/search";
import { isCampaignClosed } from "@/lib/routes";
import { RankingNote } from "@/components/deals";
import { SearchToggle53 } from "@/components/onboard53";
import { CampBudget31 } from "@/components/ops31";
import { ApplyGuide32 } from "@/components/ops32";
import { FundingGuide33 } from "@/components/ops33";
import { PayoutGuide34 } from "@/components/ops34";
import { DisputeGuide35 } from "@/components/ops35";
import { VerifyGuide36 } from "@/components/ops36";
import { NotifGuide37 } from "@/components/ops37";
import { SecGuide38 } from "@/components/ops38";
import { PricingGuide39 } from "@/components/ops39";
import { CreatorGuide40 } from "@/components/ops40";
import { DataGuide41 } from "@/components/ops41";
import { DashGuide42 } from "@/components/ops42";
import { CheckoutGuide43 } from "@/components/ops43";
import { PayoutGuide44 } from "@/components/ops44";
import { NotifGuide45 } from "@/components/ops45";
import { PrivGuide46 } from "@/components/ops46";
import { RefGuide47 } from "@/components/ops47";

const PAGE = 12;
function List() {
  const params = useSearchParams(); const router = useRouter(); const pathname = usePathname();
  const { t, lang } = useLang();
  const catLabel240 = (n: string) => t({ "Comedy & Entertainment":"catComedy63","Beauty & Fashion":"catBeauty63","Food & Cooking":"catFood63","Tech & Gadgets":"catTech63","Sports & Fitness":"catSports63","Education":"catEdu63","Village & Lifestyle":"catVillage63","Business & Finance":"catBiz63","Music & Dance":"catMusic63" }[n] ?? n); // i240 category labels localised, value stays canonical
  const [items, setItems] = useState<Campaign[]>(seedCampaigns214); const [live, setLive] = useState(false); const [loadErr270, setLoadErr270] = useState(false); const [loading, setLoading] = useState(true); // i214 SSR seed
  // i282 URL state is validated: an unknown category/sort or a non-numeric
  // page from a shared link must never strand the list at a false 0 results.
  const [q, setQ] = useState((params.get("q") ?? "").slice(0, 120));
  const [cat, setCat] = useState(categories.some((c) => c.name === params.get("cat")) ? params.get("cat")! : "");
  const [sort, setSort] = useState(["newest", "rate", "slots"].includes(params.get("sort") ?? "") ? params.get("sort")! : "newest");
  const [page, setPage] = useState(() => { const n = Math.floor(+(params.get("page") ?? 1)); return Number.isFinite(n) && n > 0 ? Math.min(n, 1000) : 1; });
  const listRef = useRef<HTMLDivElement>(null); const [pillCue224, setPillCue224] = useState(true); const first = useRef(true);
  const load397 = () => { setLoading(true); fetchCampaigns().then(({ items, live, error270 }) => { setItems(items); setLive(live); setLoadErr270(!!error270); }).catch(() => setLoadErr270(true)).finally(() => setLoading(false)); };
  useEffect(load397, []); // i270/i397 retryable, failure never silent seed
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const p = new URLSearchParams();
    if (q) p.set("q", q); if (cat) p.set("cat", cat); if (sort !== "newest") p.set("sort", sort);
if (page > 1) p.set("page", String(page));
    router.replace(p.toString() ? `${pathname}?${p}` : pathname, { scroll: false });
  }, [q, cat, sort, page, pathname, router]);
  const results = useMemo(() => {
    let r = items.filter((c) => !isCampaignClosed(c) &&
      matchesQuery(`${c.title} ${c.brand} ${c.category} ${c.desc} ${c.platform ?? ""}`, q) &&
      (!cat || c.category === cat));
    // i284 deterministic ties (equal rates/slots keep one stable order across
    // refresh, pagination and back/forward); sample rates stay sample-labelled.
    if (sort === "slots") r = [...r].sort((a, b) => slotsRemaining(b) - slotsRemaining(a) || a.id.localeCompare(b.id));
    if (sort === "rate") r = [...r].sort((a, b) => (b.ratePerMillion ?? 0) - (a.ratePerMillion ?? 0) || a.id.localeCompare(b.id));
    return r;
  }, [items, q, cat, sort]);
  const pages = Math.max(1, Math.ceil(results.length / PAGE));
  const safePage = Math.min(page, pages);
  const shown = results.slice((safePage - 1) * PAGE, safePage * PAGE);
  return (
    <>
      <PageHero title={t("campTitle234")} sub="" />
      <section className="sec" style={{ paddingTop: 48 }} data-avoid-mascot220>{/* i224 mascot never overlaps campaigns text/cards */}
        <div className="wrap" ref={listRef}>
          <SearchToggle53 active="campaigns" q={q} />
          <div className="toolbar toolbar221 camp298-toolbar camp299-toolbar camp302-toolbar camp303-toolbar" data-avoid-mascot220>
            <input className="input" maxLength={120} placeholder={t("campSearch234")} value={q} aria-label={t("campSearch234")}
              onChange={(e) => { setQ(e.target.value); setPage(1); }} />
            <select className="input" value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} aria-label={t("sort234")}>
              {/* i234 only sorts by values cards actually show (rate/slots) */}
              <option value="newest">{t("newest234")}</option><option value="rate">{t("rateSort234")}</option><option value="slots">{t("slotsSort234")}</option>
            </select>
            {(q || cat || sort !== "newest") && <button type="button" className="btn btn-ghost camp302-clear" style={{ padding: "8px 16px", minHeight: 44 }}
            onClick={() => { setQ(""); setCat(""); setSort("newest"); setPage(1); }}>{t("clear234")}</button>}
          </div>{/* i302 sticky = compact search row only; pills+results scroll away, cards never sliced under 235px bar */}
          <div className="camp302-pillsrow">
            <div className="chipwrap224 camp299-pills"><div className="chip-row chip216 chip220 chip298-wrap chip303-wrap" data-avoid-mascot220 role="group" aria-label={t("catScroll234")} onScroll={(e) => { const el = e.currentTarget; setPillCue224(el.scrollLeft + el.clientWidth < el.scrollWidth - 8); }}>
            <button type="button" className={!cat ? "on" : ""} aria-pressed={!cat} onClick={() => { setCat(""); setPage(1); }}>{t("all49")}</button>
            {categories.map((c) => <button key={c.name} type="button" className={cat === c.name ? "on" : ""} aria-pressed={cat === c.name} onClick={() => { setCat(cat === c.name ? "" : c.name); setPage(1); }}>{catLabel240(c.name)}</button>)}
          </div>{pillCue224 && <span className="chipcue224" aria-hidden>›</span>}</div>
          <p className="camp299-results" aria-live="polite">
            {loading ? t("loadingCamp234") : `${results.length} ${t("results234")}`}
            
          </p>
          </div>{/* i302 pills+results static below compact sticky row */}

          {loadErr270 && !loading ? <p className="load98-err" role="alert">{t("loadErr98")} <button type="button" style={{minHeight:44,fontWeight:800}} onClick={load397}>{t("retry97")}</button></p> : null}
          {loading ? <div className="grid3" role="status" aria-busy="true" aria-label="Loading">{[1, 2, 3].map((i) => <div key={i} className="skel" style={{ minHeight: 118 }} />)}</div>
            : shown.length ? <div className="grid3" data-avoid-mascot220>{shown.map((c) => <CampaignCard key={c.id} c={c} />)}</div>
            : <div className="panel empty"><img className="empty-mascot mascot-sway" src={MASCOT_FINAL178} alt="" width={560} height={373} loading="lazy" /><h3>{t("noCamp395")}</h3>
                {q && (() => { const dym = didYouMean(q, categories.map((c) => c.name)); return dym ? <p>{t("didYouMean")} <button type="button" className="btn btn-ghost" style={{ padding: "6px 16px", minHeight: 44 }} onClick={() => { setQ(dym); setPage(1); }}>{dym}</button> ?</p> : null; })()}
                {(q || cat || sort !== "newest") && <p><button type="button" className="btn btn-purple" style={{ minHeight: 44 }} onClick={() => { setQ(""); setCat(""); setSort("newest"); setPage(1); }}>{t("clear234")}</button></p>}{/* i282 recovery inside the empty state itself */}</div>}
          {!loading && !q && !cat && items.some((c) => isCampaignClosed(c)) && (
            <section aria-label={t("closedCampaigns")} style={{ marginTop: 48 }}>
              <h2>{t("closedCampaigns")}</h2>
              <div className="grid3">{items.filter((c) => isCampaignClosed(c)).slice(0, 6).map((c) => <CampaignCard key={c.id} c={c} />)}</div>
            </section>)}
          {!loading && <Pagination page={safePage} pages={pages} onPage={(p) => { setPage(p); listRef.current?.scrollIntoView({ behavior: "smooth" }); }} />}
        </div>
      </section>
    </>
  );
}
function Fallback214() {
  const { t } = useLang();
  return (<>
    <PageHero title={t("campTitle234")} sub="" />
    <section className="sec" style={{ paddingTop: 48 }}><div className="wrap">
      <div className="camp299-reserve" aria-hidden="true"><div className="skel camp299-reserve-bar" /><div className="skel camp299-reserve-pills" /></div>{/* i299 reserve filter height, cards never jump */}
      <div className="grid3" role="status" aria-busy="true" aria-label="Loading">{[1,2,3].map((i)=><div key={i} className="skel" style={{minHeight:118}} />)}</div>{/* i398 seed cards -> skeleton -> live was double flash */}
    </div></section>
  </>);
}
export default function CampaignsPage() { return <Suspense fallback={<Fallback214 />}><List /></Suspense>; }

