"use client";
// Iteration 74 Campaigns — one sidebar item, three tabs inside:
// Browse / Saved / My Applications (Ajgubi list pattern).
import Link from "next/link";
import { useEffect, useState } from "react";
import { DashShell, badgeCls } from "@/components/dash";
import { CampaignCard } from "@/components/ui";
import { campaigns, categories, demoApplications } from "@/lib/data";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { fetchMyApplications, updateApplicationStatus, type AppDoc } from "@/lib/store";
import { WithdrawButton } from "@/components/control";
import { LineIcon } from "@/components/line-icon";
import { SegTabs74, Empty74, Stat74, Search74 } from "@/components/ajgubi74";
import { Drop76 } from "@/components/inner76";

type Tab = "browse" | "saved" | "applications";
export default function P() {
  const { user, demo } = useAuth(); const { t } = useLang();
  const [tab, setTab] = useState<Tab>("browse");
  const [q, setQ] = useState(""); const [cat, setCat] = useState(""); const [plat, setPlat] = useState(""); const [sort, setSort] = useState("new"); const [appliedIds, setAppliedIds] = useState<string[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [real, setReal] = useState<AppDoc[] | null>(null);
  const [appTab, setAppTab] = useState("all");
  const [demoOff, setDemoOff] = useState<string[]>([]);
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("tab");
    if (p === "saved" || p === "applications") setTab(p);
    try { setSavedIds(JSON.parse(localStorage.getItem("bhuiyan-saved-campaigns") || "[]")); setAppliedIds(JSON.parse(localStorage.getItem("bhuiyan-applied") || "[]")); } catch {}
  }, []);
  useEffect(() => { if (user) fetchMyApplications(user.uid).then(setReal); }, [user]);
  function toggleSave(id: string) {
    const next = savedIds.includes(id) ? savedIds.filter((x) => x !== id) : [...savedIds, id];
    setSavedIds(next); localStorage.setItem("bhuiyan-saved-campaigns", JSON.stringify(next));
  }
  const days = (c: (typeof campaigns)[number]) => parseInt(c.deadline) || 999;
  const shown = campaigns.filter((c) =>
    (!cat || c.category === cat) && (!plat || (c.platform ?? "").includes(plat)) &&
    (!q || (c.title + " " + c.brand + " " + c.category + " " + (c.platform ?? "")).toLowerCase().includes(q.trim().toLowerCase())))
    .sort((a, b) => sort === "rate" ? (b.ratePerMillion ?? 0) - (a.ratePerMillion ?? 0)
      : sort === "deadline" ? days(a) - days(b)
      : sort === "slots" ? (b.creatorsNeeded - b.applied) - (a.creatorsNeeded - a.applied) : 0);
  const appliedSet = new Set([...appliedIds, ...(real ?? []).filter((a) => !/withdraw|reject|declin/i.test(a.status)).map((a) => a.campaignId)]);
  const clearFilters = () => { setQ(""); setCat(""); setPlat(""); setSort("new"); };
  const savedList = campaigns.filter((c) => savedIds.includes(c.id));
  const live = !!user; // real account: empty stays empty, demo rows only in demo preview
  const apps = live
    ? (real ?? []).map((a) => ({ id: a.id, title: a.campaignTitle, status: a.status, budget: a.quote, meta: "YouTube • Video" }))
    : demoApplications.map((a) => ({ id: a.id, title: a.campaign, status: demoOff.includes(a.id) ? "withdrawn" : a.status, budget: a.price, meta: `YouTube • Video · ${a.when} (demo)` }));
  const bucket = (s: string) => /paid|complete/i.test(s) ? "paid" : /shortlist|accept|approved|selected|active/i.test(s) ? "active" : /reject|declin|withdraw/i.test(s) ? "rejected" : "pending";
  const appShown = apps.filter((a) => appTab === "all" || bucket(a.status) === appTab);
  const card = (c: (typeof campaigns)[number]) => (
    <CampaignCard key={c.id} c={c} saved={savedIds.includes(c.id)} applied={appliedSet.has(c.id)} onSave={() => toggleSave(c.id)} />
  );
  return (
    <DashShell title={t("browseCampaigns")} sub={t("campaignsSub74")}>
      <div className="tabs74">
        <SegTabs74 label={t("campaigns")} value={tab} onChange={(id) => setTab(id as Tab)} tabs={[
          { id: "browse", label: t("browse74"), icon: "search" },
          { id: "saved", label: t("saved74"), icon: "heart", count: savedList.length },
          { id: "applications", label: t("myApplications"), icon: "send", count: apps.length },
        ]} />
      </div>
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
        <p className="browse84-count" aria-live="polite">{shown.length} {t("results")}{(q || cat || plat) && <> · <button type="button" onClick={clearFilters}>{t("clear84")}</button></>}</p>
        {shown.length
          ? <div className="grid74">{shown.map(card)}</div>
          : <Empty74 icon="search" title={t("noRows74")} sub={t("noRowsSub84")} />}
      </>}
      {tab === "saved" && (savedList.length
        ? <div className="grid74">{savedList.map(card)}</div>
        : <Empty74 icon="heart" title={t("savedEmpty74")} sub={t("savedEmptySub74")} cta={t("browseCampaigns")} href="/dashboard/campaigns" />)}
      {tab === "applications" && <>
        <div className="stats74">
          <span className="stat76-green"><Stat74 i={0} icon="wallet" value={`$${apps.filter((a) => bucket(a.status) === "paid").reduce((n, a) => n + a.budget, 0).toLocaleString("en-US")}`} label={t("totalEarned74")} /></span>
          <span className="stat76-amber"><Stat74 i={1} icon="clock" value={`$${apps.filter((a) => bucket(a.status) === "pending").reduce((n, a) => n + a.budget, 0).toLocaleString("en-US")}`} label={t("pendingPayouts76")} /></span>
          <Stat74 i={2} icon="briefcase" value={String(apps.filter((a) => bucket(a.status) === "active").length)} label={t("activeJobs76")} />
        </div>
        <div className="tabs74">
          <SegTabs74 label={t("myApplications")} value={appTab} onChange={setAppTab} tabs={[
            { id: "all", label: t("all74"), icon: "upload" },
            { id: "active", label: t("active74"), icon: "upload" },
            { id: "pending", label: t("pending74"), icon: "clock" },
            { id: "paid", label: t("paid74"), icon: "check" },
            { id: "rejected", label: t("rejected74"), icon: "x" },
          ]} />
        </div>
        {appShown.length ? (
          <section className="card74">
            {appShown.map((a) => (
              <div className="app76-row" key={a.id}>
                <span className="app76-tile"><LineIcon name="briefcase" size={26} /></span>
                <span style={{ flex: 1, minWidth: 200 }}><b>{a.title}</b><br />
                  <small style={{ color: "var(--gray)" }}>{a.meta}</small><br />
                  <span className="app76-budget">{t("budget76")}: ${a.budget.toLocaleString("en-US")}</span></span>
                <span className={badgeCls(a.status)}>{bucket(a.status) === "pending" ? t("pendingReview76") : a.status}</span>
                <WithdrawButton status={a.status} onWithdraw={async () => {
                  if (live) { await updateApplicationStatus(a.id, "withdrawn"); setReal(real!.map((x) => x.id === a.id ? { ...x, status: "withdrawn" } : x)); }
                  else setDemoOff([...demoOff, a.id]);
                }} />
              </div>
            ))}
            <p style={{ margin: "16px 0 0" }}><Link href="/campaigns" style={{ color: "var(--purple)", fontWeight: 700 }}>{t("browseCampaigns")} →</Link></p>
          </section>
        ) : <Empty74 icon="briefcase" title={t("noApps74")} sub={t("noAppsSub74")} cta={t("browseCampaigns")} href="/dashboard/campaigns" />}
      </>}
    </DashShell>
  );
}
