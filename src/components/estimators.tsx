"use client";
import { useState } from "react";
import Link from "next/link";
import { useLang, type Lang } from "@/lib/i18n";
const fmt = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); // i234 exact cents

// i249 localisation parity: no English-only estimator strings, no silent fallback.
const L249: Record<Lang, Record<string,string>> = {
 en:{note:"Planning maths only. The $20 rate is an illustrative example, not a platform rate or a split — each campaign shows its own rate before you apply.",avgPromoter:"Avg views per promoter video",estViews:"Estimated counted views",needed:"Promoters needed (at avg views)",perPromoter:"Budget per promoter",per1k:"Earnings per 1,000 views",browse:"Browse campaigns \u2192",grossNote:"See estimated promoter earnings from your existing views at the rate you enter.",avgVideo:"Avg views per video",videos:"Logo videos per month",monthly:"Monthly views with logo",join:"Join as a promoter \u2192",perMonth:"/ month",perYear:"/ year"},
 bn:{note:"শুধু পরিকল্পনার হিসাব। $20 রেটটি একটি illustrative উদাহরণ, platform rate বা split নয় — প্রতিটি campaign আবেদনের আগে নিজের রেট দেখায়।",avgPromoter:"প্রতি promoter ভিডিওতে গড় views",estViews:"আনুমানিক counted views",needed:"প্রয়োজনীয় promoter (গড় views অনুযায়ী)",perPromoter:"প্রতি promoter বাজেট",per1k:"প্রতি 1,000 views-এ আয়",browse:"Campaign দেখুন \u2192",grossNote:"আপনার দেওয়া রেটে বিদ্যমান views থেকে আনুমানিক promoter আয় দেখুন।",avgVideo:"প্রতি ভিডিওতে গড় views",videos:"মাসে logo ভিডিও",monthly:"Logo সহ মাসিক views",join:"Promoter হিসেবে যোগ দিন \u2192",perMonth:"/ মাস",perYear:"/ বছর"},
 hi:{note:"केवल योजना का हिसाब। $20 दर एक illustrative उदाहरण है, platform rate या split नहीं — हर campaign आवेदन से पहले अपनी दर दिखाता है।",avgPromoter:"प्रति promoter वीडियो औसत views",estViews:"अनुमानित counted views",needed:"आवश्यक promoter (औसत views पर)",perPromoter:"प्रति promoter बजट",per1k:"प्रति 1,000 views आय",browse:"Campaign देखें \u2192",grossNote:"अपनी दर्ज दर पर मौजूदा views से अनुमानित promoter कमाई देखें।",avgVideo:"प्रति वीडियो औसत views",videos:"महीने में logo वीडियो",monthly:"Logo के साथ मासिक views",join:"Promoter के रूप में जुड़ें \u2192",perMonth:"/ महीना",perYear:"/ वर्ष"},
 ne:{note:"योजनाको हिसाब मात्र। $20 दर illustrative उदाहरण हो, platform rate वा split होइन — हरेक campaign आवेदनअघि आफ्नो दर देखाउँछ।",avgPromoter:"प्रति promoter भिडियो औसत views",estViews:"अनुमानित counted views",needed:"चाहिने promoter (औसत views मा)",perPromoter:"प्रति promoter बजेट",per1k:"प्रति 1,000 views आम्दानी",browse:"Campaign हेर्नुहोस् \u2192",grossNote:"तपाईंले राखेको दरमा विद्यमान views बाट अनुमानित promoter आम्दानी हेर्नुहोस्।",avgVideo:"प्रति भिडियो औसत views",videos:"महिनामा logo भिडियो",monthly:"Logo सहित मासिक views",join:"Promoter का रूपमा जोडिनुहोस् \u2192",perMonth:"/ महिना",perYear:"/ वर्ष"},
};
const viewsFmt = (n: number) => n >= 1000000 ? (n / 1000000).toFixed(2) + "M" : Math.round(n / 1000) + "K";

