"use client";
// Iteration 77 My Applications — separate sidebar page (Ajgubi pattern):
// stats, Active/Pending/Paid/Rejected icon tabs, rows with $ budget.
import Link from "next/link";
import { useEffect, useState } from "react";
import { DashShell, badgeCls } from "@/components/dash";
import { demoApplications } from "@/lib/data";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { fetchMyApplications, updateApplicationStatus, type AppDoc } from "@/lib/store";
import { WithdrawButton } from "@/components/control";
import { LineIcon } from "@/components/line-icon";
import { SegTabs74, Empty74, Stat74 } from "@/components/ajgubi74";
export default function P() {
  const { user, demo } = useAuth(); const { t } = useLang();
  const [real, setReal] = useState<AppDoc[] | null>(null);
  const [tab, setTab] = useState("all"); const [off, setOff] = useState<string[]>([]);
  useEffect(() => { if (user) fetchMyApplications(user.uid).then(setReal); }, [user]);
  const live = !!user; // real account: empty stays empty, demo rows only in demo preview
  const apps = live
    ? (real ?? []).map((a) => ({ id: a.id, title: a.campaignTitle, status: a.status, budget: a.quote, meta: "YouTube • Video" }))
    : demoApplications.map((a) => ({ id: a.id, title: a.campaign, status: off.includes(a.id) ? "withdrawn" : a.status, budget: a.price, meta: `YouTube • Video · ${a.when} (demo)` }));
  const bucket = (s: string) => /paid|complete/i.test(s) ? "paid" : /shortlist|accept|approved|selected|active/i.test(s) ? "active" : /reject|declin|withdraw/i.test(s) ? "rejected" : "pending";
  const shown = apps.filter((a) => tab === "all" || bucket(a.status) === tab);
  const sum = (b: string) => apps.filter((a) => bucket(a.status) === b).reduce((n, a) => n + a.budget, 0);
  return (
    <DashShell title={t("myApplications")} sub={t("applicationsSub77")}>
      <div className="stats74">
        <span className="stat76-green"><Stat74 i={2} icon="wallet" value={`$${sum("paid").toLocaleString("en-US")}`} label={t("totalEarned74")} /></span>
        <span className="stat76-amber"><Stat74 i={1} icon="clock" value={`$${sum("pending").toLocaleString("en-US")}`} label={t("pendingPayouts76")} /></span>
        <Stat74 i={0} icon="briefcase" value={String(apps.filter((a) => bucket(a.status) === "active").length)} label={t("activeJobs76")} />
      </div>
      <div className="tabs74"><SegTabs74 label={t("myApplications")} value={tab} onChange={setTab} tabs={[
        { id: "all", label: t("all74"), icon: "upload", count: apps.length },
        { id: "active", label: t("active74"), icon: "upload", count: apps.filter((a) => bucket(a.status) === "active").length },
        { id: "pending", label: t("pending74"), icon: "clock", count: apps.filter((a) => bucket(a.status) === "pending").length },
        { id: "paid", label: t("paid74"), icon: "check", count: apps.filter((a) => bucket(a.status) === "paid").length },
        { id: "rejected", label: t("rejected74"), icon: "x", count: apps.filter((a) => bucket(a.status) === "rejected").length },
      ]} /></div>
      {shown.length ? <section className="card74">
        {shown.map((a) => (
          <div className="app76-row" key={a.id}>
            <span className="app76-tile"><LineIcon name="briefcase" size={26} /></span>
            <span style={{ flex: 1, minWidth: 200 }}><b>{a.title}</b><br />
              <small style={{ color: "var(--gray)" }}>{a.meta}</small><br />
              <span className="app76-budget">{t("budget76")}: ${a.budget.toLocaleString("en-US")}</span></span>
            <span className={badgeCls(a.status)}>{bucket(a.status) === "pending" ? t("pendingReview76") : a.status}</span>
            <WithdrawButton status={a.status} onWithdraw={async () => {
              if (live) { await updateApplicationStatus(a.id, "withdrawn"); setReal(real!.map((x) => x.id === a.id ? { ...x, status: "withdrawn" } : x)); }
              else setOff([...off, a.id]);
            }} />
          </div>))}
        <p style={{ margin: "16px 0 0" }}><Link href="/dashboard/campaigns" style={{ color: "var(--purple)", fontWeight: 700 }}>{t("browseCampaigns")} →</Link></p>
      </section> : <Empty74 icon="briefcase" title={t("noApps74")} sub={t("noAppsSub74")} cta={t("browseCampaigns")} href="/dashboard/campaigns" />}
    </DashShell>
  );
}
