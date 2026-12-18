"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLang } from "@/lib/i18n";
import { LineIcon } from "@/components/line-icon";
// Per-million-views calculator v2. Rate is USER-ENTERED — owner rate not locked.
function Inner({ compact = false }: { compact?: boolean }) {
  const { t, lang } = useLang();
  const params = useSearchParams();
  const [mode, setMode] = useState<"views" | "budget">(params.get("mode") === "budget" ? "budget" : "views");
  const clamp270 = (n: number, lo: number, hi: number, fb: number) => Number.isFinite(n) && n > 0 ? Math.min(hi, Math.max(lo, n)) : fb; // i270 shared-link/typed values bounded, never negative earnings
  const [views, setViews] = useState(clamp270(+(params.get("views") ?? 1000000), 100000, 10000000, 1000000));
  const [budget, setBudget] = useState(clamp270(+(params.get("budget") ?? 1000), 50, 5000, 1000));
  const [rateStr, setRateStr] = useState(params.get("rate") ?? "20"); // i283 raw string kept so a sub-cent rate is shown invalid, never silently rounded
  const rateValid283 = /^\d+(\.\d{1,2})?$/.test(rateStr.trim()) && +rateStr > 0 && +rateStr <= 10000; // i285 a zero rate is invalid too, never a silent 0-view result
  const rate = rateValid283 ? +rateStr : 0;
  const L283 = { en:{err:"Enter a rate above $0 in whole cents, like 20 or 20.50 — sub-cent rates are not rounded for you.",round:"Illustrative only, shown to the nearest cent for display — not a payout rounding policy."},
    bn:{err:"$0-এর বেশি পুরো cent-এ rate দিন, যেমন 20 বা 20.50 — sub-cent rate আপনার হয়ে round করা হয় না।",round:"শুধু উদাহরণ, দেখানোর জন্য nearest cent — payout rounding policy নয়।"},
    hi:{err:"$0 से ऊपर पूरे cent में rate डालें, जैसे 20 या 20.50 — sub-cent rate आपके लिए round नहीं किया जाता।",round:"केवल उदाहरण, दिखाने के लिए nearest cent — payout rounding policy नहीं।"},
    ne:{err:"$0 भन्दा माथि पूरा cent मा rate राख्नुहोस्, जस्तै 20 वा 20.50 — sub-cent rate तपाईंका लागि round गरिँदैन।",round:"उदाहरण मात्र, देखाउन nearest cent — payout rounding policy होइन।"} }[lang] || {err:"Enter a rate above $0 in whole cents, like 20 or 20.50 — sub-cent rates are not rounded for you.",round:"Illustrative only, shown to the nearest cent for display — not a payout rounding policy."};
  const amtNote285 = { en:"This amount is only an earnings target for the example — not money you pay, deposit, or are guaranteed. The views below are illustrative at the entered rate.",
    bn:"এই amount শুধু উদাহরণের earnings target — আপনি যা pay বা deposit করেন তা নয়, guarantee-ও নয়। নিচের views দেওয়া rate-এ illustrative হিসাব।",
    hi:"यह amount केवल उदाहरण का earnings target है — यह आपके द्वारा pay या deposit की गई राशि नहीं है और guarantee भी नहीं। नीचे के views डाली गई दर पर illustrative हैं।",
    ne:"यो amount उदाहरणको earnings target मात्र हो — तपाईंले pay वा deposit गर्ने रकम होइन, guarantee पनि होइन। तलका views राखिएको दरमा illustrative हुन्।" }[lang] || "This amount is only an earnings target for the example — not money you pay, deposit, or are guaranteed. The views below are illustrative at the entered rate.";
  const [copied, setCopied] = useState(false); const [shareUrl398, setShareUrl398] = useState("");
  const totalCents234 = mode === "views" ? Math.round((views / 1000000) * rate * 100) : Math.round(budget * 100); // i234 exact cents, never $0 rounding
  const estViews = rate > 0 ? Math.round((budget / rate) * 1000000) : 0;
  const fmt = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  useEffect(() => { setCopied(false); }, [mode, views, budget, rateStr]);
  async function share() {
    const url = `${window.location.origin}/calculator?mode=${mode}&views=${views}&budget=${budget}&rate=${rate}`;
    try { await navigator.clipboard.writeText(url); setCopied(true); }
    catch { setShareUrl398(url); } // i398 native prompt auto-dismisses in webviews; inline selectable link
  }
  return (
    <div className="calc">
      <span className="eyebrow" style={{ background: "rgba(255,255,255,.15)", color: "var(--lime-bright)" }}>{t("viewsCalc")}</span>
      <h2 style={{ fontSize: compact ? 30 : 38, margin: "14px 0 8px" }}>{mode === "views" ? t("calcTitleViews") : t("calcTitleBudget")}</h2>
      <p style={{ color: "#e9d5ff", lineHeight: 1.65, maxWidth: 620 }}>
        {t("calcSub")}
      </p>
      <div className="tabs" role="group" aria-label={t("viewsCalc")} style={{ margin: "18px 0 6px" }}>
        <button aria-pressed={mode === "views"} className={mode === "views" ? "on" : ""} onClick={() => setMode("views")}>{t("calcTabViews241")}</button>
        <button aria-pressed={mode === "budget"} className={mode === "budget" ? "on" : ""} onClick={() => setMode("budget")}>{t("calcTabBudget241")}</button>
      </div>
      {mode === "views" ? (<>
        <label className="lbl" style={{ color: "#fff", marginTop: 14 }}>{t("calcTarget241")}: {(views / 1000000).toFixed(1)}M</label>
        <input type="range" min={100000} max={10000000} step={100000} value={views} onChange={(e) => setViews(+e.target.value)} aria-label={t("calcTarget241")} aria-valuetext={`${(views / 1000000).toFixed(1)}M`} />
      </>) : (<>
        <label className="lbl" style={{ color: "#fff", marginTop: 14 }}>{t("calcAmount241")}: {fmt(budget)}</label>
        <input type="range" min={50} max={5000} step={50} value={budget} onChange={(e) => setBudget(+e.target.value)} aria-label={t("calcAmount241")} aria-valuetext={fmt(budget)} />
        <p style={{ color: "#e9d5ff", fontSize: 13, lineHeight: 1.6, margin: "8px 0 0", maxWidth: 620 }}>{amtNote285}</p>{/* i285 amount semantics: earnings target example, never a payment/deposit/guarantee */}
        <p style={{ color: "var(--lime-bright)", fontWeight: 800, fontSize: 20, margin: "8px 0 0" }}>{`≈ ${rateValid283 ? (estViews / 1000000).toFixed(2) : "—"}M ${t("calcEst241")}`}</p>{/* i285 one template string, DOM never concatenates 50.00Mcounted */}
      </>)}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 16, marginTop: 10 }}>
        <div><label className="lbl" style={{ color: "#fff" }} htmlFor="calc-rate249">{t("calcRate241")}</label>
          <input id="calc-rate249" className="input" type="number" inputMode="decimal" min={0} step="0.01" value={rateStr} onChange={(e) => setRateStr(e.target.value)} max={10000} aria-invalid={!rateValid283} aria-describedby={rateValid283 ? "calc-rate-note249" : "calc-rate-err283"} />{!rateValid283 && <p id="calc-rate-err283" role="alert" style={{ color: "#fecaca", fontSize: 13, fontWeight: 700, margin: "8px 0 0" }}>{L283.err}</p>}</div>
      </div>
      <div aria-live="polite" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 16 }}>
        <div><span style={{ color: "#d8b4fe", fontSize: 13, fontWeight: 700 }}>{t("calcTotalLabel")}</span><b style={{ display: "block", fontSize: 32 }}>{rateValid283 ? fmt(totalCents234 / 100) : "—"}</b></div>
        {!(rateValid283 && totalCents234 === Math.round(rate * 100)) && <div><span style={{ color: "var(--lime-bright)", fontSize: 13, fontWeight: 700 }}>{t("ratePerMillion")}</span><b style={{ display: "block", fontSize: 32 }}>{rateValid283 ? fmt(rate) : "—"}</b></div>}{/* i293 at exactly 1M views total equals rate — one estimate shown, never $20.00 beside $20.00 */}
      </div>
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", marginTop: 18 }}>
        <button className="btn btn-white" onClick={share} disabled={!rateValid283} aria-disabled={!rateValid283}><LineIcon name={copied ? "check" : "share"} size={17} />{copied ? t("copied") : t("shareCalc")}</button>
        {shareUrl398 && <input className="input" readOnly value={shareUrl398} aria-label={t("shareCalc")} onFocus={(e)=>e.currentTarget.select()} style={{flex:"1 1 220px",minWidth:0}} />}
        <span style={{ color: "#c4b5fd", fontSize: 13 }}><span id="calc-rate-note249">{t("splitPrivacyNote")} {L283.round}</span></span>
      </div>
    </div>
  );
}
export default function ViewsCalculator({ compact = false }: { compact?: boolean }) {
  const { t } = useLang(); // i258 labelled loading state, never a blank purple panel
  return <Suspense fallback={<div className="calc" role="status" aria-busy="true" style={{ padding: 28 }}><p style={{ margin: 0, fontWeight: 700 }}>{t("viewsCalc")}…</p></div>}><Inner compact={compact} /></Suspense>;
}
