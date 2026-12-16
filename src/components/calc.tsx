"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLang } from "@/lib/i18n";
import { LineIcon } from "@/components/line-icon";
// Per-million-views calculator v2. Rate is USER-ENTERED — owner rate not locked.
function Inner({ compact = false }: { compact?: boolean }) {
  const { t } = useLang();
  const params = useSearchParams();
  const [mode, setMode] = useState<"views" | "budget">(params.get("mode") === "budget" ? "budget" : "views");
  const [views, setViews] = useState(+(params.get("views") ?? 1000000) || 1000000);
  const [budget, setBudget] = useState(+(params.get("budget") ?? 1000) || 1000);
  const [rate, setRate] = useState(+(params.get("rate") ?? 20) || 20); // i234 sample campaign rate example only — NOT a platform rate (owner-open), editable
  const [copied, setCopied] = useState(false);
  const totalCents234 = mode === "views" ? Math.round((views / 1000000) * rate * 100) : Math.round(budget * 100); // i234 exact cents, never $0 rounding
  const estViews = rate > 0 ? Math.round((budget / rate) * 1000000) : 0;
  const fmt = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  useEffect(() => { setCopied(false); }, [mode, views, budget, rate]);
  async function share() {
    const url = `${window.location.origin}/calculator?mode=${mode}&views=${views}&budget=${budget}&rate=${rate}`;
    try { await navigator.clipboard.writeText(url); setCopied(true); }
    catch { window.prompt("Copy your calculator link:", url); }
  }
  return (
    <div className="calc">
      <span className="eyebrow" style={{ background: "rgba(255,255,255,.15)", color: "var(--lime)" }}>{t("viewsCalc")}</span>
      <h2 style={{ fontSize: compact ? 30 : 38, margin: "14px 0 8px" }}>{mode === "views" ? t("calcTitleViews") : t("calcTitleBudget")}</h2>
      <p style={{ color: "#e9d5ff", lineHeight: 1.65, maxWidth: 620 }}>
        {t("calcSub")}
      </p>
      <div className="tabs" role="tablist" aria-label="Calculator mode" style={{ margin: "18px 0 6px" }}>
        <button role="tab" aria-selected={mode === "views"} className={mode === "views" ? "on" : ""} onClick={() => setMode("views")}>Views → Cost</button>
        <button role="tab" aria-selected={mode === "budget"} className={mode === "budget" ? "on" : ""} onClick={() => setMode("budget")}>Budget → Views</button>
      </div>
      {mode === "views" ? (<>
        <label className="lbl" style={{ color: "#fff", marginTop: 14 }}>Target counted views: {(views / 1000000).toFixed(1)}M</label>
        <input type="range" min={100000} max={10000000} step={100000} value={views} onChange={(e) => setViews(+e.target.value)} aria-label="Target counted views" />
      </>) : (<>
        <label className="lbl" style={{ color: "#fff", marginTop: 14 }}>Your budget: {fmt(budget)}</label>
        <input type="range" min={50} max={5000} step={50} value={budget} onChange={(e) => setBudget(+e.target.value)} aria-label="Budget in dollar" />
        <p style={{ color: "var(--lime)", fontWeight: 800, fontSize: 20, margin: "8px 0 0" }}>≈ {(estViews / 1000000).toFixed(2)}M counted views at this rate</p>
      </>)}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 16, marginTop: 10 }}>
        <div><label className="lbl" style={{ color: "#fff" }}>Rate per 1M counted views ($) — sample example, each campaign shows its own rate</label>
          <input className="input" type="number" min={0} value={rate} onChange={(e) => setRate(+e.target.value || 0)} aria-label="Rate per million views" /></div>
      </div>
      <div aria-live="polite" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 16 }}>
        <div><span style={{ color: "#d8b4fe", fontSize: 13, fontWeight: 700 }}>{t("calcTotalLabel")}</span><b style={{ display: "block", fontSize: 32 }}>{fmt(totalCents234 / 100)}</b></div>
        <div><span style={{ color: "var(--lime)", fontSize: 13, fontWeight: 700 }}>{t("ratePerMillion")}</span><b style={{ display: "block", fontSize: 32 }}>{fmt(rate)}</b></div>
      </div>
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", marginTop: 18 }}>
        <button className="btn btn-white" onClick={share}><LineIcon name={copied ? "check" : "share"} size={17} />{copied ? t("copied") : t("shareCalc")}</button>
        <span style={{ color: "#c4b5fd", fontSize: 13 }}>{t("splitPrivacyNote")} Each campaign shows its own rate before you apply; earnings follow counted views and proof approval.</span>
      </div>
    </div>
  );
}
export default function ViewsCalculator({ compact = false }: { compact?: boolean }) {
  return <Suspense fallback={<div className="calc"><div className="skel" /></div>}><Inner compact={compact} /></Suspense>;
}
