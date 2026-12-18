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
import { profileKey150, loadWallet150, ready150, PAY150 } from "@/lib/wallet150";
import { track314 } from "@/lib/analytics"; // i314 pass2 round16 consent-safe stub
import { MASCOT_FINAL178 } from "@/lib/mascot-url224"; // i328 feed spotlight mascot

export default function P() {
  const { user } = useAuth(); const { t, lang } = useLang();
  const [q, setQ] = useState(""); const [cat, setCat] = useState(""); const [plat, setPlat] = useState(""); const [sort, setSort] = useState("new");
  const [appliedIds, setAppliedIds] = useState<string[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]); const [savedOnly107, setSavedOnly107] = useState(false); // i107 slim saved toggle, no tab clutter
  const [qualify314, setQualify314] = useState(false); const [hideCheck329, setHideCheck329] = useState(true); // i402 no checklist flash before dismiss state reads
  const [myPlats314, setMyPlats314] = useState<string[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]); const [live264, setLive264] = useState<boolean | null>(null); // i264 live Firestore replaces demo; never seed demo as if live
  const [real, setReal] = useState<AppDoc[] | null>(null); const [loadErr98, setLoadErr98] = useState(false); const [reload98, setReload98] = useState(0);
  useEffect(() => { track314("campaign_list_viewed", { route_template: "/dashboard/campaigns" }); }, []); // i314 pass2: no-op unless cookies accepted
  useEffect(() => {
    const arr100 = (k: string) => { try { const v = JSON.parse(localStorage.getItem(k) || "[]"); return Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === "string" && x))] : []; } catch { return []; } };
    setSavedIds(arr100(user ? `bhuiyan-saved-campaigns:${user.uid}` : "bhuiyan-saved-campaigns")); // i402 saved hearts are per-account, never A->B
    try { const sp = new URLSearchParams(window.location.search); // i314 URL state: filters survive back/share
      if (sp.get("plat")) setPlat(sp.get("plat") || ""); if (sp.get("cat")) setCat(sp.get("cat") || "");
      if (sp.get("sort")) setSort(sp.get("sort") || "new"); if (sp.get("q")) setQ(sp.get("q") || "");
      if (sp.get("qualify") === "1") setQualify314(true); if (sp.get("saved") === "1") setSavedOnly107(true); // i393 saved view survives back/share
      // i398 scroll restore waits for live data below (350ms race clamped on skeleton)
    } catch {}
    const withdrawn100 = new Set(arr100("bhuiyan-withdrawn98"));
    
    setAppliedIds(user ? [] : arr100("bhuiyan-applied").filter((id) => !withdrawn100.has(id))); // i402 signed-in applied state is server-only, device marks never leak across accounts
  }, [user?.uid]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { try{ setHideCheck329(!!user && localStorage.getItem(`bhuiyan-check329:${user.uid}`)==="1"); }catch{} }, [user?.uid]); // i401m checklist dismiss is per-account
  useEffect(() => { // i397 qualify reads the signed-in profile key, not demo
    try { const d = JSON.parse(localStorage.getItem(profileKey150(user?.uid)) || "null") || {}; const chans = d.channels || {};
      setMyPlats314([["Facebook", chans.facebook?.url || d.facebook], ["TikTok", chans.tiktok?.url || d.tiktok], ["YouTube", chans.youtube?.url || d.youtube]]
        .filter(([, u]) => /(facebook\.com|fb\.com|tiktok\.com|youtube\.com|youtu\.be)\//.test(String(u || ""))).map(([n]) => n as string)); } catch { setMyPlats314([]); }
  }, [user?.uid]);
  useEffect(() => { let alive232 = true; fetchCampaigns().then((r) => { if (alive232) { setCampaigns(r.items); setLive264(r.live); const y398 = +(sessionStorage.getItem("bhuiyan-browse-scroll314") || "0"); if (y398 > 0) requestAnimationFrame(() => window.scrollTo(0, y398)); } }).catch(() => { if (alive232) { setCampaigns(demoCampaigns232); setLive264(false); } }); return () => { alive232 = false; }; }, []); // i264 loading/sample states explicit, failure never silent demo
  useEffect(() => { setReal(null); setLoadErr98(false); if (!user) return; let alive106 = true; // i402 previous account applications cleared before fetch
    fetchMyApplications98(user.uid).then((r) => { if (!alive106) return; setReal(r.items); setLoadErr98(!r.ok); }); return () => { alive106 = false; }; }, [user, reload98]); // i106 stale fetch never overwrites newer account/reload
  const [saveErr399, setSaveErr399] = useState("");
  function toggleSave(id: string) { const next = savedIds.includes(id) ? savedIds.filter((x) => x !== id) : [...savedIds, id]; // i399 persist first, heart never lies, rapid heart taps never lose a save
    try { localStorage.setItem(user ? `bhuiyan-saved-campaigns:${user.uid}` : "bhuiyan-saved-campaigns", JSON.stringify(next)); setSavedIds(next); setSaveErr399(""); } catch { setSaveErr399("Could not save on this device — storage is unavailable."); requestAnimationFrame(() => document.getElementById("save-err399")?.scrollIntoView({ behavior: "smooth", block: "center" })); } }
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
    set314("plat", plat); set314("cat", cat); set314("sort", sort === "new" ? "" : sort); set314("q", q.trim()); set314("qualify", qualify314 ? "1" : ""); set314("saved", savedOnly107 ? "1" : ""); // i393
    window.history.replaceState(null, "", u); } catch {} }, [plat, cat, sort, q, qualify314, savedOnly107]);
  useEffect(() => { const on314 = () => { try { sessionStorage.setItem("bhuiyan-browse-scroll314", String(window.scrollY)); } catch {} };
    window.addEventListener("scroll", on314, { passive: true }); return () => window.removeEventListener("scroll", on314); }, []);
  return (
    <DashShell title={t("browseCampaigns")} sub="" headCls="browse107-head browse112-head browse113-head browse114-head browse115-head browse121-head browse122-head browse123-head browse124-head">
      {/* i328 Mino-pattern mobile home feed: spotlight + real-count
          progress + quick chips. Mobile only (CSS), desktop simple
          browse unchanged. Real counts only, no invented numbers. */}
      <section className="card74 browse84-filter browse106-filter browse111-filter browse112-filter browse113-filter browse114-filter browse115-filter browse122-filter browse123-filter browse124-filter">
        <div className="filter74">
          <Search74 value={q} onChange={setQ} placeholder={t("searchCamp74")} label={t("searchCamp74")} />
          <span className="browse314-platdrop"><Drop76 label={t("platform84")} value={plat} onChange={setPlat}
            options={[{ value: "", label: `${t("all74")} · ${t("platform84")}` }, ...["Facebook", "TikTok", "YouTube"].map((x) => ({ value: x, label: x }))]} /></span>
          <Drop76 label={t("categories")} value={cat} onChange={setCat}
            options={[{ value: "", label: `${t("all74")} · ${t("categories")}` }, ...categories.map((c) => ({ value: c.name, label: c.name }))]} />
        </div>
      </section>
      {/* i401 first-run checklist: real state only, dismissible, auto-hide when done */}
      {user && !hideCheck329 && (() => { const rows401: [boolean, string, string][] = [
        [myPlats314.length > 0, { en: "Link your channel in your profile", bn: "Profile-এ channel link করুন", hi: "Profile में channel link करें", ne: "Profile मा channel link गर्नुहोस्" }[lang], "/dashboard/profile"],
        [PAY150.some((m) => ready150(m, loadWallet150(user.uid))), { en: "Add a payout method (bKash / Nagad / Binance)", bn: "Payout method যোগ করুন (bKash / Nagad / Binance)", hi: "Payout method जोड़ें (bKash / Nagad / Binance)", ne: "Payout method थप्नुहोस् (bKash / Nagad / Binance)" }[lang], "/dashboard/payment?view=methods"],
        [appliedSet.size > 0, { en: "Apply to your first campaign", bn: "প্রথম campaign-এ apply করুন", hi: "पहले campaign में apply करें", ne: "पहिलो campaign मा apply गर्नुहोस्" }[lang], "/dashboard/campaigns"],
      ]; if (rows401.every((r) => r[0])) return null; return (
        <section className="check401" aria-label={{ en: "Getting started", bn: "শুরু করুন", hi: "शुरू करें", ne: "सुरु गर्नुहोस्" }[lang]}>
          <div className="check401-head"><b>{{ en: "Getting started", bn: "শুরু করুন", hi: "शुरू करें", ne: "सुरु गर्नुहोस्" }[lang]}</b><span>{rows401.filter((r) => r[0]).length}/{rows401.length}</span>
            <button type="button" aria-label="Dismiss getting started" onClick={() => { setHideCheck329(true); try { localStorage.setItem(`bhuiyan-check329:${user.uid}`, "1"); } catch {} }}>✕</button></div>
          {rows401.map(([done, label, href]) => done
            ? <p key={label} className="check401-row done"><span aria-hidden>✓</span> {label}</p>
            : <Link key={label} href={href} className="check401-row"><span aria-hidden>○</span> {label} <span aria-hidden>›</span></Link>)}
        </section>); })()}
      {/* i314 worldwide pattern: mobile filter chips (platform + closing + rate), desktop keeps dropdowns */}
      <div className="chips314" role="group" aria-label={t("platform84")}>
        {[["", t("all74")], ["Facebook", "Facebook"], ["TikTok", "TikTok"], ["YouTube", "YouTube"]].map(([v, l]) => (
          <button key={v || "all"} type="button" aria-pressed={plat === v} className={plat === v ? "on" : ""} onClick={() => setPlat(v)}>{l}</button>))}
        <button type="button" aria-pressed={sort === "deadline"} className={sort === "deadline" ? "on" : ""} onClick={() => setSort(sort === "deadline" ? "new" : "deadline")}>{t("stage_closing")}</button>
        <button type="button" aria-pressed={sort === "rate"} className={sort === "rate" ? "on" : ""} onClick={() => setSort(sort === "rate" ? "new" : "rate")}>{t("rateChip314")}</button>
        <button type="button" aria-pressed={qualify314} className={qualify314 ? "on" : ""} onClick={() => setQualify314(!qualify314)}>✓ {t("qualify314")}</button>
        <button type="button" aria-pressed={savedOnly107} className={savedOnly107 ? "on" : ""} onClick={() => setSavedOnly107(!savedOnly107)}>♥ {t("saved74")}{savedCount107 ? ` · ${savedCount107}` : ""}</button>{/* i393 saved filter was state-only, no way to turn it on */}
        {(q.trim() || cat || plat || sort !== "new" || qualify314 || savedOnly107) && <button type="button" className="chip393-clear" onClick={clearFilters}>✕ {t("clear84")}</button>}{/* i393 one-tap reset when any filter is active */}
      </div>
      {/* i314 to-do strip: only real existing counts, hidden when nothing to do */}
      {/* i111 owner 100pct match: no results/sort/saved row, Ajgubi has none */}
      {saveErr399 && <p id="save-err399" className="load98-err" role="alert">{saveErr399}</p>}
      {loadErr98 && <p className="load98-err" role="alert">{t("loadErr98")} <button type="button" onClick={() => setReload98(reload98 + 1)}>{t("retry97")}</button></p>}
      {live264 === null && <div className="grid74" role="status" aria-busy="true" aria-label={t("loadingEarn156")}>{[0,1,2,3].map((i) => <div key={i} className="skel314" aria-hidden="true"><i className="w40" /><i className="w70" /><i /><i className="w40" /></div>)}</div>}
      <div className="sect330"><b>{t("browseCampaigns")}</b><small role="status" aria-live="polite">{live264 === null ? "…" : shown.length}</small></div>{/* i393 result count announced on filter change */}
      {/* i340 campaign snap rail: real shown campaigns only (sample/demo excluded), same data as grid, mobile only */}
      {live264 !== null && shown.filter((c) => !c.id.startsWith("demo-") && !c.id.startsWith("sample-")).length > 1 && (
        <div className="rail340" role="region" aria-label={t("browseCampaigns")}>
          {shown.filter((c) => !c.id.startsWith("demo-") && !c.id.startsWith("sample-")).slice(0, 8).map((c) => (
            <Link key={c.id} href={`/campaigns/${encodeURIComponent(c.id)}`} className="rail340-card">
              <small>{c.platform}</small><b>{c.title}</b>
              <span>${Number.isFinite(c.ratePerMillion) ? c.ratePerMillion : 0} {t("perMillion")}</span>
            </Link>))}
        </div>)}
      {live264 === null ? null : shown.length
        ? <div className="grid74">{shown.map((c) => (
            <CampaignCard key={c.id} c={c} saved={savedIds.includes(c.id)} applied={appliedSet.has(c.id)} onSave={() => toggleSave(c.id)} />
          ))}</div>
        : <><Empty74 icon="search" title={savedOnly107 && !savedCount107 ? t("savedEmpty74") : t("noRows74")} sub={savedOnly107 && !savedCount107 ? t("savedEmptySub74") : t("noRowsSub84")} />
            {qualify314 && <p className="bn314" role="status">{t("qualifyNone314")}</p>}
            <p className="empty98-act"><button type="button" className="btn btn-purple btn74" onClick={clearFilters}>{t("clear84")}</button></p></>}
    </DashShell>
  );
}