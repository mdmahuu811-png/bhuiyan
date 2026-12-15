"use client";
// i102 dedupe saved/applied ids
// Iteration 85: Browse / Saved only — applications live on their own
// sidebar page (/dashboard/applications), no duplicate list here.
import Link from "next/link";
import { useEffect, useState } from "react";
import { DashShell } from "@/components/dash";
import { CampaignCard } from "@/components/ui";
import { campaigns, categories, demoApplications, slotsRemaining, campaignDeadlineDays } from "@/lib/data";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { fetchMyApplications98, normStatus98, type AppDoc } from "@/lib/store";
import { LineIcon } from "@/components/line-icon";
import { SegTabs74, Empty74, Search74 } from "@/components/ajgubi74";
import { Drop76 } from "@/components/inner76";

type Tab = "browse" | "saved";
export default function P() {
  const { user, demo } = useAuth(); const { t } = useLang();
  const [tab, setTab] = useState<Tab>("browse");
  const [q, setQ] = useState(""); const [cat, setCat] = useState(""); const [plat, setPlat] = useState(""); const [sort, setSort] = useState("new"); const [appliedIds, setAppliedIds] = useState<string[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]); const [open104, setOpen104] = useState(false); // i104 open-only toggle; spaces-only search is no search
  const [real, setReal] = useState<AppDoc[] | null>(null); const [loadErr98, setLoadErr98] = useState(false); const [reload98, setReload98] = useState(0);
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("tab");
    if (p === "saved") setTab(p);
    // i100 BUG: corrupt/non-array storage crashed .includes on render.
    const arr100 = (k: string) => { try { const v = JSON.parse(localStorage.getItem(k) || "[]"); return Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === "string" && x))] : []; } catch { return []; } };
    setSavedIds(arr100("bhuiyan-saved-campaigns"));
    const withdrawn100 = new Set(arr100("bhuiyan-withdrawn98"));
    setAppliedIds(arr100("bhuiyan-applied").filter((id) => !withdrawn100.has(id))); // i100: withdrawn demo no longer blocks Apply
  }, []);
  useEffect(() => { if (user) fetchMyApplications98(user.uid).then((r) => { setReal(r.items); setLoadErr98(!r.ok); }); }, [user, reload98]);
  function toggleSave(id: string) {
    const next = savedIds.includes(id) ? savedIds.filter((x) => x !== id) : [...savedIds, id];
    setSavedIds(next); try { localStorage.setItem("bhuiyan-saved-campaigns", JSON.stringify(next)); } catch {} // i101: quota/private mode never crashes Save
  }
  const days = (c: (typeof campaigns)[number]) => { const d = campaignDeadlineDays(c); return Number.isFinite(d) ? d : 9999; }; // i103 invalid deadline never scrambles sort
  const shown = campaigns.filter((c) =>
    (!cat || c.category === cat) && (!plat || (c.platform ?? "").includes(plat)) &&
    (!q.trim() || (c.title + " " + c.brand + " " + c.category + " " + (c.platform ?? "")).toLowerCase().includes(q.trim().toLowerCase())))
    .filter((c) => !open104 || (campaignDeadlineDays(c) >= 0 && slotsRemaining(c) > 0)) // i104 open-only hides closed/full
    .sort((a, b) => sort === "rate" ? (Number.isFinite(b.ratePerMillion) ? b.ratePerMillion! : 0) - (Number.isFinite(a.ratePerMillion) ? a.ratePerMillion! : 0) // i102 NaN rate never scrambles sort
      : sort === "deadline" ? days(a) - days(b)
      : sort === "slots" ? slotsRemaining(b) - slotsRemaining(a) : days(a) - days(b)); // i100 stable: soonest deadline first
  // i99 BUG: "not selected" matched no reject regex and still showed Applied.
  const appliedSet = new Set([...appliedIds, ...(real ?? []).filter((a) => !["withdrawn","withdraw","rejected","declined","not selected","expired","cancelled","canceled"].includes(normStatus98(a.status))).map((a) => a.campaignId)]);
  const clearFilters = () => { setQ(""); setCat(""); setPlat(""); setSort("new"); setOpen104(false); };
  const savedList = campaigns.filter((c) => savedIds.includes(c.id));
  const appCount = user ? (real === null ? "…" : real.length) : demoApplications.length; // i98 stale-vs-zero: loading is not 0
  const card = (c: (typeof campaigns)[number]) => (
    <CampaignCard key={c.id} c={c} saved={savedIds.includes(c.id)} applied={appliedSet.has(c.id)} onSave={() => toggleSave(c.id)} />
  );
  return (
    <DashShell title={t("browseCampaigns")} sub={t("campaignsSub74")}>
      <div className="tabs74">
        <SegTabs74 label={t("campaigns")} value={tab} onChange={(id) => setTab(id as Tab)} tabs={[
          { id: "browse", label: t("browse74"), icon: "search" },
          { id: "saved", label: t("saved74"), icon: "heart", count: savedList.length },
        ]} />
      </div>
      <p className="apps85-summary"><LineIcon name="send" size={18} /><span>{appCount} {t("myApplications")} — </span><Link href="/dashboard/applications">{t("viewApps85")} →</Link>
        {loadErr98 && <span className="load98-err" role="alert">{t("loadErr98")} <button type="button" onClick={() => setReload98(reload98 + 1)}>{t("retry97")}</button></span>}</p>
      {tab === "browse" && <>
        <div className="browse84-bar"><LineIcon name="sparkles" size={18} /><span>{t("browseBar84")}</span></div>
        <section className="card74 browse84-filter">
          <div className="filter74">
            <Search74 value={q} onChange={setQ} placeholder={t("searchCamp74")} label={t("searchCamp74")} />
            <Drop76 label={t("platform84")} value={plat} onChange={setPlat}
              options={[{ value: "", label: `${t("all74")} · ${t("platform84")}` }, ...["Facebook", "TikTok", "YouTube"].map((x) => ({ value: x, label: x }))]} />
            <Drop76 label={t("categories")} value={cat} onChange={setCat}
              options={[{ value: "", label: `${t("all74")} · ${t("categories")}` }, ...categories.map((c) => ({ value: c.name, label: c.name }))]} />
            <Drop76 label={t("sort84")} value={sort} onChange={setSort}
              options={[{ value: "new", label: t("sortNew84") }, { value: "rate", label: t("sortRate84") }, { value: "deadline", label: t("sortDeadline84") }, { value: "slots", label: t("sortSlots84") }]} />
          </div>
        </section>
        <p className="browse84-count" aria-live="polite">{shown.length} {t("results")}{(q.trim() || cat || plat || sort !== "new" || open104) && <> · <button type="button" onClick={clearFilters}>{t("clear84")}</button></>} · <button type="button" className="open104" aria-pressed={open104} onClick={() => setOpen104(!open104)}>{t("open104")}</button></p>
        {(q.trim() || cat || plat || sort !== "new" || open104) && <p className="chips99 chips105">{q.trim() && <button type="button" onClick={() => setQ("")}>“{q.trim()}” ✕</button>}{sort !== "new" && <button type="button" onClick={() => setSort("new")}>{t("sort102")} ✕</button>}{plat && <button type="button" onClick={() => setPlat("")}>{plat} ✕</button>}{cat && <button type="button" onClick={() => setCat("")}>{cat} ✕</button>}{open104 && <button type="button" onClick={() => setOpen104(false)}>{t("open104")} ✕</button>}</p>} // i105 open-only chip removable like other filters
        {shown.length
          ? <div className="grid74">{shown.map(card)}</div>
          : <><Empty74 icon="search" title={t("noRows74")} sub={t("noRowsSub84")} />
              <p className="empty98-act"><button type="button" className="btn btn-purple btn74" onClick={clearFilters}>{t("clear84")}</button></p></>}
      </>}
      {tab === "saved" && (savedList.length
        ? <><p className="browse84-count">{savedList.length} {t("saved74")} · <button type="button" onClick={() => { setSavedIds([]); try { localStorage.setItem("bhuiyan-saved-campaigns", "[]"); } catch {} }}>{t("clearSaved100")}</button></p><div className="grid74">{savedList.map(card)}</div></>
        : <><Empty74 icon="heart" title={t("savedEmpty74")} sub={t("savedEmptySub74")} />
            <p className="empty98-act"><button type="button" className="btn btn-purple btn74" onClick={() => setTab("browse")}>{t("browseCampaigns")}</button></p></>)}
    </DashShell>
  );
}
