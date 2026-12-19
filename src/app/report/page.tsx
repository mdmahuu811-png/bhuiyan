"use client";
// Guest report/block flow (iteration 9): no account needed, receipt
// reference + status lookup. Server sync needs the iteration-9 rules
// redeploy; until then the report is kept on this device and labelled so.
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { createReportDoc, fetchReportStatus, newReportRef, type ReportDoc } from "@/lib/store";
import { REPORT_URGENCY, validateReportExtra } from "@/lib/delivery";

// i278 rounds446-450: block is device-only, receipt ref is a bearer
// reference (anyone holding it can check status) — say so plainly.
const L278: Record<string, { block: string; priv: string; browse: string }> = {
  en: { block: "Also hide this on my device only (device block — it does not ban anyone or decide the report)", priv: "Keep your receipt reference private: anyone holding it can check this report's status. Contact details are optional and only for follow-up.", browse: "Browse promoters" },
  bn: { block: "এটি শুধু আমার ডিভাইসে লুকান (ডিভাইস ব্লক — এতে কেউ নিষিদ্ধ হয় না, রিপোর্টের সিদ্ধান্তও হয় না)", priv: "রসিদ রেফারেন্স গোপন রাখুন: যার কাছে এটি থাকবে সে এই রিপোর্টের স্ট্যাটাস দেখতে পারবে। যোগাযোগের তথ্য ঐচ্ছিক, শুধু ফলো-আপের জন্য।", browse: "Promoter দেখুন" },
  hi: { block: "इसे केवल मेरे डिवाइस पर छिपाएँ (डिवाइस ब्लॉक — इससे कोई प्रतिबंधित नहीं होता, रिपोर्ट का निर्णय भी नहीं होता)", priv: "रसीद संदर्भ निजी रखें: जिसके पास यह होगा वह इस रिपोर्ट की स्थिति देख सकेगा। संपर्क विवरण वैकल्पिक है, केवल फ़ॉलो-अप के लिए।", browse: "Promoter देखें" },
  ne: { block: "यसलाई मेरो डिभाइसमा मात्र लुकाउनुहोस् (डिभाइस ब्लक — यसले कसैलाई प्रतिबन्ध लगाउँदैन, रिपोर्टको निर्णय पनि गर्दैन)", priv: "रसिद सन्दर्भ निजी राख्नुहोस्: जससँग यो हुन्छ उसले यस रिपोर्टको स्थिति हेर्न सक्छ। सम्पर्क विवरण वैकल्पिक हो, फलो-अपका लागि मात्र।", browse: "Promoter हेर्नुहोस्" },
};
// i287: reason is an allegation, not a finding; block needs a target ID or
// it silently did nothing; field caps shown in UI match producer/rules.
const L287: Record<string, { alleg: string; blockId: string; detail: string }> = {
  en: { alleg: "Choosing a reason records your allegation — it is not a finding against anyone. A human reviews the evidence before any action.", blockId: "To hide it on this device, add the promoter / campaign / order ID first — without an ID there is nothing to hide.", detail: "Describe what happened first." },
  bn: { alleg: "কারণ বেছে নেওয়া মানে আপনার অভিযোগ রেকর্ড করা — এটি কারো বিরুদ্ধে সিদ্ধান্ত নয়। কোনো ব্যবস্থার আগে মানুষ প্রমাণ যাচাই করে।", blockId: "এই ডিভাইসে লুকাতে আগে promoter / campaign / order ID দিন — ID ছাড়া লুকানোর কিছু নেই।", detail: "আগে কী হয়েছে বর্ণনা করুন।" },
  hi: { alleg: "कारण चुनना आपका आरोप दर्ज करता है — यह किसी के विरुद्ध निष्कर्ष नहीं है। किसी कार्रवाई से पहले इंसान प्रमाण जाँचता है।", blockId: "इस डिवाइस पर छिपाने के लिए पहले promoter / campaign / order ID दें — ID के बिना छिपाने को कुछ नहीं।", detail: "पहले बताएँ क्या हुआ।" },
  ne: { alleg: "कारण छान्नु तपाईंको आरोप रेकर्ड गर्नु हो — यो कसैविरुद्धको निष्कर्ष होइन। कुनै कारबाहीअघि मानिसले प्रमाण जाँच्छ।", blockId: "यस डिभाइसमा लुकाउन पहिले promoter / campaign / order ID दिनुहोस् — ID बिना लुकाउने केही छैन।", detail: "पहिले के भयो वर्णन गर्नुहोस्।" },
};
const REASONS = ["Fake / bought views", "Logo not shown as agreed", "Scam or off-platform payment ask",
  "Abusive or unsafe content", "Copyright / stolen content", "Spam", "Other"];

