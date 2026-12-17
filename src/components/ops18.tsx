"use client";
// Iteration 18 shared panels — render from src/lib/ops18.ts only.
import { useState } from "react";
import { useLang } from "@/lib/i18n";
import {
  RAILS, RAIL_FENCE, TAX_FEE_NOTE, INVOICE_LINES, PAYOUT_STATES, PAYOUT_BATCH_NOTE,
  REFUND_ORIGINAL_NOTE, CHARGEBACK_NOTE, PRO_BILLING_NOTE, PRO_RENEWAL_STATES,
  DIRECT_WAIVER, SELF_DEALING_NOTE, ROLE_MODEL_NOTE, passwordStrength, PASSWORD_NOTE,
  VERIFY_STEPS, VERIF_MACHINE, KYC_RETENTION_NOTE, MATCH_FACTORS, MATCH_NOTE,
  SLOT_RACE_NOTE, APPLY_GUARD_NOTE, APPLICATION_STATES, PER_SLOT_NOTE,
  PRICE_MASKING_NOTE, STATE_GUARDS, ASSET_LOCK_NOTE, CONTACT_LEAK_NOTE,
  COUNTED_DEDUCTIONS, ADMIN_QUEUES, RBAC_ROLES, RBAC_NOTE, DUAL_CONTROL_NOTE,
  AUDIT_NOTE, FEATURE_FLAGS, FLAGS_NOTE, STRIKES_NOTE, SLA_NOTE, LAUNCH_CHECKLIST,
  FUNNEL_DEFS, ANALYTICS_NOTE, ALERTS_NOTE, INCIDENT_NOTE, PLAN_30, SUPPORT_MACROS,
  REFERRAL_GUARDS, LEGAL_LANG_NOTE, A11Y_NOTE, SEO_NOTE, SEO_CHECKS, GO_NO_GO, HYPERCARE, FINANCE_PREVIEW, LOGO_SELF_CHECK, DISPUTE_TIMELINE, STATE_GUARDS2, PLATFORM_VIEW_DEFS, IP_TAKEDOWN_NOTE, LOCALE_OVERFLOW_NOTE, milestonePreview, GROWTH_PREVIEW, IMPL_PREVIEW, JOURNEYS, ACCEPTANCE, GATES, RISK_REGISTER, COPY_STRINGS, COHORT_PREVIEW, OPS_CADENCE, SCORECARD, DO_NOT_BUILD, STRIDE_PREVIEW, COUNSEL_INVENTORY, PHASE2_PREVIEW, UX_SYSTEM, ARCH_OPTIONS, MEASUREMENT, BACKLOG_BL, SLICE_A, OAUTH_FRAUD, SLICE_B,
} from "@/lib/ops18";

