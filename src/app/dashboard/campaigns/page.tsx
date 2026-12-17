"use client";
// Iteration 106 owner redirect: Browse SIMPLE like Ajgubi — title,
// search/filter card, result count, campaign grid. No tabs, no
// summary line, no banner, no chips row. Saved = small heart on card.
import { useEffect, useState } from "react";
import Link from "next/link";
import { DashShell } from "@/components/dash";
import { CampaignCard } from "@/components/ui";
import { campaigns as demoCampaigns232, categories, slotsRemaining, campaignDeadlineDays, type Campaign } from "@/lib/data";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { fetchCampaigns, fetchMyApplications98, normStatus98, type AppDoc } from "@/lib/store";
import { Empty74, Search74 } from "@/components/ajgubi74";
import { Drop76 } from "@/components/inner76";
import { profileKey150 } from "@/lib/wallet150";
import { track314 } from "@/lib/analytics"; // i314 pass2 round16 consent-safe stub
import { MASCOT_FINAL178 } from "@/lib/mascot-url224"; // i328 feed spotlight mascot

export default function P() {
  const { user } = useAuth(); const { t } = useLang();
  const [q, setQ] = useState(""); const [cat, setCat] = useState(""); const [plat, setPlat] = useState(""); const [sort, setSort] = useState("new");
  const [appliedIds, setAppliedIds] = useState<string[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]); const [savedOnly107, setSavedOnly107] = useState(false); // i107 slim saved toggle, no tab clutter
  const [qualify314, setQualify314] = useState(false); const [hideCheck329, setHideCheck329] = useState(false); const [myPlats314, setMyPlats314] = useState<string[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]); const [live264, setLive264] = useState<boolean | null>(null); // i264 live Firestore replaces demo; never seed demo as if live
  const [real, setReal] = useState<AppDoc[] | null>(null); const [loadErr98, setLoadErr98] = useState(false); const [reload98, setReload98] = useState(0);
  useEffect(() => { track314("campaign_list_viewed", { route_template: "/dashboard/campaigns" }); }, []); // i314 pass2: no-op unless cookies accepted
  useEffect(() => {
    const arr100 = (k: string) => { try { const v = JSON.parse(localStorage.getItem(k) || "[]"); return Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === "string" && x))] : []; } catch { return []; } };
    setSavedIds(arr100("bhuiyan-saved-campaigns"));
    try { const sp = new URLSearchParams(window.location.search); // i314 URL state: filters survive back/share
      if (sp.get("plat")) setPlat(sp.get("plat") || ""); if (sp.get("cat")) setCat(sp.get("cat") || "");
      if (sp.get("sort")) setSort(sp.get("sort") || "new"); if (sp.get("q")) setQ(sp.get("q") || "");
      if (sp.get("qualify") === "1") setQualify314(true);
      const y = +(sessionStorage.getItem("bhuiyan-browse-scroll314") || "0"); // i314 scroll restore
      if (y > 0) setTimeout(() => window.scrollTo(0, y), 350);
    } catch {}
    try { const d = JSON.parse(localStorage.getItem(profileKey150(null)) || "null") || {}; const chans = d.channels || {};
      setMyPlats314([["Facebook", chans.facebook?.url || d.facebook], ["TikTok", chans.tiktok?.url || d.tiktok], ["YouTube", chans.youtube?.url || d.youtube]]
        .filter(([, u]) => /(facebook\.com|fb\.com|tiktok\.com|youtube\.com|youtu\.be)\//.test(String(u || ""))).map(([n]) => n as string)); } catch {}
    const withdrawn100 = new Set(arr100("bhuiyan-withdrawn98"));
    try{ setHideCheck329(localStorage.getItem("bhuiyan-check329")==="1"); }catch{}
    setAppliedIds(arr100("bhuiyan-applied").filter((id) => !withdrawn100.has(id)));
  }, []);
  useEffect(() => { let alive232 = true; fetchCampaigns().then((r) => { if (alive232) { setCampaigns(r.items); setLive264(r.live); } }).catch(() => { if (alive232) { setCampaigns(demoCampaigns232); setLive264(false); } }); return () => { alive232 = false; }; }, []); // i264 loading/sample states explicit, failure never silent demo
  useEffect(() => { if (!user) return; let alive106 = true; fetchMyApplications98(user.uid).then((r) => { if (!alive106) return; setReal(r.items); setLoadErr98(!r.ok); }); return () => { alive106 = false; }; }, [user, reload98]); // i106 stale fetch never overwrites newer account/reload
  function toggleSave(id: string) { // i107 functional update: rapid heart taps never lose a save
    setSavedIds((prev) => { const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try { localStorage.setItem("bhuiyan-saved-campaigns", JSON.stringify(next)); } catch {} return next; });
  }
  const days = (c: (typeof campaigns)[number]) => { const d = campaignDeadlineDays(c); return Number.isFinite(d) ? d : 9999; }; // i103 invalid deadline never scrambles sort
  const alias314: Record<string, string> = { hashi: "comedy", moja: "comedy", khabar: "food", ranna: "food", khela: "sports", cricket314: "cricket", saj: "beauty", rup: "beauty", porashona: "education", shikkha: "education", gan: "music", gaan: "music", poshak: "fashion", jama: "fashion", shari: "fashion", mobile: "gadget", phone: "gadget", gram: "village", bebsha: "business", byabsha: "business", nach: "dance", byayam: "fitness" } // i314 pass9 taxonomy aliases; // i314 Banglish search aliases, curated
  const q314 = q.trim().toLowerCase().split(/\s+/).map((w) => alias314[w] || w).join(" ");
  const shown = campaigns.filter((c) =>
    (!qualify314 || (myPlats314.length > 0 && myPlats314.some((mp) => (c.platform ?? "").includes(mp)) && !appliedIds.includes(c.id))) && // i314 I-qualify = linked platform + not yet applied, real profile data only
    (!cat || c.category === cat) && (!plat || (c.platform ?? "").includes(plat)) &&
    (!savedOnly107 || savedIds.includes(c.id)) && // i107 saved-only view
    (!q314 || (c.title + " " + c.brand + " " + c.category + " " + c.desc + " " + (c.platform ?? "")).toLowerCase().replace(/\s+/g, " ").includes(q314))) // i115 repeated spaces in search never hide matches; i107 search also matches description
    .sort((a, b) => sort === "rate" ? (Number.isFinite(b.ratePerMillion) ? b.ratePerMillion! : 0) - (Number.isFinite(a.ratePerMillion) ? a.ratePerMillion! : 0) // i102 NaN rate never scrambles sort
      : sort === "deadline" ? days(a) - days(b)
      : sort === "slots" ? slotsRemaining(b) - slotsRemaining(a) : days(a) - days(b));
  const dead230 = new Set((real ?? []).filter((a) => ["withdrawn","withdraw","rejected","declined","not selected","expired","cancelled","canceled"].includes(normStatus98(a.status))).map((a) => a.campaignId)); // i230 server withdrawn/rejected beats stale local Applied
  const appliedSet = new Set([...appliedIds.filter((id) => !dead230.has(id)), ...(real ?? []).filter((a) => !["withdrawn","withdraw","rejected","declined","not selected","expired","cancelled","canceled"].includes(normStatus98(a.status))).map((a) => a.campaignId).filter((id) => typeof id === "string" && id)]); // i108 empty campaignId never marks applied
  const savedCount107 = campaigns.filter((c) => savedIds.includes(c.id)).length; // i107 stale saved ids never inflate count
  const closing314 = campaigns.filter((c) => { const d = campaignDeadlineDays(c); return Number.isFinite(d) && d >= 0 && d <= 7 && !c.id.startsWith("demo-") && !c.id.startsWith("sample-"); }).length; // i314 real closing-soon only, sample never counted
  const clearFilters = () => { setQ(""); setCat(""); setPlat(""); setSort("new"); setSavedOnly107(false); setQualify314(false); };
  useEffect(() => { try { const u = new URL(window.location.href); // i314 URL state sync, no navigation
    const set314 = (k: string, v: string) => v ? u.searchParams.set(k, v) : u.searchParams.delete(k);
    set314("plat", plat); set314("cat", cat); set314("sort", sort === "new" ? "" : sort); set314("q", q.trim()); set314("qualify", qualify314 ? "1" : "");
    window.history.replaceState(null, "", u); } catch {} }, [plat, cat, sort, q, qualify314]);
  useEffect(() => { const on314 = () => { try { sessionStorage.setItem("bhuiyan-browse-scroll314", String(window.scrollY)); } catch {} };
    window.addEventListener("scroll", on314, { passive: true }); return () => window.removeEventListener("scroll", on314); }, []);
  return (
    <DashShell title={t("browseCampaigns")} sub={t("sub108")} headCls="browse107-head browse112-head browse113-head browse114-head browse115-head browse121-head browse122-head browse123-head browse124-head">
      {/* i328 Mino-pattern mobile home feed: spotlight + real-count
          progress + quick chips. Mobile only (CSS), desktop simple
          browse unchanged. Real counts only, no invented numbers. */}
      <section className="feed328" aria-label={t("browseCampaigns")}>
        <div className="feed328-spot">
          <img src={MASCOT_FINAL178} alt="" width={72} height={72} />
          <span><b>{t("browseCampaigns")}</b><small>{t("sub108")}</small></span>
        </div>
        <div className="feed328-prog">
          <Link href="/dashboard/my-work?view=applications"><b>{appliedSet.size}</b><small>{t("tabApplied314")}</small></Link>
          <Link href="/dashboard/saved"><b>{savedCount107}</b><small>{t("todoSaved314").replace("{n}","").trim()}</small></Link>
          <Link href="/dashboard/payment"><b>$</b><small>{t("payment333")}</small></Link>
        </div>
        {(closing314 > 0 || appliedSet.size > 0 || myPlats314.length === 0) && (
          <div className="today329" aria-label={t("needsYou314")}>
            <b>{t("needsYou314")}</b>
            {myPlats314.length === 0 && <Link href="/dashboard/profile"><span className="tick329">1</span>{t("qualifyNone314")} →</Link>}
            {closing314 > 0 && <button type="button" onClick={() => setSort("deadline")}><span className="tick329">!</span>{t("todoClosing314").replace("{n}", String(closing314))} →</button>}
            {appliedSet.size > 0 && <Link href="/dashboard/my-work?view=applications"><span className="tick329">✓</span>{t("todoApplied314").replace("{n}", String(appliedSet.size))} →</Link>}
          </div>)}
        {!hideCheck329 && appliedSet.size === 0 && (
          <div className="today329" aria-label={t("needsYou314")}>
            <b>{t("browseCampaigns")}</b>
            <Link href="/dashboard/profile" className={myPlats314.length ? "done329" : ""}><span className="tick329">{myPlats314.length ? "✓" : "1"}</span>{t("viewProfile131")} →</Link>
            <Link href="/dashboard/payment?view=methods"><span className="tick329">2</span>{t("payment333")} →</Link>
            <button type="button" onClick={() => { setHideCheck329(true); try{localStorage.setItem("bhuiyan-check329","1")}catch{} }}><span className="tick329">×</span>{t("notNow")}</button>
          </div>)}
        <nav className="feed328-chips" aria-label={t("more307")}>
          <Link href="/dashboard/my-work?view=orders">{t("tabOrders314")}</Link>
          <Link href="/dashboard/payment?view=methods">{t("payment333")}</Link>
          <Link href="/dashboard/profile">{t("viewProfile131")}</Link>
          <Link href="/dashboard/notifications">{t("notifications")}</Link>
          <Link href="/dashboard/settings">{t("settings")}</Link>
        </nav>
      </section>
      <section className="card74 browse84-filter browse106-filter browse111-filter browse112-filter browse113-filter browse114-filter browse115-filter browse122-filter browse123-filter browse124-filter">
        <div className="filter74">
          <Search74 value={q} onChange={setQ} placeholder={t("searchCamp74")} label={t("searchCamp74")} />
          <span className="browse314-platdrop"><Drop76 label={t("platform84")} value={plat} onChange={setPlat}
            options={[{ value: "", label: `${t("all74")} · ${t("platform84")}` }, ...["Facebook", "TikTok", "YouTube"].map((x) => ({ value: x, label: x }))]} /></span>
          <Drop76 label={t("categories")} value={cat} onChange={setCat}
            options={[{ value: "", label: `${t("all74")} · ${t("categories")}` }, ...categories.map((c) => ({ value: c.name, label: c.name }))]} />
        </div>
      </section>
      {/* i314 worldwide pattern: mobile filter chips (platform + closing + rate), desktop keeps dropdowns */}
      <div className="chips314" role="group" aria-label={t("platform84")}>
        {[["", t("all74")], ["Facebook", "Facebook"], ["TikTok", "TikTok"], ["YouTube", "YouTube"]].map(([v, l]) => (
          <button key={v || "all"} type="button" aria-pressed={plat === v} className={plat === v ? "on" : ""} onClick={() => setPlat(v)}>{l}</button>))}
        <button type="button" aria-pressed={sort === "deadline"} className={sort === "deadline" ? "on" : ""} onClick={() => setSort(sort === "deadline" ? "new" : "deadline")}>{t("stage_closing")}</button>
        <button type="button" aria-pressed={sort === "rate"} className={sort === "rate" ? "on" : ""} onClick={() => setSort(sort === "rate" ? "new" : "rate")}>{t("rateChip314")}</button>
        <button type="button" aria-pressed={qualify314} className={qualify314 ? "on" : ""} onClick={() => setQualify314(!qualify314)}>✓ {t("qualify314")}</button>
      </div>
      {/* i314 to-do strip: only real existing counts, hidden when nothing to do */}
      {(appliedSet.size > 0 || savedCount107 > 0 || closing314 > 0) && (
        <nav className="todo314" aria-label={t("needsYou314")}>
          <b className="needs314">{t("needsYou314")}:</b>
          {appliedSet.size > 0 && <Link href="/dashboard/my-work?view=applications">{t("todoApplied314").replace("{n}", String(appliedSet.size))} →</Link>}
          {savedCount107 > 0 && <button type="button" aria-pressed={savedOnly107} onClick={() => setSavedOnly107(!savedOnly107)}>{t("todoSaved314").replace("{n}", String(savedCount107))}</button>}
          {closing314 > 0 && <button type="button" onClick={() => setSort("deadline")}>{t("todoClosing314").replace("{n}", String(closing314))}</button>}
        </nav>)}
      {/* i111 owner 100pct match: no results/sort/saved row, Ajgubi has none */}
      {loadErr98 && <p className="load98-err" role="alert">{t("loadErr98")} <button type="button" onClick={() => setReload98(reload98 + 1)}>{t("retry97")}</button></p>}
      {live264 === null && <div className="grid74" role="status" aria-busy="true" aria-label={t("loadingEarn156")}>{[0,1,2,3].map((i) => <div key={i} className="skel314" aria-hidden="true"><i className="w40" /><i className="w70" /><i /><i className="w40" /></div>)}</div>}
      {live264 === false && <p className="load98-err" role="note">{t("demoMode")} — {t("sampleNoSlot264")}</p>}
      <div className="sect330"><b>{t("browseCampaigns")}</b><small>{shown.length}</small></div>
      {live264 === null ? null : shown.length
        ? <div className="grid74">{shown.map((c) => (
            <CampaignCard key={c.id} c={c} saved={savedIds.includes(c.id)} applied={appliedSet.has(c.id)} onSave={() => toggleSave(c.id)} />
          ))}</div>
        : <><Empty74 icon="search" title={savedOnly107 && !savedCount107 ? t("savedEmpty74") : t("noRows74")} sub={savedOnly107 && !savedCount107 ? t("savedEmptySub74") : t("noRowsSub84")} />
            {qualify314 && <p className="bn314" role="status">{t("qualifyNone314")}</p>}
            <p className="empty98-act"><button type="button" className="btn btn-purple btn74" onClick={clearFilters}>{t("clear84")}</button></p></>}
      <p className="bn314" role="note">{t("calm314")}</p>
      <p className="bn314" role="note">{t("sortWhy314")} {t("newStart314")}</p>
      <p className="bn314" role="note">{t("trust314")}</p>
    </DashShell>
  );
}