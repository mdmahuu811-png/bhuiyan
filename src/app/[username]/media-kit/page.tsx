"use client";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import { creators, packagesFor, type Creator } from "@/lib/data";
import { fetchCreator } from "@/lib/store";
import { DemoBadge, ProofPanel } from "@/components/widgets";
import { useLang } from "@/lib/i18n";

export default function MediaKit({ params }: { params: Promise<{ username: string }> }) {
  const { username } = use(params); const { t } = useLang();
  const [c, setC] = useState<Creator | null>(creators.find((x) => x.username === username) ?? null);
  const [live, setLive] = useState(false);
  useEffect(() => { fetchCreator(username).then(({ item, live }) => { if (item) setC(item); setLive(live); }); }, [username]);
  if (!c) return <div className="wrap empty"><div className="big">🔍</div><h1>Creator not found</h1><Link className="btn btn-purple" href="/creators">Browse creators</Link></div>;
  const pkgs = packagesFor(c);
  return (
    <div className="wrap print-sheet" style={{ padding: "44px 24px 84px" }}>
      <div className="no-print" style={{ display: "flex", gap: 12, justifyContent: "space-between", flexWrap: "wrap", marginBottom: 22 }}>
        <Link href={`/${c.username}`} className="btn btn-ghost">← Back to profile</Link>
        <button className="btn btn-purple" onClick={() => window.print()}>🖨 Print / Save PDF</button>
      </div>
      <section className="panel" style={{ background: `linear-gradient(135deg,hsl(${c.hue},80%,30%),hsl(${(c.hue + 60) % 360},85%,46%))`, color: "#fff", marginBottom: 22 }}>
        <span className="badge">{t("mediaKit")}</span> <DemoBadge live={live} />
        <h1 style={{ fontSize: 42, margin: "14px 0 8px" }}>{c.name} {c.verified && "✔"}</h1>
        <p style={{ lineHeight: 1.65, maxWidth: 640 }}>{c.tagline}</p>
        <p><b>{c.category}</b> · 📍 {c.location} · {c.platforms.join(" · ")}</p>
      </section>
      <div className="tiles">
        {[["👥 " + c.followers, "Followers"], ["👁 " + c.reach, "Total reach"], ["▶ " + (c.avgViews ? Math.round(c.avgViews / 1000) + "K" : "—"), "Avg views / video"], ["⭐ " + (c.rating ? c.rating.toFixed(1) : "New"), "Rating"], ["🧾 " + c.jobs, "Jobs done"]].map(([b, s]) => (
          <div className="tile" key={s}><b>{b}</b><span>{s}</span></div>))}
      </div>
      <section className="panel" style={{ marginBottom: 22 }}><h3>Packages</h3>
        {pkgs.map((p) => <div className="row" key={p.id}><div><b>{p.name}</b><p style={{ color: "var(--gray)", margin: "4px 0 0" }}>{p.desc} · {p.days}-day delivery</p></div><b style={{ color: "var(--purple-deep)", fontSize: 19 }}>৳{p.price.toLocaleString("en-IN")}</b></div>)}
        <p style={{ color: "var(--gray)", fontSize: 14 }}>Per-million-views campaigns also available — rate agreed per campaign, proven with live links.</p>
      </section>
      <ProofPanel name={c.name} />
      <div className="cta no-print"><div><h2>Hire {c.name.split(" ")[0]}</h2><p>Held payment protection on every order.</p></div>
        <Link href={`/checkout?creator=${c.username}&pkg=standard`} className="btn btn-lime">Order now →</Link></div>
    </div>
  );
}