const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const small = { ...gray, fontSize: 13 } as const;
function Panel({ title, badge, children }: { title: string; badge?: string; children: React.ReactNode }) {
  return (
    <section className="panel" aria-label={title} style={{ marginBottom: 18 }}>
      <h3>{badge ? title.replace(/\s*[-—·(]?\s*(preview|প্রিভিউ|पूर्वावलोकन)\)?\s*$/i, "") : title}{badge ? <>{" "}<span className="badge gray">{badge}</span></> : null}</h3>
      {children}
    </section>
  );
}
const Rows = ({ rows }: { rows: [string, string][] }) => (
  <>{rows.map(([k, v]) => (
    <div className="row" key={k}><span style={{ fontWeight: 700 }}>{k}</span>
      <span style={{ textAlign: "right", maxWidth: "68%", color: "var(--gray)" }}>{v}</span></div>
  ))}</>
);
const Bullets = ({ items }: { items: readonly string[] }) => (
  <ul style={{ ...gray, paddingLeft: 20, margin: "8px 0" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>
);

/** All rails displayed; display ≠ enablement, manual-review fencing. */
export function RailFencingPanel() {
  const { t } = useLang();
  return (
    <Panel title={`💳 ${t("railsTitle")}`} badge={t("previewLbl")}>
      <Rows rows={RAILS.map((r) => [`${r.name} · ${r.group}`,
        `${r.state === "manual_review" ? t("railManual") : t("railConfirm")} — ${r.note}`])} />
      <p style={small}>{RAIL_FENCE}</p>
    </Panel>
  );
}
export function RailNoteFor({ method }: { method: string }) {
  const { t } = useLang();
  const r = RAILS.find((x) => x.name === method);
  if (!r) return null;
  return <p style={small} role="status">{r.state === "manual_review" ? "🖐 " + t("railManual") : "✔ " + t("railConfirm")} — {r.note}</p>;
}
export function FeeTaxPanel() {
  const { t } = useLang();
  return (
    <Panel title={`🧾 ${t("feeTaxTitle")}`} badge={t("previewLbl")}>
      <p style={gray}>{TAX_FEE_NOTE}</p>
      <Bullets items={INVOICE_LINES} />
    </Panel>
  );
}
export function PayoutStatesPanel() {
  const { t } = useLang();
  return (
    <Panel title={`🏦 ${t("payoutStatesTitle")}`} badge={t("previewLbl")}>
      <p style={gray}>{PAYOUT_BATCH_NOTE}</p>
      <Rows rows={PAYOUT_STATES.map((s) => [s.label, s.note])} />
      <p style={small}>{REFUND_ORIGINAL_NOTE}</p>
      <p style={small}>{CHARGEBACK_NOTE}</p>
    </Panel>
  );
}
export function ProBillingPanel() {
  const { t } = useLang();
  return (
    <Panel title={`⭐ ${t("proBillingTitle")}`} badge={t("previewLbl")}>
      <p style={gray}>{PRO_BILLING_NOTE}</p>
      <Bullets items={PRO_RENEWAL_STATES} />
    </Panel>
  );
}
export function DirectWaiverNote() {
  const { t } = useLang();
  return <div className="err" role="status" style={{ marginBottom: 18 }}>⚠ <b>{t("directWaiverTitle")}:</b> {DIRECT_WAIVER}</div>;
}
export function IdentityPanel() {
  const { t } = useLang();
  return (
    <Panel title={`🪪 ${t("identityTitle")}`} badge={t("previewLbl")}>
      <p style={gray}>{SELF_DEALING_NOTE}</p>
      <p style={gray}>{ROLE_MODEL_NOTE}</p>
      <Rows rows={VERIFY_STEPS.map((s) => [s.label, s.note])} />
      <p style={{ ...gray, fontWeight: 700, marginBottom: 4 }}>{t("verifMachineTitle")}</p>
      <Bullets items={VERIF_MACHINE} />
      <p style={small}>{KYC_RETENTION_NOTE}</p>
      <p style={small}>{LEGAL_LANG_NOTE}</p>
    </Panel>
  );
}
export function PasswordMeter({ pw }: { pw: string }) {
  const { t } = useLang();
  if (!pw) return null;
  const s = passwordStrength(pw);
  return (
    <div aria-live="polite" style={{ marginTop: 8 }}>
      <div className="progress" role="progressbar" aria-valuenow={s.score} aria-valuemin={0} aria-valuemax={3} aria-label={t("pwStrength")}>
        <i style={{ width: `${(s.score / 3) * 100}%` }} />
      </div>
      <small style={small}>{t("pwStrength")}: <b>{s.label}</b>. {PASSWORD_NOTE}</small>
    </div>
  );
}
export function MatchHonestyPanel({ signedIn }: { signedIn: boolean }) {
  const { t } = useLang();
  return (
    <Panel title={`🎯 ${t("matchTitle")}`} badge={signedIn ? t("estimateLbl") : t("eligibilityLbl")}>
      <p style={gray}>{MATCH_NOTE}</p>
      <Bullets items={MATCH_FACTORS} />
      <p style={small}>{SLOT_RACE_NOTE}</p>
      <p style={small}>{APPLY_GUARD_NOTE}</p>
      <p style={small}>{PER_SLOT_NOTE}</p>
      <Bullets items={APPLICATION_STATES} />
    </Panel>
  );
}
export function OrderGuardsPanel() {
  const { t } = useLang();
  return (
    <Panel title={`🔐 ${t("orderGuardsTitle")}`} badge={t("previewLbl")}>
      <p style={gray}>{PRICE_MASKING_NOTE}</p>
      <Bullets items={STATE_GUARDS} />
      <p style={small}>{ASSET_LOCK_NOTE}</p>
      <p style={small}>{CONTACT_LEAK_NOTE}</p>
      <p style={{ ...gray, fontWeight: 700, marginBottom: 4 }}>{t("countedDeductionsTitle")}</p>
      <Bullets items={COUNTED_DEDUCTIONS} />
    </Panel>
  );
}
export function AdminOpsPanel() {
  const { t } = useLang();
  return (
    <>
      <Panel title={`🗂 ${t("adminQueuesTitle")}`} badge={t("previewLbl")}>
        <Rows rows={ADMIN_QUEUES.map((q) => [q.label, q.check])} />
        <p style={small}>{SLA_NOTE}</p>
      </Panel>
      <Panel title={`👥 ${t("rbacTitle")}`} badge={t("previewLbl")}>
        <Rows rows={RBAC_ROLES.map((r) => [r.role, `Can: ${r.can}. Cannot: ${r.cannot}.`])} />
        <p style={small}>{RBAC_NOTE}</p>
        <p style={small}>{DUAL_CONTROL_NOTE}</p>
        <p style={small}>{AUDIT_NOTE}</p>
      </Panel>
      <Panel title={`🚩 ${t("flagsTitle")}`} badge={t("previewLbl")}>
        <Rows rows={FEATURE_FLAGS.map((f) => [f.label, f.state])} />
        <p style={small}>{FLAGS_NOTE}</p>
        <p style={small}>{STRIKES_NOTE}</p>
      </Panel>
    </>
  );
}
export function LaunchPanel() {
  const { t } = useLang();
  const done = 0; // i286 no item is evidenced done on this public page
  return (
    <>
      <Panel title={`🚀 ${t("launchTitle")}`} badge={`${done}/${LAUNCH_CHECKLIST.length}`}>
        {LAUNCH_CHECKLIST.map((item) => (
          <label key={item} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "8px 0", lineHeight: 1.6 }}>
            <input type="checkbox" checked={false} disabled aria-label="Owner launch checklist item — read only on this public page"
              style={{ width: 20, height: 20, marginTop: 2 }} />{/* i286 public page cannot tick the owner checklist; 0/8 stays honest */}
            <span>{item}</span>
          </label>
        ))}
        <p style={small}>{t("launchNote")}</p>
      </Panel>
      <Panel title={`📊 ${t("analyticsTitle")}`} badge={t("previewLbl")}>
        <Rows rows={FUNNEL_DEFS.map((f) => [f.step, f.def])} />
        <p style={small}>{ANALYTICS_NOTE}</p>
        <p style={small}>{ALERTS_NOTE}</p>
      </Panel>
      <Panel title={`🛟 ${t("incidentTitle")}`} badge={t("previewLbl")}>
        <p style={gray}>{INCIDENT_NOTE}</p>
        <p style={{ ...gray, fontWeight: 700, marginBottom: 4 }}>{t("plan30Title")}</p>
        <Bullets items={PLAN_30} />
        <p style={small}>{A11Y_NOTE}</p>
      </Panel>
    </>
  );
}
export function SupportMacrosPanel() {
  const { t } = useLang();
  const [lang2, setLang2] = useState<"en" | "bn">("en");
  return (
    <Panel title={`💬 ${t("macrosTitle")}`} badge={t("previewLbl")}>
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        {(["en", "bn"] as const).map((l) => (
          <button key={l} className={`pay ${lang2 === l ? "on" : ""}`} aria-pressed={lang2 === l}
            onClick={() => setLang2(l)}>{l === "bn" ? "বাংলা" : "English"}</button>
        ))}
      </div>
      {SUPPORT_MACROS.map((m) => (
        <div className="row" key={m.id}><span style={{ fontWeight: 700 }}>{m.id}</span>
          <span style={{ textAlign: "right", maxWidth: "72%", color: "var(--gray)", lineHeight: 1.6 }}>{m[lang2]}</span></div>
      ))}
      <p style={small}>{SLA_NOTE} {t("csatNote")}</p>
    </Panel>
  );
}
export function ReferralGuardsPanel() {
  const { t } = useLang();
  return (
    <Panel title={`🛡 ${t("referralGuardsTitle")}`} badge={t("previewLbl")}>
      <p style={gray}>{REFERRAL_GUARDS}</p>
    </Panel>
  );
}

