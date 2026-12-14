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
  const steps: [boolean, string, string, string, string][] = [
    [true, "user", t("stepAccount79"), "/dashboard/profile", t("stepD1")],
    [has("name") && has("username") && (has("bio") || has("tagline")), "sparkles", t("stepProfile79"), "/dashboard/profile", t("stepD2")],
    [hasSocial, "users", t("stepSocial79"), "/dashboard/profile", t("stepD3")],
    [hasPortfolio, "folder", t("stepPortfolio79"), "/dashboard/profile", t("stepD4")],
    [verified || verifPending, "shield", verified ? t("stepVerified79") : verifPending ? t("stepReview79") : t("stepVerify79"), "/dashboard/profile", t("stepD5")],
    [(counts?.apps ?? 0) > 0, "send", t("stepApply79"), "/dashboard/campaigns", t("stepD6")],
  ];
  const done = steps.filter(([d]) => d).length;
  const pct = Math.round((done / steps.length) * 100);
  const username = typeof prof?.username === "string" ? prof.username : "";
  return (
    <DashShell title={`${t("welcome79")}${name ? `, ${name}` : ""}`} sub={demo && !user ? t("demoPreview79") : t("welcomeSub74")}
      actions={<>
        <Link href={username ? "/" + username : "/dashboard/profile"} className="btn btn-ghost btn74"><LineIcon name="eye" size={18} />{t("viewPublic74")}</Link>
        <Link href="/dashboard/campaigns" className="btn btn-purple btn74"><LineIcon name="search" size={18} />{t("browseCampaigns")}</Link>
      </>}>
      <section className="ov82-banner">
        <span className="ov82-banner-ico"><LineIcon name="megaphone" size={24} /></span>
        <span style={{ flex: 1 }}><b>{t("ovBanner82")}</b><p>{t("ovBannerSub82")}</p></span>
        <Link href="/dashboard/campaigns" className="btn btn-purple ov82-banner-btn">{t("browseCampaigns")}</Link>
      </section>
      <section className="card74">
        <h3>{t("completeSteps74")} · {pct}%</h3>
        <p className="sub74">{t("stepsSub74")}</p>
        <div className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={t("completeSteps74")}><i style={{ width: pct + "%" }} /></div>
        <div className="steps74">
          {steps.map(([ok, icon, label, href, desc]) => (
            <Link key={label} href={href} className={`step74${ok ? " done" : ""}`}>
              <span className="step74-ico"><LineIcon name={ok ? "check" : icon} size={20} /></span>
              <span style={{ flex: 1 }}><span className="step74-label">{label}</span><small className="step74-desc">{desc}</small></span>
              <span className="chev74"><LineIcon name="chevron" size={18} /></span>
            </Link>
          ))}
        </div>
      </section>
      <div className="stats74">
        <Stat74 i={0} icon="send" value={String(counts?.apps ?? (demo && !user ? 3 : 0))} label={t("statApps74")} />
        <Stat74 i={1} icon="eye" value="—" label={t("statViews74")} />
        <Stat74 i={2} icon="briefcase" value={String(counts?.work ?? (demo && !user ? 1 : 0))} label={t("statWork74")} />
        <Stat74 i={3} icon="check" value={demo && !user ? "1" : "0"} label={t("statDone74")} />
        <Stat74 i={0} icon="wallet" value={demo && !user ? "$112" : "$0"} label={t("statEarn74")} />
        <Stat74 i={1} icon="clock" value={demo && !user ? "$50" : "$0"} label={t("statPend74")} />
      </div>
      <div className="grid74">
        <section className="card74" style={{ marginBottom: 0 }}>
          <h3><LineIcon name="send" size={20} />{t("recentApps74")}</h3>
          {(demo && !user ? demoApplications : []).map((a) => (
            <div className="row74 ov82-row" key={a.id}><span className="ov82-row-tile"><LineIcon name="briefcase" size={20} /></span><span style={{ flex: 1, minWidth: 180 }}>{a.campaign}</span><span className={badgeCls(a.status)}>{a.status}</span></div>
          ))}
          {!(demo && !user) && <Empty74 icon="send" title={t("noApps74")} sub={t("noAppsSub74")} cta={t("browseCampaigns")} href="/dashboard/campaigns" />}
          <p style={{ margin: "16px 0 0" }}><Link href="/dashboard/applications" style={{ color: "var(--purple)", fontWeight: 700 }}>{t("myApplications")} →</Link></p>
        </section>
        <section className="card74" style={{ marginBottom: 0 }}>
          <h3><LineIcon name="wallet" size={20} />{t("payoutHistory74")}</h3>
          <Empty74 icon="wallet" title={t("noPayouts74")} sub={t("noPayoutsSub74")} cta={t("earningsPayouts74")} href="/dashboard/earnings" />
        </section>
      </div>
      <div className="ov82-opps">
        <Link href="/dashboard/campaigns" className="ov82-opp lav">
          <span className="ov82-opp-ico"><LineIcon name="search" size={24} /></span>
          <b>{t("ovOpp1T82")}</b><p>{t("ovOpp1S82")}</p><span className="ov82-opp-cta">{t("browseCampaigns")} →</span>
        </Link>
        <Link href="/dashboard/earnings" className="ov82-opp mint">
          <span className="ov82-opp-ico"><LineIcon name={ "wallet"} size={24} /></span>
          <b>{t("ovOpp2T82")}</b><p>{t("ovOpp2S82")}</p><span className="ov82-opp-cta">{t("earnings77")} →</span>
        </Link>
      </div>
    </DashShell>
  );
}
