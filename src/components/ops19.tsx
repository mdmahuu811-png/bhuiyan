"use client";
// Iteration 19 panels — render from src/lib/ops19.ts only. Preview/spec.
import { useState } from "react";
import { useLang } from "@/lib/i18n";
import {
  ENTERPRISE, REGIONAL, YEAR2, SLICE_C, STATE_MACHINE_NOTES, TRANSITIONS,
  canTransition, proofFingerprint, PROOF_HASH_NOTE, applyLedger, LEDGER_C,
  OPS_QUEUES, ANALYTICS_C, NOTIFY_C, SLICE_D, SLICE_E, AUDIT19_NOTES, LANG_INVENTORY, ADVERSARIAL19, DEMO_GOVERNANCE, fxDisplay, type Machine, type LedgerEntry,
} from "@/lib/ops19";

const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const small = { ...gray, fontSize: 13 } as const;
function Panel({ title, badge, children }: { title: string; badge?: string; children: React.ReactNode }) {
  return (
    <section className="panel" aria-label={title} style={{ marginBottom: 18 }}>
      <h3>{badge ? title.replace(/\s*[-—·(]?\s*(preview|প্রিভিউ|पूर्वावलोकन)\)?\s*$/i, "") : title} {badge && <span className="badge gray">{badge}</span>}</h3>
      {children}
    </section>
  );
}
const Bullets = ({ items }: { items: readonly string[] }) => (
  <ul style={{ ...gray, paddingLeft: 20, margin: "8px 0" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>
);
const H = ({ children }: { children: string }) => (
  <p style={{ ...gray, fontWeight: 700, marginBottom: 4 }}>{children}</p>
);

export function EnterprisePanel() {
  const { t } = useLang();
  return (
    <Panel title={`🏢 ${t("enterpriseTitle")}`} badge={t("previewLbl")}>
      <Bullets items={ENTERPRISE} />
    </Panel>
  );
}

export function RegionalPanel() {
  const { t } = useLang();
  const [amt, setAmt] = useState("20000");
  const [rate, setRate] = useState("");
  const fx = fxDisplay(Number(amt) || 0, Number(rate) || 0);
  return (
    <Panel title={`🌏 ${t("regionalTitle")}`} badge={t("previewLbl")}>
      <Bullets items={REGIONAL} />
      <H>Display-currency estimate (your own rate)</H>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <input className="input" type="number" min={0} value={amt} onChange={(e) => setAmt(e.target.value)} aria-label="Amount in dollar" style={{ width: 160 }} />
        <input className="input" type="number" min={0} step="any" value={rate} onChange={(e) => setRate(e.target.value)} aria-label="Your rate per dollar" placeholder="rate per $0" style={{ width: 160 }} />
      </div>
      <p style={gray} role="status">{fx.converted ? `≈ ${fx.converted.toLocaleString("en-US")} (display only). ` : ""}{fx.note}</p>
    </Panel>
  );
}

export function Year2Panel() {
  const { t } = useLang();
  return (
    <Panel title={`📈 ${t("year2Title")}`} badge={t("previewLbl")}>
      <Bullets items={YEAR2} />
    </Panel>
  );
}

export function SliceCPanel() {
  const { t } = useLang();
  const [machine, setMachine] = useState<Machine>("campaign");
  const states = Object.keys(TRANSITIONS[machine]);
  const [from, setFrom] = useState("expired");
  const [to, setTo] = useState("funded_active");
  const verdict = canTransition(machine, states.includes(from) ? from : states[0], to);
  const [url, setUrl] = useState("");
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [ledgerNote, setLedgerNote] = useState("Apply the same payout key twice — the replay must be a no-op.");
  const demoKey = "payout_demo_001";
  const apply = () => {
    const r = applyLedger(entries, { key: demoKey, kind: "payout", amount: 42 });
    setEntries(r.entries); setLedgerNote(r.note);
  };
  return (
    <Panel title={`⚙️ ${t("sliceCTitle")}`} badge={t("previewLbl")}>
      <Bullets items={SLICE_C} />
      <H>State-machine checker (illegal jumps rejected)</H>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <select className="input" value={machine} aria-label="State machine"
          onChange={(e) => { const m = e.target.value as Machine; setMachine(m); const s = Object.keys(TRANSITIONS[m]); setFrom(s[0]); setTo(s[1] ?? s[0]); }} style={{ width: 150 }}>
          {(Object.keys(TRANSITIONS) as Machine[]).map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
        <select className="input" value={states.includes(from) ? from : states[0]} aria-label="From state" onChange={(e) => setFrom(e.target.value)} style={{ width: 190 }}>
          {states.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="input" value={to} aria-label="To state" onChange={(e) => setTo(e.target.value)} style={{ width: 190 }}>
          {states.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <p style={gray} role="status">{verdict.ok ? "✔ " : "✖ "}{verdict.note}</p>
      <Bullets items={STATE_MACHINE_NOTES} />
      <H>Proof fingerprint (recycled-proof flag)</H>
      <input className="input" value={url} onChange={(e) => setUrl(e.target.value)} aria-label="Proof post URL" placeholder="Paste a proof post URL…" style={{ maxWidth: 460 }} />
      <p style={gray} role="status">{url.trim() ? `Fingerprint: ${proofFingerprint("facebook", url, "")} — same URL always gives the same fingerprint. ` : ""}{PROOF_HASH_NOTE}</p>
      <H>Ledger idempotency (replay = no-op)</H>
      <button className="btn btn-ghost" style={{ padding: "8px 16px", fontSize: 14 }} onClick={apply}>
        Apply payout $42 · key {demoKey} ({entries.length} applied)
      </button>
      <p style={gray} role="status">{ledgerNote}</p>
      <Bullets items={LEDGER_C} />
      <H>Ops queues</H><Bullets items={OPS_QUEUES} />
      <H>Analytics (consent-gated)</H><Bullets items={ANALYTICS_C} />
      <H>Notifications & messaging guard</H><Bullets items={NOTIFY_C} />
      <p style={small}>Preview GO / Pilot conditional / RealMoney NO-GO. All rails displayed with fencing; 38 owner decisions open; no lock, no live money.</p>
    </Panel>
  );
}

export function SliceDEPanel() {
  const { t } = useLang();
  return (
    <Panel title={`🚦 ${t("sliceDETitle")}`} badge={t("previewLbl")}>
      <H>Slice D — closed pilot (caps owner-open)</H><Bullets items={SLICE_D} />
      <H>Slice E — real-money gate (NO-GO stands)</H><Bullets items={SLICE_E} />
      <H>Audit honesty</H><Bullets items={AUDIT19_NOTES} />
      <H>Language coverage inventory (mixed surfaces named)</H><Bullets items={LANG_INVENTORY} />
      <H>Adversarial honesty</H><Bullets items={ADVERSARIAL19} />
      <H>Demo governance + claims register</H><Bullets items={DEMO_GOVERNANCE} />
      <p style={small}>All rails displayed with fencing; owner caps/decisions open; real-money NO-GO.</p>
    </Panel>
  );
}