export function SeoPanel() {
  const { t } = useLang();
  return (
    <Panel title={`🔎 ${t("seoTitle")}`} badge={t("previewLbl")}>
      <p style={gray}>{SEO_NOTE}</p>
      <Bullets items={SEO_CHECKS} />
    </Panel>
  );
}

export function GoNoGoPanel() {
  const { t } = useLang();
  return (
    <>
      <Panel title={`🚦 ${t("goNoGoTitle")}`} badge={t("previewLbl")}>
        <div className="err" role="status" style={{ marginBottom: 12 }}>{GO_NO_GO.verdict}</div>
        <p style={{ ...gray, fontWeight: 700, marginBottom: 4 }}>Must-fix before real money</p>
        <Bullets items={GO_NO_GO.must} />
        <p style={{ ...gray, fontWeight: 700, marginBottom: 4 }}>Should-fix</p>
        <Bullets items={GO_NO_GO.should} />
        <p style={{ ...gray, fontWeight: 700, marginBottom: 4 }}>Defer</p>
        <Bullets items={GO_NO_GO.defer} />
        <p style={small}>{LOCALE_OVERFLOW_NOTE}</p>
      </Panel>
      <Panel title={`🩺 ${t("hypercareTitle")}`} badge={t("previewLbl")}>
        <Bullets items={HYPERCARE} />
      </Panel>
      <Panel title={`📒 ${t("financeTitle")}`} badge={t("previewLbl")}>
        <Bullets items={FINANCE_PREVIEW} />
      </Panel>
    </>
  );
}
export function ProofExtrasPanel() {
  const { t } = useLang();
  const [target, setTarget] = useState("1000000");
  const [counted, setCounted] = useState("750000");
  const [amount, setAmount] = useState("10000");
  const m = milestonePreview(+target || 0, +counted || 0, +amount || 0);
  return (
    <Panel title={`🎯 ${t("proofExtrasTitle")}`} badge={t("previewLbl")}>
      <p style={{ ...gray, fontWeight: 700, marginBottom: 4 }}>Logo visibility self-check</p>
      <Bullets items={LOGO_SELF_CHECK} />
      <p style={{ ...gray, fontWeight: 700, marginBottom: 4 }}>View-milestone / pro-rata preview calculator</p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <input className="input" type="number" min={0} value={target} onChange={(e) => setTarget(e.target.value)} aria-label="Target views" style={{ width: 160 }} />
        <input className="input" type="number" min={0} value={counted} onChange={(e) => setCounted(e.target.value)} aria-label="Counted views" style={{ width: 160 }} />
        <input className="input" type="number" min={0} value={amount} onChange={(e) => setAmount(e.target.value)} aria-label="Order amount in dollar" style={{ width: 160 }} />
      </div>
      <p style={gray}>{m.pct}% of target · illustrative pro-rata ${m.proRata.toLocaleString("en-US")}. {m.note}</p>
      <p style={{ ...gray, fontWeight: 700, marginBottom: 4 }}>Dispute evidence timeline</p>
      <Bullets items={DISPUTE_TIMELINE} />
      <p style={{ ...gray, fontWeight: 700, marginBottom: 4 }}>State-machine guards</p>
      <Bullets items={STATE_GUARDS2} />
      <p style={{ ...gray, fontWeight: 700, marginBottom: 4 }}>Per-platform view definitions</p>
      <Bullets items={PLATFORM_VIEW_DEFS} />
      <p style={small}>{IP_TAKEDOWN_NOTE}</p>
    </Panel>
  );
}

