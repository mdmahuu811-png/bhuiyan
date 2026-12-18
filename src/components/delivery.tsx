"use client";
// Iteration 17 components: structured revision requests, delivery
// deadline state + extension requests. All copy via i18n (bn/en/hi/ne).
import { useState } from "react";
import { useLang } from "@/lib/i18n";
import { toast } from "@/components/widgets";
import {
  REVISION_REASONS, canRequestRevision, validateRevision, deliveryState,
  validateExtension, type RevisionRequest, type ExtensionRequest,
} from "@/lib/delivery";
import { deadlineLabel95 } from "@/lib/data";

export function RevisionPanel({ status, revisions, onRequest, demo }: {
  status: string;
  revisions: RevisionRequest[];
  onRequest?: (r: RevisionRequest) => Promise<void>;
  demo?: boolean;
}) {
  const { t } = useLang();
  const [reason, setReason] = useState<string>("logo_not_visible");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false); const [status397, setStatus397] = useState<{msg:string;err?:boolean}|null>(null); // i397 inline, toast no-op
  const can = canRequestRevision(status);
  return (
    <div className="panel" style={{ marginBottom: 18 }}>
      <h3>↩ {t("revTitle")} {revisions.length > 0 && <span className="badge gray">{revisions.length}</span>}</h3>
      <p style={{ color: "var(--gray)", fontSize: 14, lineHeight: 1.6 }}>{t("revNote")}</p>
      {revisions.map((r, i) => (
        <div className="row" key={i}>
          <div><b>{t("revReason_" + r.reason)}</b>
            <p style={{ color: "var(--gray)", margin: "4px 0 0", fontSize: 14 }}>{r.note}</p></div>
          <span className="badge gray">{r.at} · {t("revStatus_" + r.status)}</span>
        </div>
      ))}
      {can ? (
        <>
          <div className="field"><label className="lbl" htmlFor="rev-reason">{t("revReasonLabel")}</label>
            <select id="rev-reason" className="input" value={reason} onChange={(e) => setReason(e.target.value)}>
              {REVISION_REASONS.map((r) => <option key={r} value={r}>{t("revReason_" + r)}</option>)}
            </select></div>
          <div className="field"><label className="lbl" htmlFor="rev-note">{t("revNoteLabel")}</label>
            <textarea id="rev-note" className="input" rows={3} value={note} maxLength={500}
              onChange={(e) => setNote(e.target.value)} placeholder={t("revNotePh")} /></div>
          <button className="btn btn-purple" disabled={busy} onClick={async () => {
            const errs = validateRevision(reason, note);
            if (errs.length) { setStatus397({msg:t(errs[0]),err:true}); return; }
            const req: RevisionRequest = {
              reason: reason as RevisionRequest["reason"], note: note.trim(),
              at: new Date().toISOString().slice(0, 10), status: "requested",
            };
            setBusy(true);
            try {
              if (onRequest) await onRequest(req);
              setStatus397({msg:t(demo ? "revDoneDemo" : "revDone")});
              setNote("");
            } catch { setStatus397({msg:t("revFail"),err:true}); } finally { setBusy(false); }
          }}>↩ {t("revSend")}</button>
          {status397 && <p className={status397.err ? "err" : "ok"} role={status397.err ? "alert" : "status"}>{status397.msg}</p>}
        </>
      ) : (
        <p style={{ color: "var(--gray)", fontSize: 14 }}>{t("revNotYet")}</p>
      )}
    </div>
  );
}

