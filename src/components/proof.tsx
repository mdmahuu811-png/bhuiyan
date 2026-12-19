"use client";
// Iteration 9 shared UI: rights matrix, Logo Proof pack + view ledger,
// report/block entry points. Demo/local state is labelled honestly.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useLang } from "@/lib/i18n";
import {
  RIGHT_ROWS, normalizeRights, emptyProof, payableCalc,
  type RightsMap, type RightState, type ProofState,
} from "@/lib/proof";
import { toast } from "@/components/widgets";
import { useAuth } from "@/lib/auth";

const fmt = (n: number) => "$" + n.toLocaleString("en-US");
const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const stateBadge = (s: RightState) =>
  s === "included" ? "badge green" : s === "optional" ? "badge amber" : "badge gray";

/** Usage-rights matrix. Editable (package/campaign) or frozen snapshot (order). */
export function RightsMatrix({ value, onChange, frozenAt }: {
  value?: RightsMap; onChange?: (r: RightsMap) => void; frozenAt?: string;
}) {
  const { t } = useLang();
  const rights = normalizeRights(value);
  const label = (s: RightState) =>
    s === "included" ? t("rightIncluded") : s === "optional" ? t("rightOptional") : t("rightUnavailable");
  return (
    <section className="panel" aria-label={t("rightsMatrix")} style={{ marginBottom: 22 }}>
      <h3>📜 {t("rightsMatrix")}{frozenAt ? <span className="badge gray" style={{ marginLeft: 8 }}>{t("rightsFrozen")}: {frozenAt}</span> : null}</h3>
      <p style={{ ...gray, fontSize: 14 }}>{t("rightsNote")}</p>
      {RIGHT_ROWS.map((row) => (
        <div className="row" key={row.key}>
          <span style={{ maxWidth: "62%" }}><b>{row.label}</b><br />
            <small style={{ color: "var(--gray)" }}>{row.help}</small></span>
          {onChange ? (
            <select className="input" style={{ width: 170 }} aria-label={row.label}
              value={rights[row.key]}
              onChange={(e) => onChange({ ...rights, [row.key]: e.target.value as RightState })}>
              {(["included", "optional", "unavailable"] as RightState[]).map((s) =>
                <option key={s} value={s}>{label(s)}</option>)}
            </select>
          ) : <span className={stateBadge(rights[row.key])}>{label(rights[row.key])}</span>}
        </div>
      ))}
    </section>
  );
}

/** Logo Proof checklist + dated view-verification ledger for an order room.
 *  Persists on this device; onSave (real orders) also writes to the order doc. */
