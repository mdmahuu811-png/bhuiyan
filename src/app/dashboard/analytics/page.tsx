"use client";
import { useState } from "react";
import { DashShell } from "@/components/dash";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";

const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export default function AnalyticsPage() {
  const { role } = useAuth(); const { t } = useLang();
  const [view, setView] = useState<"creator" | "brand">(role === "brand" ? "brand" : "creator");
  const views = [42, 58, 51, 74, 89, 112]; // demo, in 10K
  const earn = [1800, 2600, 2300, 3900, 4600, 6200];
  const max = Math.max(...views);
  return (
    <DashShell title={`📈 ${t("analytics")}`} sub="Demo analytics — real numbers connect when orders and verified views flow.">
      <div className="tabs" role="tablist" aria-label="Analytics view">
        <button role="tab" aria-selected={view === "creator"} className={view === "creator" ? "on" : ""} onClick={() => setView("creator")}>🎬 Creator</button>
        <button role="tab" aria-selected={view === "brand"} className={view === "brand" ? "on" : ""} onClick={() => setView("brand")}>🏢 Brand</button>
      </div>
      <div className="kpis">
        {(view === "creator"
          ? [["1.12M", "Verified views (Dec, demo)"], ["৳6,200", "Earned (Dec)"], ["38%", "Application → hire rate"], ["4.9", "Average rating"]]
          : [["3.4M", "Campaign views (demo)"], ["৳18,400", "Spent per 1M views avg"], ["64", "Creators reached"], ["2.1%", "Click-through to profile"]]
        ).map(([b, s]) => <div className="kpi" key={s}><b>{b}</b><span>{s}</span></div>)}
      </div>
      <section className="panel" style={{ marginBottom: 22 }}>
        <h3>{view === "creator" ? "Verified views per month (×10K, demo)" : "Campaign views per month (×10K, demo)"}</h3>
        <div className="chart" role="img" aria-label={`Bar chart: ${months.map((m, i) => `${m} ${views[i] * 10}K`).join(", ")}`}>
          {views.map((v, i) => (
            <div className="chart-col" key={months[i]}>
              <b style={{ fontSize: 13 }}>{v * 10}K</b>
              <div className="chart-bar" style={{ height: `${(v / max) * 72}%` }} />
              <span>{months[i]}</span>
            </div>))}
        </div>
      </section>
      <section className="panel">
        <h3>{view === "creator" ? "Earnings by month (demo)" : "Spend by month (demo)"}</h3>
        {months.map((m, i) => (
          <div className="row" key={m}><span>{m} 2026</span>
            <span style={{ flex: 1, margin: "0 18px" }}><span className="progress" style={{ display: "block", margin: 0 }}><i style={{ width: `${(earn[i] / Math.max(...earn)) * 100}%` }} /></span></span>
            <b>৳{earn[i].toLocaleString("en-IN")}</b></div>
        ))}
        <p style={{ color: "var(--gray)", fontSize: 14 }}>Conversion tip: profiles with a media kit and proof panel get hired more — share yours from your public profile.</p>
      </section>
    </DashShell>
  );
}