export function DeliveryPanel({ dueDate, status, extensions, onExtend, demo }: {
  dueDate?: string;
  status: string;
  extensions: ExtensionRequest[];
  onExtend?: (e: ExtensionRequest) => Promise<void>;
  demo?: boolean;
}) {
  const { t } = useLang();
  const [newDate, setNewDate] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false); const [status397, setStatus397] = useState<{msg:string;err?:boolean}|null>(null);
  const { state, daysLeft } = deliveryState(dueDate, status);
  const badge = state === "overdue" ? "badge amber" : state === "due_soon" ? "badge amber"
    : state === "done" ? "badge green" : "badge gray";
  return (
    <div className="panel" style={{ marginBottom: 18 }}>
      <h3>🗓 {t("delTitle")} <span className={badge}>{t("delState_" + state)}</span></h3>
      <p style={{ color: "var(--gray)", fontSize: 14, lineHeight: 1.6 }}>
        {dueDate ? <>{t("delDue")}: <b>{deadlineLabel95(dueDate)}</b>
          {daysLeft !== null && state !== "done" && <> · {daysLeft >= 0
            ? `${daysLeft} ${t("delDaysLeft")}` : `${-daysLeft} ${t("delDaysOver")}`}</>}<br /></> : null}
        {t("delNote")}
      </p>
      {extensions.map((e, i) => (
        <div className="row" key={i}>
          <div><b>{t("extNewDate")}: {deadlineLabel95(e.newDate)}</b>
            <p style={{ color: "var(--gray)", margin: "4px 0 0", fontSize: 14 }}>{e.reason}</p></div>
          <span className="badge gray">{e.at} · {t("extStatus_" + e.status)}</span>
        </div>
      ))}
      {state !== "done" && (
        <>
          <p style={{ color: "var(--gray)", fontSize: 14 }}>{t("extNote")}</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 12 }}>
            <div className="field"><label className="lbl" htmlFor="ext-date">{t("extNewDate")}</label>
              <input id="ext-date" className="input" type="date" value={newDate}
                onChange={(e) => setNewDate(e.target.value)} /></div>
            <div className="field"><label className="lbl" htmlFor="ext-reason">{t("extReasonLabel")}</label>
              <input id="ext-reason" className="input" value={reason} maxLength={500}
                onChange={(e) => setReason(e.target.value)} placeholder={t("extReasonPh")} /></div>
          </div>
          <button className="btn btn-ghost" disabled={busy} onClick={async () => {
            const errs = validateExtension(newDate, reason);
            if (errs.length) { setStatus397({msg:t(errs[0]),err:true}); return; }
            const req: ExtensionRequest = {
              newDate, reason: reason.trim(),
              at: new Date().toISOString().slice(0, 10), status: "requested",
            };
            setBusy(true);
            try {
              if (onExtend) await onExtend(req);
              setStatus397({msg:t(demo ? "extDoneDemo" : "extDone")});
              setNewDate(""); setReason("");
            } catch { setStatus397({msg:t("extFail"),err:true}); } finally { setBusy(false); }
          }}>🗓 {t("extSend")}</button>
          {status397 && <p className={status397.err ? "err" : "ok"} role={status397.err ? "alert" : "status"}>{status397.msg}</p>}
        </>
      )}
    </div>
  );
}

export function DirectRouteWarning() {
  const { t } = useLang();
  return (
    <div className="err" role="alert" style={{ marginBottom: 18, lineHeight: 1.6 }}>
      ⚠ <b>{t("directWarnTitle")}</b> {t("directWarnNote")}
    </div>
  );
}

const PROOF_KEYS = ["proofStdDay0", "proofStdLogo", "proofStdAd", "proofStdDay3", "proofStdDay7", "proofStdKeepLive"];
export function ProofStandardChecklist() {
  const { t } = useLang();
  const [done, setDone] = useState<Record<string, boolean>>({});
  return (
    <div className="panel" style={{ marginBottom: 18 }}>
      <h3>📋 {t("proofStdTitle")}</h3>
      <p style={{ color: "var(--gray)", fontSize: 14, lineHeight: 1.6 }}>{t("proofStdNote")}</p>
      {PROOF_KEYS.map((k) => (
        <label key={k} style={{ display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 10, lineHeight: 1.6, cursor: "pointer" }}>
          <input type="checkbox" checked={!!done[k]} style={{ marginTop: 4 }}
            onChange={(e) => setDone({ ...done, [k]: e.target.checked })} />
          <span>{t(k)}</span>
        </label>
      ))}
    </div>
  );
}