export function LogoProofLedger({ orderId, initialLink = "", onSave }: {
  orderId: string; initialLink?: string; onSave?: (p: ProofState) => Promise<void>;
}) {
  const { t } = useLang(); const { user } = useAuth();
  const key = user ? `bhuiyan-proof-${orderId}:${user.uid}` : "bhuiyan-proof-" + orderId; // overnight-local proof ledger uid-scoped, never A->B (guest/demo legacy key; sign-out prefix-clear covers uid variants)
  const [p, setP] = useState<ProofState>(() => emptyProof(initialLink));
  const [entry, setEntry] = useState({ date: new Date().toISOString().slice(0, 10), source: "Live post link", views: "" });
  const [note397, setNote397] = useState<{msg:string;err?:boolean}|null>(null); // i397 inline status
  const [seenKey402, setSeenKey402] = useState(key);
  if (seenKey402 !== key) { setSeenKey402(key); setP(emptyProof(initialLink)); setEntry({ date: new Date().toISOString().slice(0, 10), source: "Live post link", views: "" }); setNote397(null); } // overnight-local previous account proof ledger never linger (render-time clear)
  useEffect(() => {
    try { const s = localStorage.getItem(key); if (s) setP({ ...emptyProof(initialLink), ...JSON.parse(s) }); } catch { /* fresh */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const save = (next: ProofState) => { setP(next); try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* device full */ } };
  const calc = payableCalc(p);
  const checks: [string, boolean][] = [
    [t("proofLiveLink"), !!p.liveLink.trim()],
    [t("proofLogoVisible"), p.logoSeconds === 0 || p.logoSeconds >= 8], // i402 0 = full video
    [t("proofScreenshot"), !!p.screenshotLink.trim()],
    [t("proofDisclosure"), p.disclosureShown],
    [t("proofViewsDated"), p.entries.length > 0],
  ];
  return (
    <section className="panel" aria-label={t("logoProof")} style={{ marginBottom: 18 }}>
      <h3>🎯 {t("logoProof")} <span className="badge amber">{t("demoNoPayment")}</span></h3>
      <p style={{ ...gray, fontSize: 14 }}>{t("logoProofNote")}</p>
      {checks.map(([label, done]) => (
        <div className="check" key={label} style={{ opacity: done ? 1 : 0.55 }}>
          <span className={`dot ${done ? "done" : ""}`}>{done ? "✓" : ""}</span><span>{label}</span>
        </div>
      ))}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 14, marginTop: 16 }}>
        <div className="field"><label className="lbl">{t("proofLiveLink")}</label>
          <input className="input" placeholder="https://…" aria-label={t("proofLiveLink")} value={p.liveLink} onChange={(e) => save({ ...p, liveLink: e.target.value })} /></div>
        <div className="field"><label className="lbl">{t("proofSeconds")}</label>
          <input className="input" type="number" min={0} aria-label={t("proofSeconds")} value={p.logoSeconds} onChange={(e) => save({ ...p, logoSeconds: +e.target.value })} /></div>
        <div className="field"><label className="lbl">{t("proofPlacement")}</label>
          <input className="input" aria-label={t("proofPlacement")} value={p.placement} onChange={(e) => save({ ...p, placement: e.target.value })} /></div>
        <div className="field"><label className="lbl">{t("proofScreenshot")}</label>
          <input className="input" placeholder="https://… (link until uploads open)" aria-label={t("proofScreenshot")} value={p.screenshotLink} onChange={(e) => save({ ...p, screenshotLink: e.target.value })} /></div>
      </div>
      <label style={{ display: "flex", gap: 10, alignItems: "center", margin: "6px 0" }}>
        <input type="checkbox" checked={p.disclosureShown} onChange={(e) => save({ ...p, disclosureShown: e.target.checked })} />
        <span>{t("proofDisclosure")}</span></label>
      <label style={{ display: "flex", gap: 10, alignItems: "center", margin: "6px 0 14px" }}>
        <input type="checkbox" checked={p.pinnedComment} onChange={(e) => save({ ...p, pinnedComment: e.target.checked })} />
        <span>Pinned comment with brand name (if in brief)</span></label>

      <h3 style={{ marginTop: 20 }}>👁 {t("viewLedger")}</h3>
      {p.entries.length === 0
        ? <p style={gray}>{t("ledgerEmpty")}</p>
        : [...p.entries].sort((a, b) => a.date.localeCompare(b.date)).map((e, i) => (
          <div className="row" key={i}><span>{e.date} · {e.source}</span>
            <b>{e.views.toLocaleString("en-US")} views</b></div>))}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 12, marginTop: 12 }}>
        <div className="field"><label className="lbl">Date</label>
          <input className="input" type="date" aria-label="Date" value={entry.date} onChange={(e) => setEntry({ ...entry, date: e.target.value })} /></div>
        <div className="field"><label className="lbl">Source</label>
          <select className="input" aria-label="Source" value={entry.source} onChange={(e) => setEntry({ ...entry, source: e.target.value })}>
            {["Live post link", "Platform analytics", "Screenshot + link"].map((s) => <option key={s}>{s}</option>)}
          </select></div>
        <div className="field"><label className="lbl">Views counted</label>
          <input className="input" type="number" min={0} aria-label="Views counted" value={entry.views} placeholder="250000"
            onChange={(e) => setEntry({ ...entry, views: e.target.value })} /></div>
      </div>
      <button className="btn btn-ghost" style={{ marginTop: 8 }} onClick={() => {
        if (!entry.date || !(+entry.views > 0)) { setNote397({msg:"Add a date and a view count first.",err:true}); return; }
        save({ ...p, entries: [...p.entries, { date: entry.date, source: entry.source, views: +entry.views, link: p.liveLink || undefined }] });
        setEntry({ ...entry, views: "" }); setNote397({msg:"Ledger entry added 👁"});
      }}>+ {t("addLedgerEntry")}</button>

      <h3 style={{ marginTop: 22 }}>🧮 {t("payableViews")}</h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 12 }}>
        <div className="field"><label className="lbl">{t("ratePerMillion")}</label>
          <input className="input" type="number" min={0} aria-label={t("ratePerMillion")} value={p.ratePerMillion || ""} placeholder="Your agreed rate"
            onChange={(e) => save({ ...p, ratePerMillion: +e.target.value })} /></div>
        <div className="field"><label className="lbl">{t("capViews")}</label>
          <input className="input" type="number" min={0} aria-label={t("capViews")} value={p.capViews || ""} placeholder="0 = no cap"
            onChange={(e) => save({ ...p, capViews: +e.target.value })} /></div>
        <div className="field"><label className="lbl">{t("thresholdViews")}</label>
          <input className="input" type="number" min={0} aria-label={t("thresholdViews")} value={p.thresholdViews || ""} placeholder="0 = none"
            onChange={(e) => save({ ...p, thresholdViews: +e.target.value })} /></div>
      </div>
      <div className="row"><span>{t("verifiedViewsLabel")}</span><b>{calc.verifiedViews.toLocaleString("en-US")}</b></div>
      <div className="row"><span>{t("payableViews")}</span><b>{calc.payableViews.toLocaleString("en-US")}</b></div>
      <div className="row"><span>{t("payableAmount")}</span><b>{p.ratePerMillion ? fmt(calc.amount) : "— enter your rate"}</b></div>
      {calc.belowThreshold && <div className="err" role="status">Below the agreed view threshold — payable amount stays $0 until the threshold is reached (preview terms).</div>}
      <p style={{ ...gray, fontSize: 13 }}>{t("payableNote")}</p>
      {onSave && <button className="btn btn-purple" onClick={async () => {
        try { await onSave(p); setNote397({msg:"Proof pack saved to the order ✓"}); }
        catch { setNote397({msg:"Saved on this device — cloud sync failed (check connection / permissions).",err:true}); }
      }}>Save proof pack to order</button>}
      {note397 && <p className={note397.err ? "err" : "ok"} role={note397.err ? "alert" : "status"}>{note397.msg}</p>}
    </section>
  );
}

