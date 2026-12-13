"use client";
import { useState } from "react";
// Per-million-views calculator. Rate is USER-ENTERED — owner rate not locked.
export default function ViewsCalculator({ compact = false }: { compact?: boolean }) {
  const [views, setViews] = useState(1000000);
  const [rate, setRate] = useState(20000); // example input only, editable
  const [creatorPct, setCreatorPct] = useState(75);
  const total = Math.round((views / 1000000) * rate);
  const creator = Math.round((total * creatorPct) / 100);
  const platform = total - creator;
  const fmt = (n: number) => "৳" + n.toLocaleString("en-IN");
  return (
    <div className="calc">
      <span className="eyebrow" style={{ background: "rgba(255,255,255,.15)", color: "var(--lime)" }}>Views calculator</span>
      <h2 style={{ fontSize: compact ? 30 : 38, margin: "14px 0 8px" }}>What does 1 million views cost?</h2>
      <p style={{ color: "#e9d5ff", lineHeight: 1.65, maxWidth: 620 }}>
        Drag the sliders and enter your own rate to see the maths. Final rates are agreed per campaign —
        this tool only shows how per-million-views pricing works.
      </p>
      <label className="lbl" style={{ color: "#fff", marginTop: 22 }}>Target verified views: {(views / 1000000).toFixed(1)}M</label>
      <input type="range" min={100000} max={10000000} step={100000} value={views} onChange={(e) => setViews(+e.target.value)} aria-label="Target verified views" />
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
      <p style={{ color: "#c4b5fd", fontSize: 13, marginTop: 16 }}>Example maths only — enter any rate. Money is held safely and released only after verified views are approved.</p>
    </div>
  );
}
