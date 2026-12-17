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
  const [fundedOnly, setFundedOnly] = useState(params.get("funded") === "1");
  const [page, setPage] = useState(() => { const n = Math.floor(+(params.get("page") ?? 1)); return Number.isFinite(n) && n > 0 ? Math.min(n, 1000) : 1; });
  const listRef = useRef<HTMLDivElement>(null); const [pillCue224, setPillCue224] = useState(true); const first = useRef(true);
  useEffect(() => { fetchCampaigns().then(({ items, live, error270 }) => { setItems(items); setLive(live); setLoadErr270(!!error270); }).finally(() => setLoading(false)); }, []); // i270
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
    // i284 deterministic ties (equal rates/slots keep one stable order across
    // refresh, pagination and back/forward); sample rates stay sample-labelled.
    if (sort === "slots") r = [...r].sort((a, b) => slotsRemaining(b) - slotsRemaining(a) || a.id.localeCompare(b.id));
    if (sort === "rate") r = [...r].sort((a, b) => (b.ratePerMillion ?? 0) - (a.ratePerMillion ?? 0) || a.id.localeCompare(b.id));
    return r;
  }, [items, q, cat, sort, fundedOnly]);
  const pages = Math.max(1, Math.ceil(results.length / PAGE));
  const safePage = Math.min(page, pages);
  const shown = results.slice((safePage - 1) * PAGE, safePage * PAGE);
  return (
    <>
      <PageHero title={t("campTitle234")} sub={t("campSub234")} />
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
            <label style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 700 }}>
              <input type="checkbox" style={{ width: 20, height: 20, flex: "none" }} checked={fundedOnly} onChange={(e) => { setFundedOnly(e.target.checked); setPage(1); }} /> {t("fundedOnlyLbl")}
            </label>
            {(q || cat || fundedOnly || sort !== "newest") && <button type="button" className="btn btn-ghost camp302-clear" style={{ padding: "8px 16px", minHeight: 44 }}
            onClick={() => { setQ(""); setCat(""); setFundedOnly(false); setSort("newest"); setPage(1); }}>{t("clear234")}</button>}
          </div>{/* i302 sticky = compact search row only; pills+results scroll away, cards never sliced under 235px bar */}
          <div className="camp302-pillsrow">
            <div className="chipwrap224 camp299-pills"><div className="chip-row chip216 chip220 chip298-wrap chip303-wrap" data-avoid-mascot220 role="group" aria-label={t("catScroll234")} onScroll={(e) => { const el = e.currentTarget; setPillCue224(el.scrollLeft + el.clientWidth < el.scrollWidth - 8); }}>
            <button type="button" className={!cat ? "on" : ""} aria-pressed={!cat} onClick={() => { setCat(""); setPage(1); }}>{t("all49")}</button>
            {categories.map((c) => <button key={c.name} type="button" className={cat === c.name ? "on" : ""} aria-pressed={cat === c.name} onClick={() => { setCat(cat === c.name ? "" : c.name); setPage(1); }}>{catLabel240(c.name)}</button>)}
          </div>{pillCue224 && <span className="chipcue224" aria-hidden>›</span>}</div>
          <p className="camp299-results" aria-live="polite">
            {loading && !results.length ? t("loadingCamp234") : results.length === 0 ? `0 ${t("results234")}` : results.length === 1 ? `1 ${t("result234")}` : `${t("showing")} ${(safePage - 1) * PAGE + 1}–${Math.min(safePage * PAGE, results.length)} ${t("of")} ${results.length} ${t("results234")}`}
            {!loading && !fundedOnly && <DemoBadge live={live} />}{/* i257 demo badge never sits on a live-only funded view */}
          </p>
          </div>{/* i302 pills+results static below compact sticky row */}
          <p style={{ color: "var(--gray)", fontSize: 14 }}>{t("demoSegNote")} {t("slotNote")}</p>
          {fundedOnly && <p role="note" style={{ color: "var(--gray)", fontSize: 14 }}>{({ en: "Funded means Iftopia has marked this live campaign funded — it is a status label only: no company deposit is held here and no escrow is offered. Sample campaigns are never funded, and viewing one never reserves a slot.", bn: "Funded মানে Iftopia এই live campaign-কে funded হিসেবে চিহ্নিত করেছে — নমুনা campaign কখনো funded নয়, আর দেখলেই slot reserve হয় না।", hi: "Funded का मतलब है Iftopia ने इस live campaign को funded चिह्नित किया है — नमूना campaign कभी funded नहीं होते, और देखने से slot reserve नहीं होता।", ne: "Funded भनेको Iftopia ले यो live campaign लाई funded चिन्ह लगाएको हो — नमुना campaign कहिल्यै funded हुँदैनन्, र हेर्दैमा slot reserve हुँदैन।" }[lang])}</p>}{/* i270 funded definition visible */}
          <p className="rate-note55">{t("simple55Note")}</p>

          <p role="note" className="brief328">{t("brief328")}</p>{/* i328 brief clarity before Apply */}
          {loading && !shown.length ? <div className="grid3" role="status" aria-busy="true" aria-label="Loading">{[1, 2, 3].map((i) => <div key={i} className="skel" style={{ minHeight: 260 }} />)}</div>
            : shown.length ? <div className="grid3" data-avoid-mascot220>{shown.map((c) => <CampaignCard key={c.id} c={c} />)}</div>
            : <div className="panel empty"><img className="empty-mascot mascot-sway" src={MASCOT_FINAL178} alt="" width={560} height={373} loading="lazy" /><h3>{fundedOnly ? (loadErr270 ? ({ en: "Live campaigns could not load", bn: "Live campaign load করা যায়নি", hi: "Live campaign load नहीं हो सके", ne: "Live campaign load हुन सकेन" }[lang]) : ({ en: "No funded live campaigns match", bn: "কোনো funded live ক্যাম্পেইন মিলছে না", hi: "कोई funded live कैंपेन मेल नहीं खाता", ne: "कुनै funded live क्याम्पेन मिल्दैन" }[lang])) : live ? ({ en: "No live campaigns match", bn: "কোনো live campaign মেলেনি", hi: "कोई live campaign नहीं मिला", ne: "कुनै live campaign मिलेन" }[lang]) : ({ en: "No sample campaigns match", bn: "কোনো নমুনা campaign মেলেনি", hi: "कोई नमूना campaign नहीं मिला", ne: "कुनै नमुना campaign मिलेन" }[lang])}</h3><p>{fundedOnly ? (loadErr270 ? ({ en: "This does not mean no funded campaigns exist — please try again. Sample campaigns are never funded live campaigns.", bn: "এর মানে এই নয় যে funded campaign নেই — আবার চেষ্টা করুন। নমুনা campaign কখনো funded live নয়।", hi: "इसका मतलब यह नहीं कि funded campaign नहीं हैं — फिर कोशिश करें। नमूना campaign कभी funded live नहीं होते।", ne: "यसको अर्थ funded campaign छैनन् भन्ने होइन — फेरि प्रयास गर्नुहोस्। नमुना campaign कहिल्यै funded live हुँदैनन्।" }[lang]) : ({ en: "Sample campaigns are not funded live campaigns. Clear the filter to see samples, or join as a promoter for when a real campaign is posted.", bn: "নমুনা ক্যাম্পেইন funded live ক্যাম্পেইন নয়। নমুনা দেখতে filter মুছুন, বা আসল ক্যাম্পেইনের জন্য প্রমোটার হিসেবে যোগ দিন।", hi: "नमूना कैंपेन funded live कैंपेन नहीं हैं। नमूने देखने के लिए filter साफ़ करें, या असली कैंपेन के लिए प्रमोटर बनें।", ne: "नमुना क्याम्पेन funded live क्याम्पेन होइनन्। नमुना हेर्न filter हटाउनुहोस्, वा वास्तविक क्याम्पेनका लागि प्रमोटर बन्नुहोस्।" }[lang] || "")) : live ? t("noCampSub234") : ({ en: "Samples are separate from live campaigns — this search does not prove no live campaigns exist. Try a different search, or clear the filters.", bn: "নমুনা live campaign থেকে আলাদা — এই search প্রমাণ করে না যে live campaign নেই। অন্য search চেষ্টা করুন, বা filter মুছুন।", hi: "नमूने live campaign से अलग हैं — यह search साबित नहीं करता कि live campaign नहीं हैं। दूसरी search आज़माएँ, या filter साफ़ करें।", ne: "नमुना live campaign भन्दा फरक हुन् — यो search ले live campaign छैनन् भनेर प्रमाणित गर्दैन। अर्को search प्रयास गर्नुहोस्, वा filter हटाउनुहोस्।" }[lang])}</p>
                {q && (() => { const dym = didYouMean(q, categories.map((c) => c.name)); return dym ? <p>{t("didYouMean")} <button type="button" className="btn btn-ghost" style={{ padding: "6px 16px", minHeight: 44 }} onClick={() => { setQ(dym); setPage(1); }}>{dym}</button> ?</p> : null; })()}
                {(q || cat || fundedOnly || sort !== "newest") && <p><button type="button" className="btn btn-purple" style={{ minHeight: 44 }} onClick={() => { setQ(""); setCat(""); setFundedOnly(false); setSort("newest"); setPage(1); }}>{t("clear234")}</button></p>}{/* i282 recovery inside the empty state itself */}</div>}
          {items.some((c) => isCampaignClosed(c)) && (
            <section aria-label={t("closedCampaigns")} style={{ marginTop: 48 }}>
              <h2>{t("closedCampaigns")}</h2>
              <p style={{ color: "var(--gray)" }}>{t("closedSub234")}</p>
              <div className="grid3">{items.filter((c) => isCampaignClosed(c)).slice(0, 6).map((c) => <CampaignCard key={c.id} c={c} />)}</div>
            </section>)}
          <Pagination page={safePage} pages={pages} onPage={(p) => { setPage(p); listRef.current?.scrollIntoView({ behavior: "smooth" }); }} />
          <details className="fold49"><summary>{t("guides49")}</summary><RankingNote sort={sort} kind="campaigns" /><CampBudget31/><ApplyGuide32/><FundingGuide33/><PayoutGuide34/><DisputeGuide35/><VerifyGuide36/><NotifGuide37/><SecGuide38/><PricingGuide39/><CreatorGuide40/><DataGuide41/><DashGuide42/><CheckoutGuide43/><PayoutGuide44/><NotifGuide45/><PrivGuide46/><RefGuide47/></details>
          <div className="cta" style={{ marginTop: 56 }}>
            <div><h2>{t("newHere234")}</h2><p>{t("joinSub234")}</p></div>
            <Link href="/signup" className="btn btn-purple">{t("joinBtn234")}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
function Fallback214() {
  const { t } = useLang();
  return (<>
    <PageHero title={t("campTitle234")} sub={t("campSub234")} />
    <section className="sec" style={{ paddingTop: 48 }}><div className="wrap">
      <div className="camp299-reserve" aria-hidden="true"><div className="skel camp299-reserve-bar" /><div className="skel camp299-reserve-pills" /></div>{/* i299 reserve filter height, cards never jump */}
      <div className="grid3 camp214-ssr">{seedCampaigns214.filter((c) => !isCampaignClosed(c)).map((c) => <CampaignCard key={c.id} c={c} />)}</div>
    </div></section>
  </>);
}
export default function CampaignsPage() { return <Suspense fallback={<Fallback214 />}><List /></Suspense>; }
