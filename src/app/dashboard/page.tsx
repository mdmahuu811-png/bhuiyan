"use client";
// Iteration 74 Overview — Ajgubi pattern: Welcome + View Public Profile
// (outline, eye) + Browse Campaigns (violet), steps checklist with
// lavender circles + thin progress, pastel-tile stat cards, Recent
// Applications / Payout History cards with thin line icons.
import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchMyCreator, fetchMyOrders, fetchMyApplications } from "@/lib/store";
import { useLang } from "@/lib/i18n";
import { DashShell, badgeCls } from "@/components/dash";
import { useAuth } from "@/lib/auth";
import { demoApplications } from "@/lib/data";
import { LineIcon } from "@/components/line-icon";
import { Empty74, Stat74 } from "@/components/ajgubi74";

export default function DashboardPage() {
  const { user, demo } = useAuth();
  const name = user?.name?.split(" ")[0];
  const { t } = useLang();
  const [prof, setProf] = useState<Record<string, unknown> | null>(null);
  const [counts, setCounts] = useState<{ work: number; apps: number } | null>(null);
  useEffect(() => {
    if (!user) return;
    fetchMyCreator(user.uid).then(setProf);
    Promise.all([fetchMyOrders(user.uid), fetchMyApplications(user.uid)])
      .then(([o, a]) => setCounts({ work: o.length, apps: a.length }));
  }, [user]);
  const has = (k: string) => !!(prof && typeof prof[k] === "string" && (prof[k] as string).trim());
  const socials = (prof?.socials ?? {}) as Record<string, string>;
  const hasSocial = Object.values(socials).some((v) => v && v.trim());
  const hasPortfolio = Array.isArray(prof?.portfolio) && (prof!.portfolio as unknown[]).length > 0;
  const verified = prof?.verified === true;
  const verifPending = prof?.verificationStatus === "pending";
  const steps: [boolean, string, string, string][] = [
    [true, "user", "Create your promoter account", "/dashboard/profile"],
    [has("name") && has("username") && (has("bio") || has("tagline")), "sparkles", "Complete your profile", "/dashboard/profile"],
    [hasSocial, "users", "Add your social accounts", "/dashboard/profile"],
    [hasPortfolio, "folder", "Add a portfolio work sample", "/dashboard/profile#portfolio"],
    [verified || verifPending, "shield", verified ? "Verified badge live" : verifPending ? "Verification under review" : "Submit for verification", "/dashboard/profile"],
    [(counts?.apps ?? 0) > 0, "send", "Apply to a live campaign", "/dashboard/campaigns"],
  ];
  const done = steps.filter(([d]) => d).length;
  const pct = Math.round((done / steps.length) * 100);
  const username = typeof prof?.username === "string" ? prof.username : "";
  return (
    <DashShell title={`Welcome${name ? `, ${name}` : ""}`} sub={demo && !user ? "Demo preview with sample data." : t("welcomeSub74")}>
      <div className="head74" style={{ marginTop: -12 }}>
        <span className="head74-actions">
          <Link href={username ? "/" + username : "/dashboard/profile"} className="btn btn-ghost btn74"><LineIcon name="eye" size={18} />{t("viewPublic74")}</Link>
          <Link href="/dashboard/campaigns" className="btn btn-purple btn74"><LineIcon name="search" size={18} />{t("browseCampaigns")}</Link>
        </span>
      </div>
      <section className="card74">
        <h3>{t("completeSteps74")} · {pct}%</h3>
        <p className="sub74">{t("stepsSub74")}</p>
        <div className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={t("completeSteps74")}><i style={{ width: pct + "%" }} /></div>
        <div className="steps74">
          {steps.map(([ok, icon, label, href]) => (
            <Link key={label} href={href} className={`step74${ok ? " done" : ""}`}>
              <span className="step74-ico"><LineIcon name={ok ? "check" : icon} size={20} /></span>
              <span style={{ flex: 1 }}>{label}</span>
              <span className="chev74"><LineIcon name="chevron" size={18} /></span>
            </Link>
          ))}
        </div>
      </section>
      <div className="stats74">
        <Stat74 i={0} icon="send" value={String(counts?.apps ?? 3)} label={t("statApps74")} />
        <Stat74 i={1} icon="eye" value="—" label={t("statViews74")} />
        <Stat74 i={2} icon="briefcase" value={String(counts?.work ?? 1)} label={t("statWork74")} />
        <Stat74 i={3} icon="check" value="1" label={t("statDone74")} />
        <Stat74 i={0} icon="wallet" value="৳13,500" label={t("statEarn74")} />
        <Stat74 i={1} icon="clock" value="৳6,000" label={t("statPend74")} />
      </div>
      <div className="grid74">
        <section className="card74" style={{ marginBottom: 0 }}>
          <h3><LineIcon name="send" size={20} />{t("recentApps74")}</h3>
          {demoApplications.map((a) => (
            <div className="row74" key={a.id}><span style={{ flex: 1, minWidth: 180 }}>{a.campaign}</span><span className={badgeCls(a.status)}>{a.status}</span></div>
          ))}
          <p style={{ margin: "16px 0 0" }}><Link href="/dashboard/campaigns?tab=applications" style={{ color: "var(--purple)", fontWeight: 700 }}>{t("myApplications")} →</Link></p>
        </section>
        <section className="card74" style={{ marginBottom: 0 }}>
          <h3><LineIcon name="wallet" size={20} />{t("payoutHistory74")}</h3>
          <Empty74 icon="wallet" title={t("noPayouts74")} sub={t("noPayoutsSub74")} cta={t("earningsPayouts74")} href="/dashboard/earnings" />
        </section>
      </div>
    </DashShell>
  );
}