function Inner() {
  const q = useSearchParams(); const { user } = useAuth(); const { t, lang } = useLang(); const d278 = L278[lang] || L278.en; const d287 = L287[lang] || L287.en;
  const [f, setF] = useState({
    // i278 legacy ?type=creator normalises to promoter
    targetType: (["promoter","campaign","order"].includes(q.get("type") || "") ? q.get("type")! : q.get("type") === "creator" ? "promoter" : "other"), targetId: q.get("target") || "",
    targetName: q.get("name") || "", reason: REASONS[0], detail: "",
    evidenceLink: "", contact: "", block: false, urgency: "normal", freeze: false,
  });
  const [receipt, setReceipt] = useState(""); const [synced, setSynced] = useState(false);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [copyNote398, setCopyNote398] = useState("");
  const uid402 = user?.uid ?? null; const uidRef402 = useRef<string|null>(uid402); uidRef402.current = uid402; const [seenUid402, setSeenUid402] = useState(uid402); const lookupSeq402 = useRef(0);
  const [lookup, setLookup] = useState(q.get("ref") || "");
  const [found, setFound] = useState<ReportDoc | null>(null); const [lookupMsg, setLookupMsg] = useState("");
  if (seenUid402 !== uid402) { setSeenUid402(uid402); if (seenUid402) { setReceipt(""); setSynced(false); setBusy(false); setErr(""); setCopyNote398(""); setFound(null); setLookupMsg(""); setLookup(""); setF((v) => ({ ...v, detail: "", evidenceLink: "", contact: "" })); } } // overnight-local previous account report receipt/form never linger into next account (guest form kept on login)
  useEffect(() => { if (q.get("ref")) doLookup(q.get("ref")!); /* eslint-disable-next-line */ }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    if (!f.detail.trim()) { setErr(d287.detail); return; }
    if (f.block && !f.targetId.trim()) { setErr(d287.blockId); return; }
    const extraErrs = validateReportExtra(f.targetId, f.urgency, f.evidenceLink);
    if (extraErrs.length) { setErr(t(extraErrs[0])); return; }
    setBusy(true); const forUid402 = uid402; // overnight-local report receipt applies only to the account that started it (guest kept)
    const ref = newReportRef();
    const payload = { targetType: f.targetType, targetId: f.targetId, targetName: f.targetName,
      reason: f.reason, detail: f.detail.trim(), evidenceLink: f.evidenceLink,
      contact: f.contact, blockRequested: f.block, urgency: f.urgency, freezeRequested: f.freeze };
    // Honest local copy first — never lose a report if server write is denied.
    try {
      const cur = JSON.parse(localStorage.getItem("bhuiyan-my-reports") || "[]");
      localStorage.setItem("bhuiyan-my-reports", JSON.stringify([{ ref, ...payload, status: "open", when: new Date().toISOString() }, ...cur].slice(0, 50)));
      if (f.block && f.targetId) {
        const blocked = JSON.parse(localStorage.getItem("bhuiyan-blocked") || "[]") as string[];
        if (!blocked.includes(f.targetId)) localStorage.setItem("bhuiyan-blocked", JSON.stringify([...blocked, f.targetId]));
      }
    } catch { /* device storage unavailable */ }
    let ok402 = false;
    try { await createReportDoc(ref, user?.uid || "guest", payload); ok402 = true; } catch { ok402 = false; }
    if (!forUid402 || uidRef402.current === forUid402) { setSynced(ok402); setReceipt(ref); setBusy(false); } // i398 receipt panel is the inline confirmation
  }

  async function doLookup(ref: string) {
    const seq402 = ++lookupSeq402.current; const forUid402 = uid402; // overnight-local slower earlier lookup never overwrites a newer one
    setLookupMsg("Checking…"); setFound(null);
    const remote = await fetchReportStatus(ref);
    if (lookupSeq402.current !== seq402 || (forUid402 && uidRef402.current !== forUid402)) return;
    if (remote) { setFound(remote); setLookupMsg(""); return; }
    try {
      const mine = JSON.parse(localStorage.getItem("bhuiyan-my-reports") || "[]") as Record<string, string>[];
      const local = mine.find((r) => r.ref === ref.trim().toUpperCase());
      if (local) {
        setFound({ id: local.ref, targetType: local.targetType, targetId: local.targetId, targetName: local.targetName,
          reason: local.reason, detail: local.detail, evidenceLink: "", contact: "", blockRequested: false,
          status: local.status + " (on this device — server sync pending rules redeploy)", reporterUid: "", when: "" });
        setLookupMsg(""); return;
      }
    } catch { /* fall through */ }
    setLookupMsg("No report found for that reference yet. If you just filed it, server sync may still be pending — keep the reference and check again later.");
  }

  return (
    <div className="wrap" style={{ maxWidth: 760, padding: "48px 20px" }}>
      <h1 style={{ marginTop: 0 }}>{t("reportTitle")}</h1>
      <p style={{ color: "var(--gray)", lineHeight: 1.7 }}>{t("reportNote")}</p>
      <p style={{ color: "var(--gray)", fontSize: 13, lineHeight: 1.6 }}>{d278.priv}</p>
      {receipt ? (
        <div className="panel">
          <div className="ok" role="status">✅ {t("reportReceipt")}: <b style={{ fontSize: 20 }}>{receipt}</b></div>
          <p style={{ color: "var(--gray)", lineHeight: 1.7 }}>
            {synced ? "Saved to the moderation queue. Admin reviews evidence and updates the status."
              : "Kept safely on this device. Server sync starts after the latest security rules are redeployed — your reference stays valid, and this page can still show its status from this device."}
            {f.block && f.targetId ? " It is also hidden on this device only." : ""}
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button className="btn btn-purple" onClick={async () => {
              try { await navigator.clipboard.writeText(receipt); setCopyNote398("Reference copied ✓"); }
              catch { setCopyNote398("Copy failed — note the reference manually."); } // i398 inline, toast no-op
            }}>Copy reference</button>{copyNote398 && <span role="status" style={{fontSize:13,fontWeight:700,alignSelf:"center"}}>{copyNote398}</span>}
            <Link className="btn btn-ghost" href="/creators">{d278.browse}</Link>
            <Link className="btn btn-ghost" href="/help">Help Centre</Link>
          </div>
        </div>
      ) : (
        <form className="panel" onSubmit={submit}>
          {err && <div className="err" role="alert">{err}</div>}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 14 }}>
            <div className="field"><label className="lbl" htmlFor="rt">Reporting</label>
              <select id="rt" className="input" value={f.targetType} onChange={(e) => setF({ ...f, targetType: e.target.value })}>
                {[["promoter", "A promoter"], ["campaign", "A campaign"], ["order", "An order"], ["other", "Something else"]].map(([v, l]) =>
                  <option key={v} value={v}>{l}</option>)}
              </select></div>
            <div className="field"><label className="lbl" htmlFor="rn">Name / title (if known)</label>
              <input id="rn" className="input" maxLength={160} value={f.targetName} onChange={(e) => setF({ ...f, targetName: e.target.value })}
                placeholder="Promoter, campaign or order name" /></div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 14 }}>
            <div className="field"><label className="lbl" htmlFor="rid">{t("repTargetId")}</label>
              <input id="rid" className="input" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={f.targetId} maxLength={80}
                onChange={(e) => setF({ ...f, targetId: e.target.value })} placeholder="ORD-… / campaign ID" /></div>
            <div className="field"><label className="lbl" htmlFor="ru">{t("repUrgency")}</label>
              <select id="ru" className="input" value={f.urgency} onChange={(e) => setF({ ...f, urgency: e.target.value })}>
                {REPORT_URGENCY.map((u) => <option key={u} value={u}>{t("repUrgency_" + u)}</option>)}
              </select></div>
          </div>
          <div className="field"><label className="lbl" htmlFor="rr">{t("reportReason")}</label>
            <select id="rr" className="input" value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value })}>
              {REASONS.map((r) => <option key={r}>{r}</option>)}
            </select></div>
          <div className="field"><label className="lbl" htmlFor="rd">{t("reportDetail")}</label>
            <textarea id="rd" className="input" rows={5} required maxLength={3999} value={f.detail}
              onChange={(e) => setF({ ...f, detail: e.target.value })}
              placeholder="Dates, links, what was agreed and what actually happened…" /></div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 14 }}>
            <div className="field"><label className="lbl" htmlFor="re">Evidence link (optional)</label>
              <input id="re" className="input" inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={500} placeholder="https://…" value={f.evidenceLink}
                onChange={(e) => setF({ ...f, evidenceLink: e.target.value })} /></div>
            <div className="field"><label className="lbl" htmlFor="rc">{t("reportContact")}</label>
              <input id="rc" className="input" maxLength={160} value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })}
                placeholder="Email or phone (optional)" /></div>
          </div>
          <label style={{ display: "flex", gap: 10, alignItems: "flex-start", lineHeight: 1.6, cursor: "pointer", margin: "8px 0 16px" }}>
            <input type="checkbox" checked={f.block} onChange={(e) => setF({ ...f, block: e.target.checked })} style={{ marginTop: 4 }} />
            <span>{d278.block}</span></label>
          <label style={{ display: "flex", gap: 10, alignItems: "flex-start", lineHeight: 1.6, cursor: "pointer", margin: "8px 0 6px" }}>
            <input type="checkbox" checked={f.freeze} onChange={(e) => setF({ ...f, freeze: e.target.checked })} style={{ marginTop: 4 }} />
            <span>{t("repFreeze")}</span></label>
          <p style={{ color: "var(--gray)", fontSize: 13, lineHeight: 1.6, marginTop: 0 }}>{t("repFreezeNote")}</p>
          <p style={{ color: "var(--gray)", fontSize: 13, lineHeight: 1.6 }}>{d287.alleg}</p>
          <button className="btn btn-purple" disabled={busy}>{busy ? "Submitting…" : "" + t("reportSubmit")}</button>
          <p style={{ color: "var(--gray)", fontSize: 13, lineHeight: 1.6 }}>
            Urgent safety issue? Also use the platform&apos;s own report tools (Facebook/TikTok/YouTube) — we cannot remove posts from other platforms.
          </p>
        </form>
      )}

      <section className="panel" style={{ marginTop: 22 }} aria-label={t("reportStatus")}>
        <h3>{t("reportStatus")}</h3>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <input className="input" autoCapitalize="characters" autoCorrect="off" spellCheck={false} style={{ flex: 1, minWidth: 220 }} placeholder="RPT-XXXXXXXXXX"
            aria-label="Report receipt reference" value={lookup} onChange={(e) => setLookup(e.target.value)} />
          <button className="btn btn-ghost" onClick={() => lookup.trim() && doLookup(lookup)}>Check</button>
        </div>
        {lookupMsg && <p style={{ color: "var(--gray)", lineHeight: 1.6 }} role="status">{lookupMsg}</p>}
        {found && (
          <div style={{ marginTop: 14 }}>
            {[["Reference", found.id], ["Status", found.status], ["Reason", found.reason],
              ["About", found.targetName || found.targetType], ...(found.when ? [["Filed", found.when] as [string, string]] : [])]
              .map(([k, v]) => <div className="row" key={k}><span style={{ color: "var(--gray)", fontWeight: 700 }}>{k}</span><b>{v}</b></div>)}
          </div>
        )}
      </section>
    </div>
  );
}

export default function ReportPage() {
  return <Suspense fallback={<div className="wrap" style={{ padding: 60 }}><div className="skel" /></div>}><Inner /></Suspense>;
}
