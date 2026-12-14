"use client";
import Link from "next/link";
import { LineIcon } from "@/components/line-icon";
import { use, useEffect, useState } from "react";
import { creators, packagesFor, reviews, type Creator } from "@/lib/data";
import { fetchCreator, fetchReviewsForCreator, type ReviewDoc } from "@/lib/store";
import { AvailabilityCalendar, DemoBadge, LogoMockPreview, ProofPanel, ShareButtons, toast } from "@/components/widgets";
import { TrustPanel } from "@/components/money";
import { RightsMatrix, ReportBlock } from "@/components/proof";
import { HoldRequestPanel } from "@/components/growth";
import { MetricProvenancePanel, MaskedContactPanel } from "@/components/ops";
import { OfferPanel } from "@/components/deals";
import { PortfolioPanel } from "@/components/showcase";
import { useLang } from "@/lib/i18n";
import { isReservedUsername } from "@/lib/ops18";
import { fmtViews, pricePerMillion } from "@/lib/data";

export default function CreatorProfile({ params }: { params: Promise<{ username: string }> }) {
  const { username } = use(params); const { t } = useLang();
  const [c, setC] = useState<Creator | null>(() => creators.find((x) => x.username === username || x.id === username) ?? null);
  const [live, setLive] = useState(false); const [checked, setChecked] = useState(!!c);
  useEffect(() => { fetchCreator(username).then(({ item, live }) => { if (item) setC(item); setLive(live); }).finally(() => setChecked(true)); }, [username]);
  const [pkg, setPkg] = useState("standard");
  const [saved, setSaved] = useState(false);
  const [liveReviews, setLiveReviews] = useState<ReviewDoc[]>([]);
  useEffect(() => { fetchReviewsForCreator(username).then(setLiveReviews); try{const cur=JSON.parse(localStorage.getItem("bhuiyan-recent")||"[]") as string[];localStorage.setItem("bhuiyan-recent",JSON.stringify([username,...cur.filter(x=>x!==username)].slice(0,8)))}catch{} }, [username]);
  useEffect(() => { setSaved((JSON.parse(localStorage.getItem("bhuiyan-saved") || "[]") as string[]).includes(username)); }, [username]);
  if (isReservedUsername(username)) return <div className="wrap empty"><div className="big80"><LineIcon name="shield" size={44} /></div><h1>Reserved name</h1><p>This name belongs to the platform (admin/support/system routes) and is never a creator profile.</p><Link className="btn btn-purple" href="/creators">Browse creators</Link></div>;
  if (!c && !checked) return <div className="wrap" style={{ padding: 60 }}><div className="skel" style={{ minHeight: 280 }} /></div>;
  if (!c) return <div className="wrap empty"><div className="big80"><LineIcon name="search" size={44} /></div><h1>Creator not found</h1><p>This profile may have moved.</p><Link className="btn btn-purple" href="/creators">Browse creators</Link></div>;
  const livePkgs = live && c.packages?.length ? c.packages.map((p, i) => ({ id: "live" + i, name: p.name, price: p.price, days: p.days, desc: p.desc, rights: p.rights, revisions: p.revisions, features: ["Live link proof", "Views report", "Held payment"] })) : null;
  const pkgs = livePkgs ?? packagesFor(c); const sel = pkgs.find((p) => p.id === pkg) ?? pkgs[0];
  const initials = c.name.split(" ").map((w) => w[0]).slice(0, 2).join("");
  function toggleSave() {
    const cur = JSON.parse(localStorage.getItem("bhuiyan-saved") || "[]") as string[];
    const next = saved ? cur.filter((x) => x !== username) : [...cur, username];
    localStorage.setItem("bhuiyan-saved", JSON.stringify(next)); setSaved(!saved); toast(saved ? "Removed from saved" : "Saved creator");
  }
  return (
    <>
      <section className="profile-hero49" style={{ background: `linear-gradient(135deg,hsl(${c.hue},80%,32%),hsl(${(c.hue + 60) % 360},85%,48%))`, color: "#fff", padding: "56px 0 44px" }}>
        <div className="wrap" style={{ display: "flex", gap: 24, alignItems: "center", flexWrap: "wrap" }}>
          <div className="avatar" style={{ width: 104, height: 104, fontSize: 38, background: `hsl(${c.hue},70%,26%)` }}>{initials}</div>
          <div style={{ flex: 1, minWidth: 260 }}>
            <h1 style={{ margin: "0 0 8px", fontSize: 40 }}>{c.name} {c.verified && (c.id.startsWith("demo") ? <span className="badge gray">Sample-verified preview</span> : <span className="badge green">Verified</span>)}</h1>
            <p style={{ margin: 0, opacity: .92, lineHeight: 1.6 }}>{c.tagline}</p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
              <span className="badge">{c.category}</span><span className="badge">{c.location}</span>
              {c.platforms.map((p) => <span key={p} className="badge">{p}</span>)}
              {c.verified ? (c.id.startsWith("demo") ? <span className="badge gray">Sample profile — not a real verification</span> : <span className="badge green">Verified</span>) : <span className="badge amber">Verification pending</span>}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-end" }}>
            <button className="btn btn-white" onClick={toggleSave} aria-pressed={saved}>{saved ? "Saved" : "Save creator"}</button>
            <ShareButtons title={`${c.name} — logo promotion creator`} path={`/${c.username}`} />
          </div>
        </div>
      </section>
      <div className="wrap profile-grid">
        <div>
          <div className="tiles">
            {[[c.followers, "Followers"], [c.reach, "Total reach"], [c.rating.toFixed(1), "Rating"], [String(c.jobs), "Jobs done"]].map(([b, s]) => (
              <div className="tile" key={s}><b>{b}</b><span>{s}</span></div>))}
          </div>
          <section className="panel" style={{ marginBottom: 22 }}><h3>About</h3>
            <p style={{ color: "var(--gray)", lineHeight: 1.75 }}>{live && c.bio ? c.bio + " " : ""}{c.name} creates {c.category.toLowerCase()} content from {c.location} for audiences on {c.platforms.join(", ")}. Logo promotion is placed naturally inside regular videos — never as a forced ad break. Orders record the live post link as proof, with view counts checked under the order terms before release is decided.</p>
            <p style={{ color: "var(--gray)", lineHeight: 1.75 }}>{live ? "Live creator profile." : "Demo profile shown with sample data while real creator profiles are onboarded."} <DemoBadge live={live} /></p></section>
          <PortfolioPanel items={c.portfolio} live={live} hue={c.hue} />
          <details className="fold49"><summary>{t("moreDetails49")}</summary>
          <TrustPanel c={c} live={live} />
          <MetricProvenancePanel c={c} live={live} />
          <MaskedContactPanel />
<RightsMatrix value={sel.rights}/>
<div style={{marginBottom:22}}><ReportBlock targetType="creator" targetId={c.username ?? c.id} targetName={c.name}/></div>
          <AvailabilityCalendar seed={c.hue} /><HoldRequestPanel username={c.username ?? username} name={c.name} /><OfferPanel c={c} pkgPrice={sel.price} /><ProofPanel name={c.name} />
          <div style={{ marginBottom: 22 }}><LogoMockPreview compact /></div>
          </details>
          <details className="fold49 profile51"><summary>Reviews</summary><section className="panel"><h3>Reviews {liveReviews.length ? <span className="badge green">Live reviews</span> : <span className="badge amber">Demo reviews</span>}</h3>
            {(liveReviews.length ? liveReviews.map((r) => ({ name: r.name, stars: r.stars, text: r.text, when: r.when })) : reviews).map((r, i) => <div className="row" key={r.name + i}><div><b>{r.name}</b> <span className="stars">{"★".repeat(r.stars)}</span>
              <p style={{ color: "var(--gray)", margin: "6px 0 0", lineHeight: 1.6 }}>{r.text}</p></div><span className="badge gray">{r.when}</span></div>)}
            <p style={{ color: "var(--gray)", fontSize: 13 }}>Reviews come only from completed orders in the order room.</p>
          </section></details>
        </div>
        <aside className="panel sticky-card" aria-label="Order">
          <h3 style={{ marginBottom: 6 }}>Hire {c.name.split(" ")[0]}</h3>
          <p style={{ color: "var(--gray)", fontSize: 14, marginTop: 0 }}>Package price is in US dollars ($) per million counted views. Campaigns are posted by Bhuiyan; payout follows proof review.</p>
          <div className="rate-box55"><span>{t("from55")}</span><b>${sel.price.toLocaleString("en-US")}</b>{pricePerMillion(c) ? <small>≈ ${pricePerMillion(c)!.toLocaleString("en-US")} {t("rate55")} · {fmtViews(c.avgViews)} avg views</small> : null}<small>{t("avg55")}</small></div><p className="trust56"> {t("trust56")}</p>
          {pkgs.map((p) => (
            <button key={p.id} className={`pkg ${pkg === p.id ? "on" : ""}`} onClick={() => setPkg(p.id)} aria-pressed={pkg === p.id} style={{ width: "100%", textAlign: "left", cursor: "pointer" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}><b>{p.name}</b><b style={{ color: "var(--purple-deep)" }}>${p.price.toLocaleString("en-US")}</b></div>
              <p style={{ color: "var(--gray)", fontSize: 14, lineHeight: 1.55 }}>{p.desc} · {p.days}-day delivery · {p.revisions ? `${p.revisions} ${t("pkgRevisionsShown")}` : t("pkgRevisionsUnstated")}</p>
              <ul style={{ margin: 0, paddingLeft: 18, color: "var(--gray)", fontSize: 14, lineHeight: 1.7 }}>{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
            </button>))}
          <Link href={`/campaigns`} className="btn btn-lime" style={{ width: "100%" }}>Browse campaigns — ${sel.price.toLocaleString("en-US")}</Link>
          <p style={{ fontSize: 13, color: "var(--gray)", textAlign: "center", margin: "10px 0 0" }}>{t("simple49Note")}</p>
          <Link href={`/${c.username}/media-kit`} className="btn btn-ghost" style={{ width: "100%", marginTop: 10 }}>Media kit (printable)</Link>
          <p style={{ fontSize: 13, color: "var(--gray)", textAlign: "center" }}>Payout methods · bKash · Nagad · Rocket · UPI · Binance · Bank account</p>
        </aside>
      </div>
    </>
  );
}
