"use client";
// Iteration 106 owner redirect: Browse SIMPLE like Ajgubi — title,
// search/filter card, result count, campaign grid. No tabs, no
// summary line, no banner, no chips row. Saved = small heart on card.
import { useEffect, useState } from "react";
import { DashShell } from "@/components/dash";
import { CampaignCard } from "@/components/ui";
import { campaigns, categories, slotsRemaining, campaignDeadlineDays } from "@/lib/data";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { fetchMyApplications98, normStatus98, type AppDoc } from "@/lib/store";
import { Empty74, Search74 } from "@/components/ajgubi74";
import { Drop76 } from "@/components/inner76";

export default function P() {
  const { user } = useAuth(); const { t } = useLang();
  const [q, setQ] = useState(""); const [cat, setCat] = useState(""); const [plat, setPlat] = useState(""); const [sort, setSort] = useState("new");
  const [appliedIds, setAppliedIds] = useState<string[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]); const [savedOnly107, setSavedOnly107] = useState(false); // i107 slim saved toggle, no tab clutter
  const [real, setReal] = useState<AppDoc[] | null>(null); const [loadErr98, setLoadErr98] = useState(false); const [reload98, setReload98] = useState(0);
  useEffect(() => {
    const arr100 = (k: string) => { try { const v = JSON.parse(localStorage.getItem(k) || "[]"); return Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === "string" && x))] : []; } catch { return []; } };
    setSavedIds(arr100("bhuiyan-saved-campaigns"));
    const withdrawn100 = new Set(arr100("bhuiyan-withdrawn98"));
    setAppliedIds(arr100("bhuiyan-applied").filter((id) => !withdrawn100.has(id)));
  }, []);
  useEffect(() => { if (!user) return; let alive106 = true; fetchMyApplications98(user.uid).then((r) => { if (!alive106) return; setReal(r.items); setLoadErr98(!r.ok); }); return () => { alive106 = false; }; }, [user, reload98]); // i106 stale fetch never overwrites newer account/reload
  function toggleSave(id: string) { // i107 functional update: rapid heart taps never lose a save
    setSavedIds((prev) => { const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try { localStorage.setItem("bhuiyan-saved-campaigns", JSON.stringify(next)); } catch {} return next; });
  }
  const days = (c: (typeof campaigns)[number]) => { const d = campaignDeadlineDays(c); return Number.isFinite(d) ? d : 9999; }; // i103 invalid deadline never scrambles sort
  const shown = campaigns.filter((c) =>
    (!cat || c.category === cat) && (!plat || (c.platform ?? "").includes(plat)) &&
    (!savedOnly107 || savedIds.includes(c.id)) && // i107 saved-only view
    (!q.trim() || (c.title + " " + c.brand + " " + c.category + " " + c.desc + " " + (c.platform ?? "")).toLowerCase().includes(q.trim().toLowerCase()))) // i107 search also matches description
    .sort((a, b) => sort === "rate" ? (Number.isFinite(b.ratePerMillion) ? b.ratePerMillion! : 0) - (Number.isFinite(a.ratePerMillion) ? a.ratePerMillion! : 0) // i102 NaN rate never scrambles sort
      : sort === "deadline" ? days(a) - days(b)
      : sort === "slots" ? slotsRemaining(b) - slotsRemaining(a) : days(a) - days(b));
  const appliedSet = new Set([...appliedIds, ...(real ?? []).filter((a) => !["withdrawn","withdraw","rejected","declined","not selected","expired","cancelled","canceled"].includes(normStatus98(a.status))).map((a) => a.campaignId).filter((id) => typeof id === "string" && id)]); // i108 empty campaignId never marks applied
  const savedCount107 = campaigns.filter((c) => savedIds.includes(c.id)).length; // i107 stale saved ids never inflate count
  const filtered = !!(q.trim() || cat || plat || sort !== "new" || savedOnly107);
  const clearFilters = () => { setQ(""); setCat(""); setPlat(""); setSort("new"); setSavedOnly107(false); };
  return (
    <DashShell title={t("browseCampaigns")} sub={t("sub108")} headCls="browse107-head">
      <section className="card74 browse84-filter browse106-filter browse111-filter">
        <div className="filter74">
          <Search74 value={q} onChange={setQ} placeholder={t("searchCamp74")} label={t("searchCamp74")} />
          <Drop76 label={t("platform84")} value={plat} onChange={setPlat}
            options={[{ value: "", label: `${t("all74")} · ${t("platform84")}` }, ...["Facebook", "TikTok", "YouTube"].map((x) => ({ value: x, label: x }))]} />
          <Drop76 label={t("categories")} value={cat} onChange={setCat}
            options={[{ value: "", label: `${t("all74")} · ${t("categories")}` }, ...categories.map((c) => ({ value: c.name, label: c.name }))]} />
        </div>
      </section>
      <p className="browse84-count browse107-count browse108-count browse109-count browse110-count browse111-count" aria-live="polite"><span className="browse111-sr">{shown.length} {t("results")}</span>
        <span className="browse109-tools"><button type="button" className="saved107" aria-pressed={savedOnly107} aria-label={t("saved107")} onClick={() => setSavedOnly107(!savedOnly107)}>♥ {t("saved109")} ({savedCount107})</button>
        <label className="sort108"><span>{t("sort84")}</span><select aria-label={t("sort84")} value={sort} onChange={(e) => setSort(["new","rate","deadline","slots"].includes(e.target.value) ? e.target.value : "new")}><option value="new">{t("sortNew84")}</option><option value="rate">{t("sortRate84")}</option><option value="deadline">{t("sortDeadline84")}</option><option value="slots">{t("sortSlots84")}</option></select></label>
        {filtered && <button type="button" className="clear109" aria-label={t("clear84")} onClick={clearFilters}>{t("clear109")}</button>}</span></p>
      {loadErr98 && <p className="load98-err" role="alert">{t("loadErr98")} <button type="button" onClick={() => setReload98(reload98 + 1)}>{t("retry97")}</button></p>}
      {shown.length
        ? <div className="grid74">{shown.map((c) => (
            <CampaignCard key={c.id} c={c} saved={savedIds.includes(c.id)} applied={appliedSet.has(c.id)} onSave={() => toggleSave(c.id)} />
          ))}</div>
        : <><Empty74 icon="search" title={savedOnly107 && !savedCount107 ? t("savedEmpty74") : t("noRows74")} sub={savedOnly107 && !savedCount107 ? t("savedEmptySub74") : t("noRowsSub84")} />
            <p className="empty98-act"><button type="button" className="btn btn-purple btn74" onClick={clearFilters}>{t("clear84")}</button></p></>}
    </DashShell>
  );
}
