"use client";
// Iteration 106 owner redirect: Browse SIMPLE like Ajgubi — title,
// search/filter card, result count, campaign grid. No tabs, no
// summary line, no banner, no chips row. Saved = small heart on card.
import { useEffect, useState } from "react";
import { DashShell } from "@/components/dash";
import { CampaignCard } from "@/components/ui";
import { campaigns as demoCampaigns232, categories, slotsRemaining, campaignDeadlineDays, type Campaign } from "@/lib/data";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { fetchCampaigns, fetchMyApplications98, normStatus98, type AppDoc } from "@/lib/store";
import { Empty74, Search74 } from "@/components/ajgubi74";
import { Drop76 } from "@/components/inner76";

export default function P() {
  const { user } = useAuth(); const { t } = useLang();
  const [q, setQ] = useState(""); const [cat, setCat] = useState(""); const [plat, setPlat] = useState(""); const [sort, setSort] = useState("new");
  const [appliedIds, setAppliedIds] = useState<string[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]); const [savedOnly107, setSavedOnly107] = useState(false); // i107 slim saved toggle, no tab clutter
  const [campaigns, setCampaigns] = useState<Campaign[]>([]); const [live264, setLive264] = useState<boolean | null>(null); // i264 live Firestore replaces demo; never seed demo as if live
  const [real, setReal] = useState<AppDoc[] | null>(null); const [loadErr98, setLoadErr98] = useState(false); const [reload98, setReload98] = useState(0);
  useEffect(() => {
    const arr100 = (k: string) => { try { const v = JSON.parse(localStorage.getItem(k) || "[]"); return Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === "string" && x))] : []; } catch { return []; } };
    setSavedIds(arr100("bhuiyan-saved-campaigns"));
    const withdrawn100 = new Set(arr100("bhuiyan-withdrawn98"));
    setAppliedIds(arr100("bhuiyan-applied").filter((id) => !withdrawn100.has(id)));
  }, []);
  useEffect(() => { let alive232 = true; fetchCampaigns().then((r) => { if (alive232) { setCampaigns(r.items); setLive264(r.live); } }).catch(() => { if (alive232) { setCampaigns(demoCampaigns232); setLive264(false); } }); return () => { alive232 = false; }; }, []); // i264 loading/sample states explicit, failure never silent demo
  useEffect(() => { if (!user) return; let alive106 = true; fetchMyApplications98(user.uid).then((r) => { if (!alive106) return; setReal(r.items); setLoadErr98(!r.ok); }); return () => { alive106 = false; }; }, [user, reload98]); // i106 stale fetch never overwrites newer account/reload
  function toggleSave(id: string) { // i107 functional update: rapid heart taps never lose a save
    setSavedIds((prev) => { const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try { localStorage.setItem("bhuiyan-saved-campaigns", JSON.stringify(next)); } catch {} return next; });
  }
  const days = (c: (typeof campaigns)[number]) => { const d = campaignDeadlineDays(c); return Number.isFinite(d) ? d : 9999; }; // i103 invalid deadline never scrambles sort
  const shown = campaigns.filter((c) =>
    (!cat || c.category === cat) && (!plat || (c.platform ?? "").includes(plat)) &&
    (!savedOnly107 || savedIds.includes(c.id)) && // i107 saved-only view
    (!q.trim() || (c.title + " " + c.brand + " " + c.category + " " + c.desc + " " + (c.platform ?? "")).toLowerCase().replace(/\s+/g, " ").includes(q.trim().toLowerCase().replace(/\s+/g, " ")))) // i115 repeated spaces in search never hide matches; i107 search also matches description
    .sort((a, b) => sort === "rate" ? (Number.isFinite(b.ratePerMillion) ? b.ratePerMillion! : 0) - (Number.isFinite(a.ratePerMillion) ? a.ratePerMillion! : 0) // i102 NaN rate never scrambles sort
      : sort === "deadline" ? days(a) - days(b)
      : sort === "slots" ? slotsRemaining(b) - slotsRemaining(a) : days(a) - days(b));
  const dead230 = new Set((real ?? []).filter((a) => ["withdrawn","withdraw","rejected","declined","not selected","expired","cancelled","canceled"].includes(normStatus98(a.status))).map((a) => a.campaignId)); // i230 server withdrawn/rejected beats stale local Applied
  const appliedSet = new Set([...appliedIds.filter((id) => !dead230.has(id)), ...(real ?? []).filter((a) => !["withdrawn","withdraw","rejected","declined","not selected","expired","cancelled","canceled"].includes(normStatus98(a.status))).map((a) => a.campaignId).filter((id) => typeof id === "string" && id)]); // i108 empty campaignId never marks applied
  const savedCount107 = campaigns.filter((c) => savedIds.includes(c.id)).length; // i107 stale saved ids never inflate count
  const clearFilters = () => { setQ(""); setCat(""); setPlat(""); setSort("new"); setSavedOnly107(false); };
  return (
    <DashShell title={t("browseCampaigns")} sub={t("sub108")} headCls="browse107-head browse112-head browse113-head browse114-head browse115-head browse121-head browse122-head browse123-head browse124-head">
      <section className="card74 browse84-filter browse106-filter browse111-filter browse112-filter browse113-filter browse114-filter browse115-filter browse122-filter browse123-filter browse124-filter">
        <div className="filter74">
          <Search74 value={q} onChange={setQ} placeholder={t("searchCamp74")} label={t("searchCamp74")} />
          <Drop76 label={t("platform84")} value={plat} onChange={setPlat}
            options={[{ value: "", label: `${t("all74")} · ${t("platform84")}` }, ...["Facebook", "TikTok", "YouTube"].map((x) => ({ value: x, label: x }))]} />
          <Drop76 label={t("categories")} value={cat} onChange={setCat}
            options={[{ value: "", label: `${t("all74")} · ${t("categories")}` }, ...categories.map((c) => ({ value: c.name, label: c.name }))]} />
        </div>
      </section>
      {/* i111 owner 100pct match: no results/sort/saved row, Ajgubi has none */}
      {loadErr98 && <p className="load98-err" role="alert">{t("loadErr98")} <button type="button" onClick={() => setReload98(reload98 + 1)}>{t("retry97")}</button></p>}
      {live264 === null && <p className="load98-line" role="status">{t("loadingEarn156")}</p>}
      {live264 === false && <p className="load98-err" role="note">{t("demoMode")} — {t("sampleNoSlot264")}</p>}
      {shown.length
        ? <div className="grid74">{shown.map((c) => (
            <CampaignCard key={c.id} c={c} saved={savedIds.includes(c.id)} applied={appliedSet.has(c.id)} onSave={() => toggleSave(c.id)} />
          ))}</div>
        : <><Empty74 icon="search" title={savedOnly107 && !savedCount107 ? t("savedEmpty74") : t("noRows74")} sub={savedOnly107 && !savedCount107 ? t("savedEmptySub74") : t("noRowsSub84")} />
            <p className="empty98-act"><button type="button" className="btn btn-purple btn74" onClick={clearFilters}>{t("clear84")}</button></p></>}
    </DashShell>
  );
}