/** Guest report entry point (no account needed) + device block list. */
export function ReportBlock({ targetType, targetId, targetName }: {
  targetType: "promoter" | "campaign" | "order" | "other"; targetId: string; targetName: string; // i282 promoter-only, matches report allowlist
}) {
  const { t } = useLang();
  const [blocked, setBlocked] = useState(false); const [blockNote397, setBlockNote397] = useState("");
  useEffect(() => {
    try { setBlocked((JSON.parse(localStorage.getItem("bhuiyan-blocked") || "[]") as string[]).includes(targetId)); } catch { /* fresh */ }
  }, [targetId]);
  function toggleBlock() {
    const cur = JSON.parse(localStorage.getItem("bhuiyan-blocked") || "[]") as string[];
    const next = blocked ? cur.filter((x) => x !== targetId) : [...cur, targetId];
    localStorage.setItem("bhuiyan-blocked", JSON.stringify(next)); setBlocked(!blocked);
    setBlockNote397(blocked ? "Unblocked on this device." : "Blocked on this device — you will not be matched here.");
  }
  const href = `/report?type=${targetType}&target=${encodeURIComponent(targetId)}&name=${encodeURIComponent(targetName)}`;
  return (
    <span style={{ display: "inline-flex", gap: 8, flexWrap: "wrap" }}>
      <Link href={href} className="btn btn-ghost" style={{ padding: "8px 16px", fontSize: 14 }}>🚩 {t("reportThis")}</Link>
      <button className="btn btn-ghost" style={{ padding: "8px 16px", fontSize: 14 }} onClick={toggleBlock} aria-pressed={blocked}>
        {blocked ? "⛔ " + t("blockedLabel") : "⛔ " + t("blockLabel")}</button>
      {blockNote397 && <span role="status" style={{ fontSize: 13 }}>{blockNote397}</span>}
    </span>
  );
}
