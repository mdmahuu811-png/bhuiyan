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
  const { t } = useLang();
  const [items, setItems] = useState<Campaign[]>(seedCampaigns214); const [live, setLive] = useState(false); const [loading, setLoading] = useState(true); // i214 SSR seed
  const [q, setQ] = useState(params.get("q") ?? "");
  const [cat, setCat] = useState(params.get("cat") ?? "");
  const [sort, setSort] = useState(params.get("sort") ?? "newest");
  const [fundedOnly, setFundedOnly] = useState(params.get("funded") === "1");
  const [page, setPage] = useState(Math.max(1, +(params.get("page") ?? 1)));
  const listRef = useRef<HTMLDivElement>(null); const [pillCue224, setPillCue224] = useState(true); const first = useRef(true);
  useEffect(() => { fetchCampaigns().then(({ items, live }) => { setItems(items); setLive(live); }).finally(() => setLoading(false)); }, []);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const p = new URLSearchParams();
    if (q) p.set("q", q); if (cat) p.set("cat", cat); if (sort !== "newest") p.set("sort", sort);
    if (fundedOnly) p.set("funded", "1"); if (page > 1) p.set("page", String(page));
    router.replace(p.toString() ? `${pathname}?${p}` : pathname, { scroll: false });
  }, [q, cat, sort, fundedOnly, page, pathname, router]);
  const results = useMemo(() => {
    let r = items.filter((c) => !isCampaignClosed(c) &&
      matchesQuery(`${c.title} ${c.brand} ${c.category} ${c.desc} ${c.platform ?? ""}`, q) &&
      (!cat || c.category === cat) && (!fundedOnly || (c.funded && !c.id.startsWith("demo-"))) /* i221 sample never funded */);
    if (sort === "budget") r = [...r].sort((a, b) => b.budget - a.budget);
    if (sort === "per-creator") r = [...r].sort((a, b) => b.budget / Math.max(1, b.creatorsNeeded) - a.budget / Math.max(1, a.creatorsNeeded));
    if (sort === "slots") r = [...r].sort((a, b) => slotsRemaining(b) - slotsRemaining(a));
    if (sort === "rate") r = [...r].sort((a, b) => (b.ratePerMillion ?? 0) - (a.ratePerMillion ?? 0)); // i233 rate sort reorders visibly
    return r;
  }, [items, q, cat, sort, fundedOnly]);
  const pages = Math.max(1, Math.ceil(results.length / PAGE));
  const safePage = Math.min(page, pages);
  const shown = results.slice((safePage - 1) * PAGE, safePage * PAGE);
  return (
    <>
      <PageHero title="Campaigns" sub="Campaigns posted by Iftopia. Promoters apply, work, submit proof and get paid per million counted views in US dollars ($)." />
      <section className="sec" style={{ paddingTop: 48 }} data-avoid-mascot220>{/* i224 mascot never overlaps campaigns text/cards */}
        <div className="wrap" ref={listRef}>
          <SearchToggle53 active="campaigns" q={q} />
          <div className="toolbar toolbar221" data-avoid-mascot220>
            <input className="input" placeholder="Search campaigns…" value={q} aria-label="Search campaigns"
              onChange={(e) => { setQ(e.target.value); setPage(1); }} />
            <select className="input" value={cat} onChange={(e) => { setCat(e.target.value); setPage(1); }} aria-label="Category">
              <option value="">All categories</option>
              {categories.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
            </select>
            <select className="input" value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} aria-label="Sort campaigns">
              <option value="newest">Newest</option><option value="budget">Highest budget</option>
              <option value="per-creator">Highest pay per creator</option><option value="rate">Highest rate per 1M views</option><option value="slots">Most slots open</option>
            </select>
            <label style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 700 }}>
              <input type="checkbox" style={{ width: 20, height: 20, flex: "none" }} checked={fundedOnly} onChange={(e) => { setFundedOnly(e.target.checked); setPage(1); }} /> {t("fundedOnlyLbl")}
            </label>
          </div>
          <div className="chipwrap224"><div className="chip-row chip216 chip220" data-avoid-mascot220 role="group" aria-label="Category, scroll for more" onScroll={(e) => { const el = e.currentTarget; setPillCue224(el.scrollLeft + el.clientWidth < el.scrollWidth - 8); }}>
            <button type="button" className={!cat ? "on" : ""} aria-pressed={!cat} onClick={() => { setCat(""); setPage(1); }}>{t("all49")}</button>
            {categories.map((c) => <button key={c.name} type="button" className={cat === c.name ? "on" : ""} aria-pressed={cat === c.name} onClick={() => { setCat(cat === c.name ? "" : c.name); setPage(1); }}>{c.name}</button>)}
          </div>{pillCue224 && <span className="chipcue224" aria-hidden>›</span>}</div>
          {(q || cat || fundedOnly || sort !== "newest") && <p><button type="button" className="btn btn-ghost" style={{ padding: "8px 16px", minHeight: 44 }}
            onClick={() => { setQ(""); setCat(""); setFundedOnly(false); setSort("newest"); setPage(1); }}>Clear search &amp; filters</button></p>}
          <p style={{ color: "var(--gray)", fontSize: 14 }}>{t("demoSegNote")} {t("slotNote")}</p>
          <p className="rate-note55">{t("simple55Note")}</p>
          <p style={{ color: "var(--gray)", display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }} aria-live="polite">
            {loading && !results.length ? "Loading campaigns…" : `${t("showing")} ${results.length ? (safePage - 1) * PAGE + 1 : 0}–${Math.min(safePage * PAGE, results.length)} ${t("of")} ${results.length} ${t("results")}`}
            {!loading && <DemoBadge live={live} />}
          </p>
          {loading && !shown.length ? <div className="grid3" role="status" aria-busy="true" aria-label="Loading">{[1, 2, 3].map((i) => <div key={i} className="skel" style={{ minHeight: 260 }} />)}</div>
            : shown.length ? <div className="grid3" data-avoid-mascot220>{shown.map((c) => <CampaignCard key={c.id} c={c} />)}</div>
            : <div className="panel empty"><img className="empty-mascot mascot-sway" src={MASCOT_FINAL178} alt="" width={560} height={373} loading="lazy" /><h3>No campaigns match</h3><p>Try a different search or category.</p>
                {q && (() => { const dym = didYouMean(q, categories.map((c) => c.name)); return dym ? <p>{t("didYouMean")} <button className="btn btn-ghost" style={{ padding: "6px 16px" }} onClick={() => { setQ(dym); setPage(1); }}>{dym}</button> ?</p> : null; })()}</div>}
          {items.some((c) => isCampaignClosed(c)) && (
            <section aria-label={t("closedCampaigns")} style={{ marginTop: 48 }}>
              <h2>{t("closedCampaigns")}</h2>
              <p style={{ color: "var(--gray)" }}>Past-deadline campaigns are never shown as open and accept no applications.</p>
              <div className="grid3">{items.filter((c) => isCampaignClosed(c)).slice(0, 6).map((c) => <CampaignCard key={c.id} c={c} />)}</div>
            </section>)}
          <Pagination page={safePage} pages={pages} onPage={(p) => { setPage(p); listRef.current?.scrollIntoView({ behavior: "smooth" }); }} />
          <details className="fold49"><summary>{t("guides49")}</summary><RankingNote sort={sort} kind="campaigns" /><CampBudget31/><ApplyGuide32/><FundingGuide33/><PayoutGuide34/><DisputeGuide35/><VerifyGuide36/><NotifGuide37/><SecGuide38/><PricingGuide39/><CreatorGuide40/><DataGuide41/><DashGuide42/><CheckoutGuide43/><PayoutGuide44/><NotifGuide45/><PrivGuide46/><RefGuide47/></details>
          <div className="cta" style={{ marginTop: 56 }}>
            <div><h2>New here?</h2><p>Join as a promoter, complete your profile and apply to a live campaign.</p></div>
            <Link href="/signup" className="btn btn-purple">Join as a promoter</Link>
          </div>
        </div>
      </section>
    </>
  );
}
function Fallback214() {
  return (<>
    <PageHero title="Campaigns" sub="Campaigns posted by Iftopia. Promoters apply, work, submit proof and get paid per million counted views in US dollars ($)." />
    <section className="sec" style={{ paddingTop: 48 }}><div className="wrap">
      <div className="grid3 camp214-ssr">{seedCampaigns214.filter((c) => !isCampaignClosed(c)).map((c) => <CampaignCard key={c.id} c={c} />)}</div>
    </div></section>
  </>);
}
export default function CampaignsPage() { return <Suspense fallback={<Fallback214 />}><List /></Suspense>; }
