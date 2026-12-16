"use client";
// Iteration 20 panels — render from src/lib/ops20.ts only. Preview/spec.
import { useState } from "react";
import { useLang } from "@/lib/i18n";
import { SLICE_A20, SLICE_B20, GROK20, CAMPAIGN_STATES20, DISPUTE_CODES20, REMEDIATION20, DUCK_PRICING20, GROK_COLD20, disputeRef } from "@/lib/ops20";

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

export function SliceAB20Panel() {
  const { t } = useLang();
  return (
    <Panel title={`🧪 ${t("sliceAB20Title")}`} badge={t("previewLbl")}>
      <H>Slice A — parity, rails, fixtures, locales, consent, deletion</H>
      <Bullets items={SLICE_A20} />
      <H>Slice B — auth, RBAC/IDOR, dual control, KYC, upload, masking</H>
      <Bullets items={SLICE_B20} />
      <p style={small}>Evidence previews only — spec-complete ≠ build-verified. All rails displayed with fencing; hi/ne enabled; 38 owner decisions open.</p>
    </Panel>
  );
}

export function Grok20Panel() {
  const { t } = useLang();
  return (
    <Panel title={`🛡️ ${t("grok20Title")}`} badge={t("previewLbl")}>
      <Bullets items={GROK20} />
      <p style={small}>No money movement, no native binary, no paid ranking in Iteration 20. Owner defaults (SLA lengths, thresholds) stay open.</p>
    </Panel>
  );
}

export function StatesDispute20Panel() {
  const { t } = useLang();
  const [seed, setSeed] = useState("");
  return (
    <Panel title={`🔀 ${t("states20Title")}`} badge={t("previewLbl")}>
      <H>Campaign / application / order state machines</H>
      <Bullets items={CAMPAIGN_STATES20} />
      <H>Dispute codes (plain-language taxonomy)</H>
      <Bullets items={DISPUTE_CODES20} />
      <H>Sample dispute reference (preview)</H>
      <input className="input" value={seed} onChange={(e) => setSeed(e.target.value)} aria-label="Order reference seed" placeholder="Type an order id…" style={{ maxWidth: 320 }} />
      <p style={gray} role="status">Reference: <b>{disputeRef(seed)}</b> — sample format only, opens no real dispute and freezes no money.</p>
    </Panel>
  );
}

export function Remediation20Panel() {
  const { t } = useLang();
  return (
    <Panel title={`🧭 ${t("remediation20Title")}`} badge={t("previewLbl")}>
      <Bullets items={REMEDIATION20} />
      <H>Duck pricing P0 — examples vs live terms, fee base, eligible views, advance reconciliation</H>
      <Bullets items={DUCK_PRICING20} />
      <H>Grok — cold-start/waitlist, contact masking + break-glass, ownership expiry, evidence hash, brand verification</H>
      <Bullets items={GROK_COLD20} />
      <p style={small}>0/8 must-fix closed until evidence exists. Preview GO / Pilot conditional / RealMoney NO-GO; rails displayed; no lock.</p>
    </Panel>
  );
}
