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

type Tab = "browse" | "saved" | "applications";
export default function P() {
  const { user } = useAuth(); const { t } = useLang();
  const [tab, setTab] = useState<Tab>("browse");
  const [q, setQ] = useState(""); const [cat, setCat] = useState("");
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [real, setReal] = useState<AppDoc[] | null>(null);
  const [appTab, setAppTab] = useState("all");
  const [demoOff, setDemoOff] = useState<string[]>([]);
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("tab");
    if (p === "saved" || p === "applications") setTab(p);
    try { setSavedIds(JSON.parse(localStorage.getItem("bhuiyan-saved-campaigns") || "[]")); } catch {}
  }, []);
  useEffect(() => { if (user) fetchMyApplications(user.uid).then(setReal); }, [user]);
  function toggleSave(id: string) {
    const next = savedIds.includes(id) ? savedIds.filter((x) => x !== id) : [...savedIds, id];
    setSavedIds(next); localStorage.setItem("bhuiyan-saved-campaigns", JSON.stringify(next));
  }
  const shown = campaigns.filter((c) =>
    (!cat || c.category === cat) &&
    (!q || (c.title + " " + c.brand + " " + c.category).toLowerCase().includes(q.toLowerCase())));
  const savedList = campaigns.filter((c) => savedIds.includes(c.id));
  const live = !!real && real.length > 0;
  const apps = live
    ? real!.map((a) => ({ id: a.id, title: a.campaignTitle, status: a.status, meta: `your price ৳${a.quote.toLocaleString("en-IN")}` }))
    : demoApplications.map((a) => ({ id: a.id, title: a.campaign, status: demoOff.includes(a.id) ? "withdrawn" : a.status, meta: `${a.when} · your price ৳${a.price.toLocaleString("en-IN")} (demo)` }));
  const bucket = (s: string) => /shortlist|accept|approved|selected/i.test(s) ? "accepted" : /reject|declin|withdraw/i.test(s) ? "rejected" : "pending";
  const appShown = apps.filter((a) => appTab === "all" || bucket(a.status) === appTab);
  const card = (c: (typeof campaigns)[number]) => (
    <div key={c.id}>
      <CampaignCard c={c} />
      <button type="button" className="btn btn-ghost btn74" style={{ marginTop: 10 }} aria-pressed={savedIds.includes(c.id)} onClick={() => toggleSave(c.id)}>
        <LineIcon name="heart" size={17} filled={savedIds.includes(c.id)} />{savedIds.includes(c.id) ? t("savedCamp74") : t("saveCamp74")}
      </button>
    </div>
  );
  return (
    <DashShell title={t("campaigns")} sub={t("campaignsSub74")}>
      <div className="tabs74">
        <SegTabs74 label={t("campaigns")} value={tab} onChange={(id) => setTab(id as Tab)} tabs={[
          { id: "browse", label: t("browse74"), icon: "search" },
          { id: "saved", label: t("saved74"), icon: "heart", count: savedList.length },
          { id: "applications", label: t("myApplications"), icon: "send", count: apps.length },
        ]} />
      </div>
      {tab === "browse" && <>
        <section className="card74">
          <div className="filter74">
            <Search74 value={q} onChange={setQ} placeholder={t("searchCamp74")} label={t("searchCamp74")} />
            <select className="sel74" value={cat} onChange={(e) => setCat(e.target.value)} aria-label={t("categories")}>
              <option value="">{t("all74")} · {t("categories")}</option>
              {categories.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
            </select>
          </div>
        </section>
        {shown.length
          ? <div className="grid74">{shown.map(card)}</div>
          : <Empty74 icon="search" title={t("noRows74")} sub={t("searchCamp74")} />}
      </>}
      {tab === "saved" && (savedList.length
        ? <div className="grid74">{savedList.map(card)}</div>
        : <Empty74 icon="heart" title={t("savedEmpty74")} sub={t("savedEmptySub74")} cta={t("browseCampaigns")} href="/dashboard/campaigns" />)}
      {tab === "applications" && <>
        <div className="stats74">
          <Stat74 i={0} icon="upload" value={String(apps.length)} label={t("total74")} />
          <Stat74 i={1} icon="clock" value={String(apps.filter((a) => bucket(a.status) === "pending").length)} label={t("pending74")} />
          <Stat74 i={2} icon="check" value={String(apps.filter((a) => bucket(a.status) === "accepted").length)} label={t("accepted74")} />
        </div>
        <div className="tabs74">
          <SegTabs74 label={t("myApplications")} value={appTab} onChange={setAppTab} tabs={[
            { id: "all", label: t("all74"), icon: "upload" },
            { id: "pending", label: t("pending74"), icon: "clock" },
            { id: "accepted", label: t("accepted74"), icon: "check" },
            { id: "rejected", label: t("rejected74"), icon: "x" },
          ]} />
        </div>
        {appShown.length ? (
          <section className="card74">
            {appShown.map((a) => (
              <div className="row74" key={a.id}>
                <span style={{ flex: 1, minWidth: 200 }}><b>{a.title}</b><br /><small style={{ color: "var(--gray)" }}>{a.meta}</small></span>
                <span className={badgeCls(a.status)}>{a.status}</span>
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