export function DisputePreview({ amount }: { amount: number }) {
  const { t } = useLang();
  const [verified, setVerified] = useState("");
  const [target, setTarget] = useState("");
  const v = Number(verified) || 0, tg = Number(target) || 0;
  const ratio = tg > 0 ? Math.min(1, Math.max(0, v / tg)) : 0;
  const creator = Math.round(amount * ratio);
  return (
    <div style={{ borderTop: "1px solid var(--line)", paddingTop: 14, marginTop: 14 }}>
      <h4 style={{ margin: "0 0 8px" }}>🧮 {t("dispPrevTitle")}</h4>
      <p style={{ color: "var(--gray)", fontSize: 14, lineHeight: 1.6 }}>{t("dispPrevNote")}</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 12 }}>
        <div className="field"><label className="lbl" htmlFor="dp-v">{t("dispPrevVerified")}</label>
          <input id="dp-v" className="input" type="number" min={0} value={verified} onChange={(e) => setVerified(e.target.value)} placeholder="250000" /></div>
        <div className="field"><label className="lbl" htmlFor="dp-t">{t("dispPrevTarget")}</label>
          <input id="dp-t" className="input" type="number" min={0} value={target} onChange={(e) => setTarget(e.target.value)} placeholder="1000000" /></div>
      </div>
      {tg > 0 && (
        <div className="tiles">
          <div className="tile"><b>{Math.round(ratio * 100)}%</b><span>{t("dispPrevRatio")}</span></div>
          <div className="tile"><b>${creator.toLocaleString("en-US")}</b><span>{t("dispPrevCreator")}</span></div>
          <div className="tile"><b>${(amount - creator).toLocaleString("en-US")}</b><span>{t("dispPrevRefund")}</span></div>
        </div>
      )}
      <p style={{ color: "var(--gray)", fontSize: 13, lineHeight: 1.6 }}>{t("dispSlaNote")}</p>
    </div>
  );
}

import {
  EVIDENCE_LADDER_KEYS, FRAUD_REASON_KEYS, AUTO_APPROVAL_SAFEGUARDS,
  evidenceFingerprint, isDuplicateEvidence, shortfallPreview,
  revisionEscalation, noShowState,
} from "@/lib/evidence";

export function EvidencePanel() {
  const { t } = useLang();
  const [link, setLink] = useState("");
  const [seen, setSeen] = useState<string[]>([]); const [evNote397, setEvNote397] = useState("");
  const fp = link.trim() ? evidenceFingerprint(link) : "";
  const dup = isDuplicateEvidence(link, seen);
  return (
    <div className="panel" style={{ marginBottom: 18 }}>
      <h3>🔎 {t("evTitle")}</h3>
      <p style={{ color: "var(--gray)", fontSize: 14, lineHeight: 1.6 }}>{t("evNote")}</p>
      <ol style={{ color: "var(--gray)", fontSize: 14, lineHeight: 1.8, paddingLeft: 20 }}>
        {EVIDENCE_LADDER_KEYS.map((k) => <li key={k}>{t(k)}</li>)}
      </ol>
      <div className="field"><label className="lbl" htmlFor="ev-link">{t("evDupLabel")}</label>
        <input id="ev-link" className="input" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://…" /></div>
      {fp && <p style={{ fontSize: 13, color: dup ? "#b45309" : "var(--gray)" }} role="status">
        {t("evFingerprint")}: <code>{fp}</code> — {dup ? t("evDuplicate") : t("evNotDuplicate")}</p>}
      <button className="btn btn-ghost" disabled={!fp || dup}
        onClick={() => { setSeen([...seen, fp]); setEvNote397(t("evRecorded")); }}>{t("evRecord")}</button>
      {evNote397 && <p className="ok" role="status">{evNote397}</p>}
      <h4 style={{ margin: "18px 0 6px" }}>🚩 {t("fraudTitle")}</h4>
      <p style={{ color: "var(--gray)", fontSize: 14, lineHeight: 1.6 }}>{t("fraudNote")}</p>
      <ul style={{ color: "var(--gray)", fontSize: 14, lineHeight: 1.8, paddingLeft: 20 }}>
        {FRAUD_REASON_KEYS.map((k) => <li key={k}>{t(k)}</li>)}
      </ul>
    </div>
  );
}

