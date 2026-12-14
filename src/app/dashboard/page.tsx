"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchMyCreator, fetchMyOrders, fetchMyApplications } from "@/lib/store";
import { useLang } from "@/lib/i18n";
import { DashShell } from "@/components/dash";
import { useAuth } from "@/lib/auth";
import { demoOrders, demoApplications, demoNotifications } from "@/lib/data";
import { badgeCls } from "@/components/dash";

export default function DashboardPage() {
  const { user, role, demo } = useAuth();
  const name = user?.name?.split(" ")[0];
  const { t } = useLang();
  const [prof, setProf] = useState<Record<string, unknown> | null>(null);
  const [realCounts, setRealCounts] = useState<{ orders: number; apps: number } | null>(null);
  useEffect(() => {
    if (!user) return;
    fetchMyCreator(user.uid).then(setProf);
    Promise.all([fetchMyOrders(user.uid), fetchMyApplications(user.uid)])
      .then(([o, a]) => setRealCounts({ orders: o.length, apps: a.length }));
  }, [user]);
  const has = (k: string) => !!(prof && typeof prof[k] === "string" && (prof[k] as string).trim());
  const socials = (prof?.socials ?? {}) as Record<string, string>;
  const hasSocial = Object.values(socials).some((v) => v && v.trim()) ||
    (Array.isArray(prof?.platforms) && (prof!.platforms as string[]).length > 0 && has("username"));
  const hasPackages = Array.isArray(prof?.packages) && (prof!.packages as unknown[]).length > 0;
  const verified = prof?.verified === true;
  const verifPending = prof?.verificationStatus === "pending";
  const profileDone = has("name") && has("username") && (has("bio") || has("tagline"));
  const checks: [boolean, string, string][] = role === "brand"
    ? [[true, "Create your brand account", "/dashboard/profile"],
       [profileDone, "Complete business profile (name, username, bio)", "/dashboard/profile"],
       [(realCounts?.orders ?? 0) > 0, "Create your first campaign / order", "/dashboard/create-campaign"],
       [false, "Save creators you like", "/creators"],
       [(realCounts?.orders ?? 0) > 0, "Deposit advance to go live (demo checkout)", "/checkout"]]
    : [[true, "Create your creator account", "/dashboard/profile"],
       [profileDone && hasSocial, "Complete profile & platform links", "/dashboard/profile"],
       [hasPackages, "Add your first package", "/dashboard/packages"],
       [verified || verifPending, verified ? "Verified ✔ badge live" : verifPending ? "Verification submitted — under review" : "Submit for verification", "/dashboard/profile"],
       [(realCounts?.apps ?? 0) > 0, "Apply to a live campaign", "/campaigns"]];
  const doneCount = checks.filter(([d]) => d).length;
  const pct = Math.round((doneCount / checks.length) * 100);
  return (
    <DashShell title={`Welcome${name ? `, ${name}` : ""} 👋`} sub={demo && !user ? "Demo preview with sample data." : role === "brand" ? "Hire creators, run campaigns, approve proof." : "Apply to campaigns, deliver proof, withdraw earnings."}>
      {(() => { const nx = checks.find(([d]) => !d); return nx ? (
        <section className="next49" aria-label={t("nextStep49")}>
          <div style={{ flex: 1, minWidth: 220 }}><h3>👉 {t("nextStep49")}</h3><p>{nx[1]} · {pct}%</p></div>
          <Link href={nx[2]} className="btn btn-purple">{t("nextStep49")} →</Link>
        </section>) : null; })()}
      <div className="quick49">
        {(role === "brand"
          ? [["/dashboard/create-campaign", "📣 Create campaign"], ["/creators", "🔍 Find creators"], ["/dashboard/orders", "🧾 Orders"]]
          : [["/campaigns", "📣 Live campaigns"], ["/dashboard/packages", "🎁 My packages"], ["/dashboard/earnings", "💰 Earnings"]]
        ).map(([href, label]) => <Link key={href} href={href} className="btn btn-ghost">{label}</Link>)}
      </div>
      <nav className="work53" aria-label={t("work53")}>
        <Link href={role === "brand" ? "/dashboard/orders" : "/dashboard/applications"}><b>{t("needs53")}</b><span>{checks.filter(([d]) => !d).length}</span></Link>
        <Link href="/dashboard/orders"><b>{t("active53")}</b><span>{realCounts?.orders ?? 3}</span></Link>
        <Link href="/dashboard/orders"><b>{t("done53")}</b><span>{doneCount}</span></Link>
      </nav>
      <nav className="you55" aria-label={t("you55")}>
        <h3>{t("you55")}</h3>
        <Link href="/dashboard/profile">👤 {t("profile")}</Link>
        <Link href="/dashboard/settings">🌐 English · বাংলা · हिन्दी · नेपाली</Link>
        <Link href="/dashboard/notifications">🔔 Notifications</Link>
        <Link href="/creators">🤍 {t("saved55")}</Link>
        <Link href="/help">❓ {t("help")}</Link>
      </nav>
      <details className="fold49 work53-fold"><summary>{t("moreDetails49")}</summary>
      <div className="kpis">
        {(role === "brand"
          ? [["2", "Active campaigns (demo)"], ["37", "Applications received"], ["৳60,000", "Budget held under the order terms"], ["12", "Creators hired"]]
          : [["৳13,500", "Total earned (demo)"], ["3", "Active orders"], ["2", "Shortlisted applications"], ["4.9", "Your rating"]]
        ).map(([b, s]) => <div className="kpi" key={s}><b>{b}</b><span>{s}</span></div>)}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 22 }}>
        <section className="panel"><h3>🚀 {t("getStartedCheck")} · {pct}%</h3>
          <div className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Onboarding progress"><i style={{ width: pct + "%" }} /></div>
          <p style={{ color: "var(--gray)", fontSize: 13 }}>{user ? "Progress from your real profile data." : "Demo preview — log in to track your real progress."}</p>
          {checks.map(([done, label, href]) => (
            <Link key={label} href={href} className="check"><span className={`dot ${done ? "done" : ""}`}>{done ? "✓" : ""}</span>{label}</Link>
          ))}
        </section>
        <section className="panel"><h3>🔔 Latest updates</h3>
          {demoNotifications.slice(0, 3).map((n) => <div className="check" key={n.text}><span>{n.icon}</span><span style={{ flex: 1 }}>{n.text}</span><small style={{ color: "var(--gray)" }}>{n.when}</small></div>)}
          <Link href="/dashboard/notifications" style={{ color: "var(--purple)", fontWeight: 800 }}>All notifications →</Link>
        </section>
        <section className="panel"><h3>{role === "brand" ? "🧾 Recent orders" : "📨 My applications"}</h3>
          {(role === "brand" ? demoOrders.map((o) => [o.title, o.status]) : demoApplications.map((a) => [a.campaign, a.status])).map(([title, status]) => (
            <div className="row" key={title}><span>{title}</span><span className={badgeCls(status)}>{status}</span></div>
          ))}
          <Link href={role === "brand" ? "/dashboard/orders" : "/dashboard/applications"} style={{ color: "var(--purple)", fontWeight: 800 }}>View all →</Link>
        </section>
        <section className="panel"><h3>📈 Analytics</h3>
          <p style={{ color: "var(--gray)", lineHeight: 1.65 }}>Views, earnings and conversion — see what is working this month.</p>
          <Link href="/dashboard/analytics" className="btn btn-purple">Open analytics</Link>
        </section>
      </div>
      </details>
    </DashShell>
  );
}
