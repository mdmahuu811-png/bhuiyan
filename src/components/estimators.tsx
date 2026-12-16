"use client";
import { useState } from "react";
import Link from "next/link";
import { useLang } from "@/lib/i18n";
const fmt = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); // i234 exact cents
const viewsFmt = (n: number) => n >= 1000000 ? (n / 1000000).toFixed(2) + "M" : Math.round(n / 1000) + "K";

// Campaign ROI estimator — rate is user-entered, owner rate not locked.
export function RoiEstimator() {
  const { t } = useLang();
  const [budget, setBudget] = useState(600);
  const [rate, setRate] = useState(20) // i234 sample rate example;
  const [avgViews, setAvgViews] = useState(250000);
  const estViews = rate > 0 ? (budget / rate) * 1000000 : 0;
  const creatorsNeeded = avgViews > 0 ? Math.max(1, Math.ceil(estViews / avgViews)) : 0;
  const perCreator = creatorsNeeded ? budget / creatorsNeeded : 0;
  return (
    <section className="panel" aria-label={t("roiTitle")} style={{ marginBottom: 22 }}>
      <span className="eyebrow">ROI</span>
      <h3 style={{ fontSize: 26, margin: "10px 0 6px" }}>{t("roiTitle")}</h3>
      <p style={{ color: "var(--gray)", lineHeight: 1.65 }}>Planning maths only with a sample rate — each Iftopia campaign shows its own rate before you apply.</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 16 }}>
        <div><label className="lbl" htmlFor="roi-budget">{t("yourBudget")}: {fmt(budget)}</label>
          <input id="roi-budget" type="range" min={50} max={5000} step={50} value={budget} onChange={(e) => setBudget(+e.target.value)} style={{ width: "100%" }} /></div>
        <div><label className="lbl" htmlFor="roi-rate">{t("ratePerMillion")}</label>
          <input id="roi-rate" className="input" type="number" min={0} value={rate} onChange={(e) => setRate(+e.target.value || 0)} /></div>
        <div><label className="lbl" htmlFor="roi-avg">Avg views per promoter video</label>
          <input id="roi-avg" className="input" type="number" min={0} value={avgViews} onChange={(e) => setAvgViews(+e.target.value || 0)} /></div>
      </div>
      <div className="tiles" style={{ marginTop: 18 }}>
        <div className="tile"><b>{viewsFmt(estViews)}</b><span>Estimated counted views</span></div>
        <div className="tile"><b>{creatorsNeeded}</b><span>Promoters needed (at avg views)</span></div>
        <div className="tile"><b>{fmt(perCreator)}</b><span>Budget per promoter</span></div>
        <div className="tile"><b>{fmt(rate / 1000)}</b><span>Earnings per 1,000 views</span></div>
      </div>
      <Link href="/campaigns" className="btn btn-lime">Browse campaigns →</Link>
    </section>
  );
}

// Promoter earnings estimator — user-entered rate only; no public split %.
export function EarningsEstimator() {
  const { t } = useLang();
  const [avgViews, setAvgViews] = useState(200000);
  const [videos, setVideos] = useState(8);
  const [rate, setRate] = useState(20) // i234 sample rate example;
  const monthlyViews = avgViews * videos;
  const gross = (monthlyViews / 1000000) * rate;
  const earn = gross;
  return (
    <section className="panel" aria-label={t("earnTitle")} style={{ marginBottom: 22 }}>
      <span className="eyebrow">Earnings</span>
      <h3 style={{ fontSize: 26, margin: "10px 0 6px" }}>{t("earnTitle")}</h3>
      <p style={{ color: "var(--gray)", lineHeight: 1.65 }}>See the gross campaign value of your existing views at your own rate. {t("earnGrossNote")}</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 16 }}>
        <div><label className="lbl" htmlFor="ee-avg">Avg views per video: {viewsFmt(avgViews)}</label>
          <input id="ee-avg" type="range" min={10000} max={2000000} step={10000} value={avgViews} onChange={(e) => setAvgViews(+e.target.value)} style={{ width: "100%" }} /></div>
        <div><label className="lbl" htmlFor="ee-videos">Logo videos per month: {videos}</label>
          <input id="ee-videos" type="range" min={1} max={30} value={videos} onChange={(e) => setVideos(+e.target.value)} style={{ width: "100%" }} /></div>
        <div><label className="lbl" htmlFor="ee-rate">{t("ratePerMillion")}</label>
          <input id="ee-rate" className="input" type="number" min={0} value={rate} onChange={(e) => setRate(+e.target.value || 0)} /></div>
      </div>
      <div className="tiles" style={{ marginTop: 18 }}>
        <div className="tile"><b>{viewsFmt(monthlyViews)}</b><span>Monthly views with logo</span></div>
        <div className="tile"><b>{fmt(earn)}</b><span>{t("earnGrossLabel")} / month</span></div>
        <div className="tile"><b>{fmt(earn * 12)}</b><span>{t("earnGrossLabel")} / year</span></div>
      </div>
      <Link href="/signup" className="btn btn-lime">Join as a promoter →</Link>
    </section>
  );
}

export function CompareDirect() {
  const { t } = useLang();
  const rows: [string, string, string][] = [
    ["Payment clarity", "Rate shown per campaign, earnings Pending → Available after proof review", "No agreed rate, payment unclear"],
    ["View proof", "Counted from the live post link you submit", "Screenshots nobody can check"],
    ["Price", "Per million counted views — rate agreed per campaign", "Flat fee whether 10K or 1M watch"],
    ["Promoter trust", "Verified badge only after review", "Unknown account, no history"],
    ["If it goes wrong", "Raise it from your order — evidence reviewed, reason given", "Chase messages, no clear answer"],
    ["Finding campaigns", "Browse campaigns posted by Iftopia and apply", "Search groups and inboxes manually"],
  ];
  return (
    <section className="panel" aria-label={t("compareDirect")} style={{ marginBottom: 22, overflowX: "auto" }}>
      <h3 style={{ fontSize: 26, marginTop: 0 }}>{t("compareDirect")}</h3>
      <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 560 }}>
        <thead><tr>{["", "On this platform ✔", "Dealing direct"].map((h) => (
          <th key={h} scope="col" style={{ textAlign: "left", padding: "10px 12px", borderBottom: "2px solid var(--border)" }}>{h}</th>))}</tr></thead>
        <tbody>{rows.map(([k, a, b]) => (
          <tr key={k}>
            <th scope="row" style={{ textAlign: "left", padding: "10px 12px", borderBottom: "1px solid var(--border)" }}>{k}</th>
            <td style={{ padding: "10px 12px", borderBottom: "1px solid var(--border)", color: "var(--purple-deep)", fontWeight: 600 }}>{a}</td>
            <td style={{ padding: "10px 12px", borderBottom: "1px solid var(--border)", color: "var(--gray)" }}>{b}</td>
          </tr>))}</tbody>
      </table>
    </section>
  );
}