// Campaign ROI estimator — rate is user-entered, owner rate not locked.
export function RoiEstimator() {
  const { t, lang } = useLang(); const l = L249[lang];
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
      <p style={{ color: "var(--gray)", lineHeight: 1.65 }}>{l.note}</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 16 }}>
        <div><label className="lbl" htmlFor="roi-budget">{t("yourBudget")}: {fmt(budget)}</label>
          <input id="roi-budget" type="range" min={50} max={5000} step={50} value={budget} onChange={(e) => setBudget(+e.target.value)} style={{ width: "100%" }} /></div>
        <div><label className="lbl" htmlFor="roi-rate">{t("ratePerMillion")}</label>
          <input id="roi-rate" className="input" type="number" inputMode="decimal" min={0} step="0.01" value={rate} onChange={(e) => setRate(Math.min(10000, Math.max(0, +e.target.value || 0)))} max={10000} /* i270 never negative */ /></div>
        <div><label className="lbl" htmlFor="roi-avg">{l.avgPromoter}</label>
          <input id="roi-avg" className="input" type="number" min={0} value={avgViews} onChange={(e) => setAvgViews(Math.min(100000000, Math.max(0, +e.target.value || 0)))} max={100000000} /></div>
      </div>
      <div className="tiles" style={{ marginTop: 18 }}>
        <div className="tile"><b>{viewsFmt(estViews)}</b><span>{l.estViews}</span></div>
        <div className="tile"><b>{creatorsNeeded}</b><span>{l.needed}</span></div>
        <div className="tile"><b>{fmt(perCreator)}</b><span>{l.perPromoter}</span></div>
        <div className="tile"><b>{fmt(rate / 1000)}</b><span>{l.per1k}</span></div>
      </div>
      <Link href="/campaigns" className="btn btn-lime">{l.browse}</Link>
    </section>
  );
}

// Promoter earnings estimator — user-entered rate only; no public split %.
export function EarningsEstimator() {
  const { t, lang } = useLang(); const l = L249[lang];
  const [avgViews, setAvgViews] = useState(200000);
  const [videos, setVideos] = useState(8);
  const [rate, setRate] = useState(20) // i234 sample rate example;
  const monthlyViews = avgViews * videos;
  const earn = (monthlyViews / 1000000) * rate; // i258 estimate at entered rate only, never gross-as-earnings
  return (
    <section className="panel" aria-label={t("earnTitle")} style={{ marginBottom: 22 }}>
      <span className="eyebrow">Earnings</span>
      <h3 style={{ fontSize: 26, margin: "10px 0 6px" }}>{t("earnTitle")}</h3>
      <p style={{ color: "var(--gray)", lineHeight: 1.65 }}>{l.grossNote} {t("earnGrossNote")} {l.note}</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 16 }}>
        <div><label className="lbl" htmlFor="ee-avg">{l.avgVideo}: {viewsFmt(avgViews)}</label>
          <input id="ee-avg" type="range" min={10000} max={2000000} step={10000} value={avgViews} onChange={(e) => setAvgViews(+e.target.value)} style={{ width: "100%" }} /></div>
        <div><label className="lbl" htmlFor="ee-videos">{l.videos}: {videos}</label>
          <input id="ee-videos" type="range" min={1} max={30} value={videos} onChange={(e) => setVideos(+e.target.value)} style={{ width: "100%" }} /></div>
        <div><label className="lbl" htmlFor="ee-rate">{t("ratePerMillion")}</label>
          <input id="ee-rate" className="input" type="number" inputMode="decimal" min={0} step="0.01" value={rate} onChange={(e) => setRate(Math.min(10000, Math.max(0, +e.target.value || 0)))} max={10000} /* i270 never negative */ /></div>
      </div>
      <div className="tiles" style={{ marginTop: 18 }}>
        <div className="tile"><b>{viewsFmt(monthlyViews)}</b><span>{l.monthly}</span></div>
        <div className="tile"><b>{fmt(earn)}</b><span>{t("earnGrossLabel")} {l.perMonth}</span></div>
        <div className="tile"><b>{fmt(earn * 12)}</b><span>{t("earnGrossLabel")} {l.perYear}</span></div>
      </div>
      <Link href="/signup" className="btn btn-lime">{l.join}</Link>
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
