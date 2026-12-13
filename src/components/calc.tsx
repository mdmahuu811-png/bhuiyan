"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
// Per-million-views calculator v2. Rate is USER-ENTERED — owner rate not locked.
function Inner({ compact = false }: { compact?: boolean }) {
  const params = useSearchParams();
  const [mode, setMode] = useState<"views" | "budget">(params.get("mode") === "budget" ? "budget" : "views");
  const [views, setViews] = useState(+(params.get("views") ?? 1000000) || 1000000);
  const [budget, setBudget] = useState(+(params.get("budget") ?? 20000) || 20000);
  const [rate, setRate] = useState(+(params.get("rate") ?? 20000) || 20000); // example input only, editable
  const [creatorPct, setCreatorPct] = useState(+(params.get("share") ?? 75) || 75);
  const [copied, setCopied] = useState(false);
  const total = mode === "views" ? Math.round((views / 1000000) * rate) : budget;
  const estViews = rate > 0 ? Math.round((budget / rate) * 1000000) : 0;
  const creator = Math.round((total * creatorPct) / 100);
  const platform = total - creator;
  const fmt = (n: number) => "৳" + n.toLocaleString("en-IN");
  useEffect(() => { setCopied(false); }, [mode, views, budget, rate, creatorPct]);
  async function share() {
    const url = `${window.location.origin}/calculator?mode=${mode}&views=${views}&budget=${budget}&rate=${rate}&share=${creatorPct}`;
    try { await navigator.clipboard.writeText(url); setCopied(true); }
    catch { window.prompt("Copy your calculator link:", url); }
  }
  return (
    <div className="calc">
      <span className="eyebrow" style={{ background: "rgba(255,255,255,.15)", color: "var(--lime)" }}>Views calculator</span>
      <h2 style={{ fontSize: compact ? 30 : 38, margin: "14px 0 8px" }}>{mode === "views" ? "What does 1 million views cost?" : "How many views does my budget buy?"}</h2>
      <p style={{ color: "#e9d5ff", lineHeight: 1.65, maxWidth: 620 }}>
        Enter your own rate to see the maths. Final rates are agreed per campaign — this tool only shows how per-million-views pricing works.
      </p>
      <div className="tabs" role="tablist" aria-label="Calculator mode" style={{ margin: "18px 0 6px" }}>
        <button role="tab" aria-selected={mode === "views"} className={mode === "views" ? "on" : ""} onClick={() => setMode("views")}>Views → Cost</button>
        <button role="tab" aria-selected={mode === "budget"} className={mode === "budget" ? "on" : ""} onClick={() => setMode("budget")}>Budget → Views</button>
      </div>
      {mode === "views" ? (<>
        <label className="lbl" style={{ color: "#fff", marginTop: 14 }}>Target verified views: {(views / 1000000).toFixed(1)}M</label>
        <input type="range" min={100000} max={10000000} step={100000} value={views} onChange={(e) => setViews(+e.target.value)} aria-label="Target verified views" />
      </>) : (<>
        <label className="lbl" style={{ color: "#fff", marginTop: 14 }}>Your budget: {fmt(budget)}</label>
        <input type="range" min={1000} max={200000} step={1000} value={budget} onChange={(e) => setBudget(+e.target.value)} aria-label="Budget in taka" />
        <p style={{ color: "var(--lime)", fontWeight: 800, fontSize: 20, margin: "8px 0 0" }}>≈ {(estViews / 1000000).toFixed(2)}M verified views at your rate</p>
      </>)}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 16, marginTop: 10 }}>
        <div><label className="lbl" style={{ color: "#fff" }}>Your rate per 1M views (৳)</label>
          <input className="input" type="number" min={0} value={rate} onChange={(e) => setRate(+e.target.value || 0)} aria-label="Rate per million views" /></div>
        <div><label className="lbl" style={{ color: "#fff" }}>Creator share: {creatorPct}%</label>
          <input type="range" min={50} max={95} value={creatorPct} onChange={(e) => setCreatorPct(+e.target.value)} aria-label="Creator share percent" /></div>
      </div>
      <div className="splitbar" aria-hidden><i style={{ width: creatorPct + "%", background: "var(--lime)" }} /><i style={{ width: 100 - creatorPct + "%", background: "#c084fc" }} /></div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 16 }}>
        <div><span style={{ color: "#d8b4fe", fontSize: 13, fontWeight: 700 }}>BRAND PAYS</span><b style={{ display: "block", fontSize: 32 }}>{fmt(total)}</b></div>
        <div><span style={{ color: "var(--lime)", fontSize: 13, fontWeight: 700 }}>CREATORS EARN</span><b style={{ display: "block", fontSize: 32 }}>{fmt(creator)}</b></div>
        <div><span style={{ color: "#d8b4fe", fontSize: 13, fontWeight: 700 }}>PLATFORM & COSTS</span><b style={{ display: "block", fontSize: 32 }}>{fmt(platform)}</b></div>
      </div>
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", marginTop: 18 }}>
        <button className="btn btn-white" onClick={share}>{copied ? "✅ Link copied" : "🔗 Share this calculation"}</button>
        <span style={{ color: "#c4b5fd", fontSize: 13 }}>Example maths only — enter any rate. Money is held safely and released only after verified views are approved.</span>
      </div>
    </div>
  );
}
export default function ViewsCalculator({ compact = false }: { compact?: boolean }) {
  return <Suspense fallback={<div className="calc"><div className="skel" /></div>}><Inner compact={compact} /></Suspense>;
}