export function CountedViewsPanel({ amount }: { amount: number }) {
  const { t } = useLang();
  const [counted, setCounted] = useState("");
  const [target, setTarget] = useState("");
  const c = Number(counted) || 0, tg = Number(target) || 0;
  const p = shortfallPreview(amount, c, tg);
  return (
    <div className="panel" style={{ marginBottom: 18 }}>
      <h3>🧮 {t("countedTitle")}</h3>
      <p style={{ color: "var(--gray)", fontSize: 14, lineHeight: 1.6 }}>{t("countedFormula")}</p>
      <p style={{ color: "var(--gray)", fontSize: 14, lineHeight: 1.6 }}>{t("shortfallNote")}</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 12 }}>
        <div className="field"><label className="lbl" htmlFor="cv-c">{t("countedViews")}</label>
          <input id="cv-c" className="input" type="number" min={0} value={counted} onChange={(e) => setCounted(e.target.value)} placeholder="800000" /></div>
        <div className="field"><label className="lbl" htmlFor="cv-t">{t("dispPrevTarget")}</label>
          <input id="cv-t" className="input" type="number" min={0} value={target} onChange={(e) => setTarget(e.target.value)} placeholder="1000000" /></div>
      </div>
      {tg > 0 && (
        <div className="tiles">
          <div className="tile"><b>{Math.round(p.ratio * 100)}%</b><span>{t("dispPrevRatio")}</span></div>
          <div className="tile"><b>${p.creatorPreview.toLocaleString("en-US")}</b><span>{t("dispPrevCreator")}</span></div>
          <div className="tile"><b>${p.refundPreview.toLocaleString("en-US")}</b><span>{t("dispPrevRefund")}</span></div>
          {p.overDelivered && <div className="tile"><b>+{p.overViews.toLocaleString("en-US")}</b><span>{t("overViews")}</span></div>}
        </div>
      )}
    </div>
  );
}

export function AutoApprovalPanel() {
  const { t } = useLang();
  return (
    <div className="panel" style={{ marginBottom: 18 }}>
      <h3>⏱ {t("autoTitle")} <span className="badge amber">{t("previewOnly")}</span></h3>
      <p style={{ color: "var(--gray)", fontSize: 14, lineHeight: 1.6 }}>{t("autoNote")}</p>
      <ul style={{ color: "var(--gray)", fontSize: 14, lineHeight: 1.8, paddingLeft: 20 }}>
        {AUTO_APPROVAL_SAFEGUARDS.map((k) => <li key={k}>{t(k)}</li>)}
      </ul>
      <p style={{ color: "var(--gray)", fontSize: 14, lineHeight: 1.6 }}>{t("keepLiveNote")}</p>
    </div>
  );
}

export function RevisionEscalationNote({ used, included }: { used: number; included: number }) {
  const { t } = useLang();
  const state = revisionEscalation(used, included);
  return (
    <p style={{ color: "var(--gray)", fontSize: 14, lineHeight: 1.6 }} role="status">
      {t("revEsc_" + state)} {t("revEscNote")}
    </p>
  );
}

export function NoShowNote({ status, dueDate, hasProof }: { status: string; dueDate?: string; hasProof: boolean }) {
  const { t } = useLang();
  if (noShowState(status, dueDate, hasProof) !== "no_show") return null;
  return (
    <div className="err" role="alert" style={{ marginBottom: 18, lineHeight: 1.6 }}>
      ⚠ <b>{t("noShowTitle")}</b> {t("noShowNote")}
    </div>
  );
}