export function GrowthImplPanel() {
  const { t } = useLang();
  return (
    <Panel title={`🌱 ${t("growthImplTitle")}`} badge={t("previewLbl")}>
      <Bullets items={GROWTH_PREVIEW} />
      <Bullets items={IMPL_PREVIEW} />
    </Panel>
  );
}

export function ConsolidationPanel() {
  const { t } = useLang();
  const blocks: [string, readonly string[]][] = [
    ["8 role journeys", JOURNEYS], ["Acceptance AC-01..10", ACCEPTANCE],
    ["Preview / Pilot / RealMoney gates", GATES], ["Risk register", RISK_REGISTER],
    ["Copy strings", COPY_STRINGS], ["Controlled cohort", COHORT_PREVIEW],
    ["Ops cadence + runbooks", OPS_CADENCE], ["Scorecard + roadmap", SCORECARD],
    ["Do-not-build-yet", DO_NOT_BUILD], ["STRIDE security preview", STRIDE_PREVIEW],
    ["Phase-2 requests/messaging/finance", PHASE2_PREVIEW], ["UX system", UX_SYSTEM],
    ["Architecture options (none locked)", ARCH_OPTIONS], ["Measurement", MEASUREMENT],
    ["Backlog BL01-12 + RAID", BACKLOG_BL], ["Slice A01-10", SLICE_A],
    ["OAuth ownership + fraud review", OAUTH_FRAUD], ["Slice B01-10", SLICE_B],
  ];
  return (
    <Panel title={`🧭 ${t("consolidationTitle")}`} badge={t("previewLbl")}>
      {blocks.map(([h, items]) => (
        <div key={h}><p style={{ ...gray, fontWeight: 700, marginBottom: 4 }}>{h}</p><Bullets items={items} /></div>
      ))}
      <p style={small}>{COUNSEL_INVENTORY}</p>
    </Panel>
  );
}
