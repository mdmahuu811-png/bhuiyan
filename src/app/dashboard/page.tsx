"use client";
// Iteration 83 Overview FUNCTIONAL pass (owner: one page at a time,
// everything must work like Ajgubi, not just look). Real account:
// checklist from real profile doc (nested users.profile merged),
// stats from real applications/orders (earningsFromOrders, dollar),
// recent applications + payout history from Firestore, collapse
// toggle persisted, view-all header links, loading skeleton while
// data loads. Demo preview: labelled sample rows/values only.
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  fetchMyCreator, fetchMyOrders, fetchMyApplications, fetchMyPayouts,
  earningsFromOrders, type AppDoc, type OrderDoc, type PayoutDoc,
} from "@/lib/store";
import { useLang } from "@/lib/i18n";
import { DashShell, badgeCls } from "@/components/dash";
import { useAuth } from "@/lib/auth";
import { demoApplications } from "@/lib/data";
import { LineIcon } from "@/components/line-icon";
import { Empty74, Stat74 } from "@/components/ajgubi74";
import { Skeleton76 } from "@/components/inner76";

const money83 = (n: number) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function DashboardPage() {
  const { user, demo } = useAuth();
  const name = user?.name?.split(" ")[0];
  const { t } = useLang();
  const isDemo = demo && !user;
  const [prof, setProf] = useState<Record<string, unknown> | null>(null);
  const [apps, setApps] = useState<AppDoc[]>([]);
  const [orders, setOrders] = useState<OrderDoc[]>([]);
  const [payouts, setPayouts] = useState<PayoutDoc[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loadErr, setLoadErr] = useState(false);
  const [reload83, setReload83] = useState(0);
  const [stepsOpen, setStepsOpen] = useState(true);
  useEffect(() => {
    try { setStepsOpen(localStorage.getItem("bhuiyan-ov-steps") !== "0"); } catch {}
  }, []);
  useEffect(() => {
    if (!user) { setLoaded(true); return; }
    let live = true; setLoaded(false); setLoadErr(false);
    Promise.all([
      fetchMyCreator(user.uid), fetchMyApplications(user.uid),
      fetchMyOrders(user.uid), fetchMyPayouts(user.uid),
    ]).then(([p, a, o, pay]) => {
      if (!live) return;
      setProf(p); setApps(a); setOrders(o); setPayouts(pay); setLoaded(true);
    }).catch(() => { if (live) { setLoadErr(true); setLoaded(true); } });
    return () => { live = false; };
  }, [user, reload83]);
  const toggleSteps = () => {
    setStepsOpen((v) => {
      try { localStorage.setItem("bhuiyan-ov-steps", v ? "0" : "1"); } catch {}
      return !v;
    });
  };
  // Profile fields may live on creators/{uid} (flat) or users/{uid}.profile
  // (nested) — merge both so the checklist reflects what was really saved.
  const nested = (prof?.profile ?? {}) as Record<string, unknown>;
  const field = (k: string) => {
    const v = prof?.[k] ?? nested[k];
    return typeof v === "string" ? v.trim() : "";
  };
  const socials = { ...((nested.socials ?? {}) as Record<string, string>), ...((prof?.socials ?? {}) as Record<string, string>) };
  const hasSocial = ["facebook", "tiktok", "youtube", "instagram"].some(
    (k) => (socials[k] || field(k)).trim());
  const portfolio = Array.isArray(prof?.portfolio) ? prof.portfolio
    : Array.isArray(nested.portfolio) ? nested.portfolio : [];
  const verified = prof?.verified === true;
  const verifStatus = String(prof?.verificationStatus ?? nested.verificationStatus ?? "");
  const verifPending = verifStatus === "pending";
  const verifRejected = /reject|declin/i.test(verifStatus);
  const steps: [boolean, string, string, string, string][] = [
    [!!user || isDemo, "user", t("stepAccount79"), "/dashboard/profile?focus=basic", t("stepD1")],
    [!!field("name") && !!field("username") && !!(field("bio") || field("tagline")), "sparkles", t("stepProfile79"), "/dashboard/profile?focus=bio", t("stepD2")],
    [hasSocial, "users", t("stepSocial79"), "/dashboard/profile?focus=social", t("stepD3")],
    [portfolio.length > 0, "folder", t("stepPortfolio79"), "/dashboard/profile#portfolio", t("stepD4")],
    [verified, "shield", verified ? t("stepVerified79") : verifPending ? t("stepReview79") : verifRejected ? `${t("stepVerify79")} · ${t("rejected74")}` : t("stepVerify79"), "/dashboard/profile?focus=verify", t("stepD5")],
    [isDemo || apps.length > 0, "send", t("stepApply79"), "/dashboard/campaigns", t("stepD6")],
  ];
  const done = steps.filter(([d]) => d).length;
  const pct = Math.round((done / steps.length) * 100);
  const username = field("username");
  const earn = earningsFromOrders(orders);
  const activeWork = orders.filter((o) => !/approved|completed|paid|cancel|reject/i.test(o.status)).length;
  const viewsRaw = prof?.profileViews ?? prof?.views ?? nested.profileViews;
  const views = typeof viewsRaw === "number" ? viewsRaw : 0;
  const stats: [string, string, string, number, string][] = isDemo
    ? [["send", "3", t("statApps74"), 0, "/dashboard/applications"], ["eye", "1,240", t("statViews74"), 1, "/dashboard/profile"],
       ["briefcase", "1", t("statWork74"), 2, "/dashboard/orders"], ["check", "1", t("statDone74"), 3, "/dashboard/orders"],
       ["wallet", "$113.00", t("statEarn74"), 0, "/dashboard/earnings"], ["clock", "$88.00", t("statPend74"), 1, "/dashboard/earnings"]]
    : [["send", String(apps.length), t("statApps74"), 0, "/dashboard/applications"],
       ["eye", views.toLocaleString("en-US"), t("statViews74"), 1, "/dashboard/profile"],
       ["briefcase", String(activeWork), t("statWork74"), 2, "/dashboard/orders"],
       ["check", String(earn.completed), t("statDone74"), 3, "/dashboard/orders"],
       ["wallet", money83(earn.lifetime), t("statEarn74"), 0, "/dashboard/earnings"],
       ["clock", money83(earn.held), t("statPend74"), 1, "/dashboard/earnings"]];
  const statusLabel = (s: string) =>
    /shortlist|selected|accepted/i.test(s) ? t("accepted74")
    : /reject|declin/i.test(s) ? t("rejected74")
    : /paid/i.test(s) ? t("paid74")
    : /approved|completed/i.test(s) ? t("approved74")
    : /proof/i.test(s) ? t("proofPending74")
    : /review|pending|applied|requested/i.test(s) ? t("pending74") : s;
  const recentApps = isDemo
    ? demoApplications.map((a) => ({ id: a.id, title: a.campaign, status: a.status, meta: `${a.when} · ${money83(a.price)}` }))
    : apps.slice(0, 3).map((a) => ({ id: a.id, title: a.campaignTitle, status: a.status, meta: a.quote ? money83(a.quote) : "" }));
  const recentPayouts = isDemo
    ? [{ id: "demo-pay1", title: "bKash", status: "paid", meta: money83(25) },
       { id: "demo-pay2", title: "Bank account", status: "requested", meta: money83(50) }]
    : payouts.slice(0, 3).map((p) => ({ id: p.id, title: p.method || t("payoutTab74"), status: p.status, meta: money83(p.amount) }));
  return (
    <DashShell title={`${t("welcome79")}${name ? `, ${name}` : ""}`} sub={isDemo ? t("demoPreview79") : t("welcomeSub74")}
      actions={<>
        {username || isDemo
          ? <Link href={username ? "/" + username : "/dashboard/profile"} className="btn btn-ghost btn74"><LineIcon name="eye" size={18} />{t("viewPublic74")}</Link>
          : <button type="button" className="btn btn-ghost btn74" disabled title={t("ovOpp2S83")} aria-disabled="true"><LineIcon name="eye" size={18} />{t("viewPublic74")}</button>}
        <Link href="/dashboard/campaigns" className="btn btn-purple btn74"><LineIcon name="search" size={18} />{t("browseCampaigns")}</Link>
      </>}>
      <section className="ov82-banner">
        <span className="ov82-banner-ico"><LineIcon name="megaphone" size={24} /></span>
        <span style={{ flex: 1 }}><b>{t("ovBanner82")}</b><p>{t("ovBannerSub82")}</p></span>
        <Link href="/dashboard/campaigns" className="btn btn-purple ov82-banner-btn">{t("browseCampaigns")}</Link>
      </section>
      {loadErr && (
        <div className="ov83-error" role="alert">
          <span style={{ flex: 1 }}><b>{t("loadErr83")}</b><p>{t("loadErrSub83")}</p></span>
          <button type="button" className="btn btn-ghost btn74" onClick={() => setReload83((n) => n + 1)}>{t("retry83")}</button>
        </div>
      )}
      {!loaded ? (
        <div aria-busy="true" aria-label={t("loading79")}><Skeleton76 rows={3} /></div>
      ) : (<>
      <section className="card74 ov83-steps">
        <div className="ov83-cardhead">
          <span>
            <h3>{t("completeSteps74")} · {pct}%</h3>
            <p className="sub74">{t("stepsCount83").replace("{done}", String(done)).replace("{total}", String(steps.length))} — {t("stepsSub74")}</p>
          </span>
          <button type="button" className="ov83-collapse" aria-expanded={stepsOpen}
            aria-label={stepsOpen ? t("collapse83") : t("expand83")} title={stepsOpen ? t("collapse83") : t("expand83")}
            onClick={toggleSteps}>
            <LineIcon name="chevron" size={18} />
          </button>
        </div>
        <div className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={t("completeSteps74")}><i style={{ width: pct + "%" }} /></div>
        {stepsOpen && (
          <div className="steps74">
            {steps.map(([ok, icon, label, href, desc]) => (
              <Link key={label} href={href} className={`step74${ok ? " done" : ""}`} aria-label={`${label} — ${desc}`}>
                <span className="step74-ico"><LineIcon name={ok ? "check" : icon} size={20} /></span>
                <span style={{ flex: 1 }}><span className="step74-label">{label}</span><small className="step74-desc">{desc}</small></span>
                <span className="chev74"><LineIcon name="chevron" size={18} /></span>
              </Link>
            ))}
            {steps.find(([ok]) => !ok) && (
              <Link href={steps.find(([ok]) => !ok)![3]} className="ov83-nextstep">
                {steps.find(([ok]) => !ok)![2]} <LineIcon name="chevron" size={18} />
              </Link>
            )}
          </div>
        )}
      </section>
      <div className="stats74">
        {stats.map(([icon, value, label, i, href]) => (
          <Link key={label} href={href} className="ov83-statlink" aria-label={`${label}: ${value}`}>
            <Stat74 i={i} icon={icon} value={value} label={label} />
          </Link>
        ))}
      </div>
      <div className="ov83-fullstack">
        <section className="card74" style={{ marginBottom: 0 }}>
          <div className="ov83-cardhead">
            <h3><LineIcon name="send" size={20} />{t("recentApps74")}</h3>
            <Link href="/dashboard/applications" className="ov83-viewall">{t("viewAll83")} →</Link>
          </div>
          {recentApps.length ? recentApps.map((a) => (
            <Link href="/dashboard/applications" className="row74 ov82-row ov83-rowlink" key={a.id}>
              <span className="ov82-row-tile"><LineIcon name="briefcase" size={20} /></span>
              <span style={{ flex: 1, minWidth: 160 }}><span className="ov83-rowtitle">{a.title}</span>
                {a.meta && <small className="ov83-rowmeta">{a.meta}</small>}</span>
              <span className={badgeCls(a.status)}>{statusLabel(a.status)}</span>
            </Link>
          )) : <Empty74 icon="send" title={t("noApps74")} sub={t("noAppsSub74")} cta={t("browseCampaigns")} href="/dashboard/campaigns" />}
        </section>
        <section className="card74" style={{ marginBottom: 0 }}>
          <div className="ov83-cardhead">
            <h3><LineIcon name="wallet" size={20} />{t("payoutHistory74")}</h3>
            <Link href="/dashboard/earnings" className="ov83-viewall">{t("viewAll83")} →</Link>
          </div>
          {recentPayouts.length ? recentPayouts.map((p) => (
            <Link href="/dashboard/earnings" className="row74 ov82-row ov83-rowlink" key={p.id}>
              <span className="ov82-row-tile"><LineIcon name="wallet" size={20} /></span>
              <span style={{ flex: 1, minWidth: 160 }}><span className="ov83-rowtitle">{p.title}</span>
                {p.meta && <small className="ov83-rowmeta">{p.meta}</small>}</span>
              <span className={badgeCls(p.status)}>{statusLabel(p.status)}</span>
            </Link>
          )) : <Empty74 icon="wallet" title={t("noPayouts74")} sub={t("noPayoutsSub74")} cta={t("earningsPayouts74")} href="/dashboard/earnings" />}
        </section>
      </div>
      <div className="ov82-opps">
        <Link href="/dashboard/campaigns" className="ov82-opp lav">
          <span className="ov82-opp-ico"><LineIcon name="search" size={24} /></span>
          <b>{t("ovOpp1T82")}</b><p>{t("ovOpp1S82")}</p><span className="ov82-opp-cta">{t("browseCampaigns")} →</span>
        </Link>
        <Link href="/dashboard/profile" className="ov82-opp mint">
          <span className="ov82-opp-ico"><LineIcon name="user" size={24} /></span>
          <b>{t("ovOpp2T83")}</b><p>{t("ovOpp2S83")}</p><span className="ov82-opp-cta">{t("ovOpp2C83")} →</span>
        </Link>
      </div>
      </>)}
    </DashShell>
  );
}
