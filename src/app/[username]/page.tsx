"use client";
import Link from "next/link";
import { LineIcon } from "@/components/line-icon";
import { use, useEffect, useState } from "react";
import { creators, type Creator } from "@/lib/data";
import { fetchCreator } from "@/lib/store";
import { DemoBadge, ShareButtons, toast } from "@/components/widgets";
import { TrustPanel } from "@/components/money";
import { ReportBlock } from "@/components/proof";
import { useLang } from "@/lib/i18n";
import { isReservedUsername } from "@/lib/ops18";
import { fmtViews } from "@/lib/data";

export default function CreatorProfile({ params }: { params: Promise<{ username: string }> }) {
  const { username } = use(params); const { t } = useLang();
  const [c, setC] = useState<Creator | null>(() => creators.find((x) => x.username === username || x.id === username) ?? null);
  const [live, setLive] = useState(false); const [checked, setChecked] = useState(!!c);
  useEffect(() => { fetchCreator(username).then(({ item, live }) => { if (item) setC(item); setLive(live); }).finally(() => setChecked(true)); }, [username]);
  const [saved, setSaved] = useState(false);
  useEffect(() => { try{const cur=JSON.parse(localStorage.getItem("bhuiyan-recent")||"[]") as string[];localStorage.setItem("bhuiyan-recent",JSON.stringify([username,...cur.filter(x=>x!==username)].slice(0,8)))}catch{} }, [username]);
  useEffect(() => { setSaved((JSON.parse(localStorage.getItem("bhuiyan-saved") || "[]") as string[]).includes(username)); }, [username]);
  if (isReservedUsername(username)) return <div className="wrap empty"><div className="big80"><LineIcon name="shield" size={44} /></div><h1>Reserved name</h1><p>This name belongs to the platform (admin/support/system routes) and is never a promoter profile.</p><Link className="btn btn-purple" href="/creators">Browse promoter profiles</Link></div>;
  if (!c && !checked) return <div className="wrap" style={{ padding: 60 }}><div className="skel" style={{ minHeight: 280 }} /></div>;
  if (!c) return <div className="wrap empty"><div className="big80"><LineIcon name="search" size={44} /></div><h1>Promoter not found</h1><p>This profile may have moved.</p><div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap"}}><Link className="btn btn-purple" href="/creators">Browse promoter profiles</Link><Link className="btn btn-ghost" href="/campaigns">Campaigns</Link><Link className="btn btn-ghost" href="/help">Help Centre</Link><Link className="btn btn-ghost" href="/">Home</Link></div></div>;
  const initials = c.name.split(" ").map((w) => w[0]).slice(0, 2).join("");
  function toggleSave() {
    const cur = JSON.parse(localStorage.getItem("bhuiyan-saved") || "[]") as string[];
    const next = saved ? cur.filter((x) => x !== username) : [...cur, username];
    localStorage.setItem("bhuiyan-saved", JSON.stringify(next)); setSaved(!saved); toast(saved ? "Removed from saved" : "Saved promoter");
  }
  return (
    <>
      <section className="profile-hero49" style={{ background: `linear-gradient(135deg,hsl(${c.hue},80%,32%),hsl(${(c.hue + 60) % 360},85%,48%))`, color: "#fff", padding: "56px 0 44px" }}>
        <div className="wrap" style={{ display: "flex", gap: 24, alignItems: "center", flexWrap: "wrap" }}>
          <div className="avatar" style={{ width: 104, height: 104, fontSize: 38, background: `hsl(${c.hue},70%,26%)` }}>{initials}</div>
          <div style={{ flex: 1, minWidth: 260 }}>
            <h1 style={{ margin: "0 0 8px", fontSize: 40 }}>{c.name}</h1>
            <p style={{ margin: 0, opacity: .92, lineHeight: 1.6 }}>{c.tagline}</p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
              <span className="badge">{c.category}</span><span className="badge">{c.location}</span>
              {c.platforms.map((p) => <span key={p} className="badge">{p}</span>)}
              {c.verified ? (<span className="badge green">Verified</span>) : <span className="badge amber">Verification pending</span>}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-end" }}>
            <button className="btn btn-white" onClick={toggleSave} aria-pressed={saved}>{saved ? "Saved" : "Save promoter"}</button>
            <ShareButtons title={`${c.name} — logo promotion promoter`} path={`/${c.username}`} />
          </div>
        </div>
      </section>
      <div className="wrap profile-grid">
        <div>
          <div className="tiles">
            {[[c.followers, "Followers"], [fmtViews(c.avgViews), "Avg views"], [c.platforms.join(" · "), "Channels"], [c.category, "Category"]].map(([b, s]) => (
              <div className="tile" key={s}><b>{b}</b><span>{s}</span></div>))}
          </div>
          <section className="panel" style={{ marginBottom: 22 }}><h3>About</h3>
            <p style={{ color: "var(--gray)", lineHeight: 1.75 }}>{live && c.bio ? c.bio + " " : ""}{c.name} creates {c.category.toLowerCase()} content from {c.location} for audiences on {c.platforms.join(", ")}. Logo promotion is placed naturally inside regular videos — never as a forced ad break. On Iftopia campaigns the live post link is submitted as proof and counted views are checked before payout is decided.</p>
            <p style={{ color: "var(--gray)", lineHeight: 1.75 }}>{live ? "Live promoter profile." : "Demo promoter profile."} <DemoBadge live={live} /></p></section>
          <div style={{marginBottom:22}}><ReportBlock targetType="creator" targetId={c.username ?? c.id} targetName={c.name}/></div>
        </div>
        <aside className="panel sticky-card" aria-label="Campaigns">
          <h3 style={{ marginBottom: 6 }}>Promoter on Iftopia</h3>
          <p style={{ color: "var(--gray)", fontSize: 14, marginTop: 0 }}>Rate is in US dollars ($) per million counted views. Campaigns are posted by Iftopia; payout follows proof review.</p>
          <div className="rate-box55"><span>Pay</span><b>Per 1M counted views</b><small>Each campaign shows its own rate in US dollars ($).</small></div>
          <Link href={`/campaigns`} className="btn btn-lime" style={{ width: "100%" }}>Browse campaigns</Link>
          <p style={{ fontSize: 13, color: "var(--gray)", textAlign: "center", margin: "10px 0 0" }}>{t("simple49Note")}</p>
          <Link href={`/${c.username}/media-kit`} className="btn btn-ghost" style={{ width: "100%", marginTop: 10 }}>Media kit (printable)</Link>
          <p style={{ fontSize: 13, color: "var(--gray)", textAlign: "center" }}>Payout methods · bKash · Nagad · Binance</p>
        </aside>
      </div>
    </>
  );
}
