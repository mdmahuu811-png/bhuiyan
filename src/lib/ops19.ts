// Iteration 19 — Qwen C6R5 (enterprise/regional/Year-2) + Gemini Slice C
// (state machines, proofHash, ledger idempotency, reconciliation, ops
// queues, analytics, notifications). ALL preview/spec: nothing here moves
// real money, locks an owner decision, or removes a payment rail. All rails
// (bKash/Nagad/Rocket/Upay/Bank/Card/Binance/OKX/UPI) stay displayed with
// fencing only. 38 owner decisions remain open.

// ---------- Enterprise / team / API (Qwen C6R5) ----------
export const ENTERPRISE = [
  "Team workspaces preview: agency/brand workspace with owner, manager, member, viewer roles — least privilege, invites expire, removal revokes access immediately",
  "Approval chains preview: campaign launch / budget change / payout request can require a second approver (preparer ≠ approver, same dual-control rule as admin finance)",
  "Bulk operations preview: bulk shortlist, bulk message template, bulk export — every bulk action lists affected rows first and is audit-logged; no bulk payout without dual control",
  "White-label preview: own logo/colour on brand-facing pages only; platform name, terms and payment fencing can never be white-labelled away (owner call)",
  "Agency API preview: API keys with scopes (read campaigns / read orders / create draft), rate limits, webhook signatures + replay window; keys shown once, rotatable, revocable; no API path bypasses verification, held-payment or dispute rules",
  "SLA/support tiers preview: response-time aims per tier are internal targets, not guarantees, until staffing/budget owner decision",
  "Packaging options only: per-seat vs flat workspace vs usage — no enterprise price locked, no checkout for it in preview",
  "Concentration guardrail: one enterprise client must never control ranking, verification or dispute outcomes; anti-pay ranking stands",
] as const;

// ---------- Regional expansion UI prep (Qwen C6R5) ----------
export const REGIONAL = [
  "Multi-currency display preview: amounts always settle in the order currency; other-currency figures are display estimates at a user-entered rate, labelled estimate, never a quote",
  "FX disclosure: rate source + timestamp shown beside any converted figure; spread/fees owner-open, never hidden inside the rate",
  "Languages bn/en/hi/ne stay enabled everywhere; hi/ne legal text remains preview until certified translation (owner/counsel), never silently disabled",
  "Rail fencing by region/eligibility: every rail stays displayed (BD rails + Binance/OKX + India UPI-type); availability, limits and manual-review labels vary, removal never",
  "Tax variants preview: VAT/TDS/GST labels per country are placeholders for counsel — no tax rate invented or applied in preview",
  "Formats: timezone, date and number formats follow the viewer's locale; money always shows its currency code, never a bare number",
  "SEO: hreflang bn-BD/en/hi-IN/ne-NP; campaign indexation owner-open, private/expired campaigns guarded regardless",
] as const;
/** Display-only conversion at a user-entered rate. No rate is invented. */
export function fxDisplay(amount: number, ratePerUnit: number) {
  if (!(amount > 0) || !(ratePerUnit > 0))
    return { converted: 0, note: "Enter an amount and your own rate — no live rate is fetched or promised in preview." };
  return {
    converted: Math.round(amount * ratePerUnit * 100) / 100,
    note: "Display estimate at your entered rate only. Settlement stays in the order currency; FX spread/fees are owner-open and never hidden in the rate.",
  };
}

// ---------- Year-2 roadmap tracking (Qwen C6R5) ----------
export const YEAR2 = [
  "Quarterly KPI dashboard preview: funnel (signup→verified→first order), liquidity per platform×category×district, finance (held/released/refunded), fraud flags, support SLA — definitions written before numbers are reported",
  "Hiring triggers preview: queue age / dispute volume / verification backlog thresholds propose a hire; thresholds and budget are owner decisions, dashboard never auto-hires",
  "Tech-debt + scaling metrics: p95 page load on low-end Android, Firestore reads per order, job DLQ depth, infra cost per completed order",
  "Experiment backlog with guardrails: hypothesis, primary metric, guardrail metric, kill threshold written before launch; SRM check before reading results",
  "Decision gates each quarter: re-confirm the 38 open decisions still open or record the owner's call with date — silence never counts as a decision",
  "Demo data is excluded from every Year-2 metric; sample rows can never inflate a KPI",
] as const;

// ---------- Gemini Slice C: state machines ----------
export type Machine = "campaign" | "proof" | "wallet" | "dispute";
export const TRANSITIONS: Record<Machine, Record<string, string[]>> = {
  campaign: {
    draft: ["pending_brand_review", "cancelled"],
    pending_brand_review: ["funded_active", "draft", "cancelled"],
    funded_active: ["paused", "completed", "expired"],
    paused: ["funded_active", "cancelled", "expired"],
    completed: [], cancelled: [], expired: [],
  },
  proof: {
    submitted: ["under_review"],
    under_review: ["approved_counted", "partially_counted", "rejected", "disputed"],
    approved_counted: ["disputed"],
    partially_counted: ["disputed"],
    rejected: ["submitted", "disputed"],
    disputed: ["resolved"],
    resolved: [],
  },
  wallet: {
    available_zero: ["available_funded"],
    available_funded: ["hold_pending_proof", "dispute_hold", "payout_queued"],
    hold_pending_proof: ["available_funded", "dispute_hold"],
    dispute_hold: ["available_funded"],
    payout_queued: ["payout_processing"],
    payout_processing: ["settled", "payout_failed"],
    payout_failed: ["payout_queued"],
    settled: ["reversed_chargeback"],
    reversed_chargeback: [],
  },
  dispute: {
    opened: ["evidence_window"],
    evidence_window: ["under_review"],
    under_review: ["escalated", "resolved_brand", "resolved_promoter", "resolved_split"],
    escalated: ["resolved_brand", "resolved_promoter", "resolved_split"],
    resolved_brand: ["appealed", "final_closed"],
    resolved_promoter: ["appealed", "final_closed"],
    resolved_split: ["appealed", "final_closed"],
    appealed: ["final_closed"],
    final_closed: [],
  },
};
export function canTransition(m: Machine, from: string, to: string) {
  const allowed = TRANSITIONS[m][from];
  if (!allowed) return { ok: false, note: `Unknown ${m} state "${from}" — rejected, nothing changes.` };
  return allowed.includes(to)
    ? { ok: true, note: `${m}: ${from} → ${to} is a legal transition (preview check only).` }
    : { ok: false, note: `${m}: ${from} → ${to} is illegal and rejected — state, money and proof stay exactly as they were.` };
}
export const STATE_MACHINE_NOTES = [
  "Illegal transitions are rejected server-side, never just hidden in UI: expired/cancelled campaigns cannot return to funded_active; final_closed disputes cannot reopen",
  "dispute_hold can never go straight to settled — funds release only through a recorded resolution",
  "Funded_active requires verified brand + funded advance; proof settlement requires disclosure attestation + proofHash dedup check",
  "Every transition writes an append-only audit entry (actor, from, to, reason, timestamp)",
] as const;

// ---------- proofHash dedup (preview fingerprint, not a security hash) ----------
export function proofFingerprint(platform: string, url: string, postedAt: string) {
  const s = `${platform.trim().toLowerCase()}|${url.trim().toLowerCase().replace(/\/+$/, "")}|${postedAt.trim()}`;
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return "pf_" + h.toString(16).padStart(8, "0");
}
export const PROOF_HASH_NOTE =
  "Preview fingerprint only (not a security hash): same platform + post URL + posted date gives the same fingerprint, so recycled proof across orders is flagged for human check. A match is a flag, not a verdict — appeal with evidence always available.";

// ---------- Ledger idempotency + reconciliation (test/preview) ----------
export type LedgerEntry = { key: string; kind: string; amount: number };
export function applyLedger(entries: LedgerEntry[], next: LedgerEntry) {
  if (entries.some((e) => e.key === next.key))
    return { entries, applied: false, note: `Idempotency key "${next.key}" already applied — replay is a no-op success, balance unchanged, no duplicate payout.` };
  return { entries: [...entries, next], applied: true, note: `Applied ${next.kind} $${next.amount} under key "${next.key}" (append-only; corrections are contra-entries, history is never edited).` };
}
export const LEDGER_C = [
  "Append-only test ledger: credit/debit/hold/release/chargeback/reversal entries linked to campaign/proof/dispute; never overwrite or delete history",
  "Idempotency keys on payouts and webhooks: concurrent duplicate or replayed webhook = zero duplicate mutation",
  "Webhook signature + timestamp/nonce window; invalid or replayed signatures rejected and logged",
  "dispute_hold locks the contested balance; refund/chargeback/FX are explicit contra-entries, not edits",
  "Daily reconciliation: ledger vs wallet vs dispute_hold totals must show 0 unexplained variance; exceptions age in a queue with an owner",
  "Jobs with bounded retries + DLQ: proof timers, evidence expiry (paused during active dispute), SLA escalations, payout batches",
  "Test ledger only in preview — real-money settlement stays NO-GO until ledger + dual control + reconciliation are proven",
] as const;

// ---------- Ops queues / analytics / notifications (Slice C) ----------
export const OPS_QUEUES = [
  "Proof queue: platform, claimed vs counted views, pro-rata impact, duplicate/fraud flag, wait age; SLA clock starts at submit, pauses on missing-info, stops at decision",
  "Dispute/appeal queue: hold amount, appeal status, evidence-expiry proximity (TTL paused in dispute), wait age; T1 support → T2 lead → T3 admin/dual-control (thresholds owner-open)",
  "Fraud/IP queue: IP urgency, linked-account/referral/view-farm signals, strikes, exposure; freeze-as-review first, verdict after evidence",
  "Finance queue: batch age, dual-control pending, payout_failed retries, reconciliation/chargeback alerts; 100% of test batches reconciled",
  "Macros in bn/en (hi/ne preview) for disclosure-missing, pro-rata applied, hold active, payout delayed — macros never promise an outcome",
  "Reviewer QA sampling of closed cases (rate owner-open); sampling results feed training, not automatic punishment",
] as const;
export const ANALYTICS_C = [
  "v1 events fire only when analyticsConsent is on; consent off = zero non-essential events, core flows unaffected",
  "No PII, secrets or confidential split in any event; small cohorts suppressed below the aggregation floor (owner-open)",
  "Role dashboards (creator/brand/support/finance) read the same events; SRM/guardrail checks before experiment results are believed",
  "Analytics-vs-ledger variance is flagged for humans, never silently adjusted to match",
] as const;
export const NOTIFY_C = [
  "Notifications in the user's preferred locale (en fallback), honouring per-type preferences; money/dispute notices can never be fully muted",
  "Messaging guard: spam bursts, suspicious external links and off-platform payment cues are warned/flagged for review — legitimate links still work",
  "Read/typing indicators are preview only; message retention and attachment limits owner-open",
] as const;

export const SLICE_C = [
  "C01 campaign states draft→pending_brand_review→funded_active⇄paused→completed/cancelled/expired, illegal jumps rejected",
  "C02 FB/TT/YT proof + disclosure + proofHash dedup + pro-rata/clawback placeholders (formula owner-open)",
  "C03 dispute opened→evidence→review→escalated→resolved→appealed→final_closed, freeze until resolution",
  "C04 append-only test ledger + idempotency + webhook replay guard + dispute_hold + contra-entries",
  "C05 daily reconciliation (0 unexplained variance) + retry/DLQ jobs, evidence TTL paused in dispute",
  "C06 ops queues with SLA start/pause/stop, escalation tiers, bn/en macros, QA sampling",
  "C07 consent-gated v1 analytics, role dashboards, SRM, cohort aggregation floor",
  "C08 preferred-locale notifications + prefs + messaging spam/link/off-platform guard",
  "C09 all rails displayed + fencing in every state incl. simulated outage — 0 hidden, 0 live money",
  "C10 integration/concurrency/state suite + flag rollback drill on test data; exit = checks green, 38 decisions open",
] as const;

// ---------- Gemini Slice D: closed pilot (preview, caps owner-open) ----------
export const SLICE_D = [
  "D01 allowlist: invite-only pilot cohort, named brands/creators, no public signup into pilot; allowlist changes audit-logged",
  "D02 caps: per-campaign, per-user and total pilot funding caps are owner decisions — preview shows cap fields empty, never a guessed number",
  "D03 kill switch: one flag pauses new pilot orders/funding instantly; held money and dispute rights are never killed with it",
  "D04 pilot terms: written pilot agreement (scope, caps, exit, data use) accepted before first pilot order; preview terms are not live terms",
  "D05 locale: pilot runs bn/en first with hi/ne preview labels intact; no language silently dropped",
  "D06 isolation: pilot data flagged and separated from demo/sample; demo rows can never enter pilot metrics or payouts",
  "D07 backup: backup taken and restore rehearsed before pilot starts; untested backup counts as no backup",
  "D08 metrics + dry-run: full dry-run with test money first (order→proof→counted views→release/refund/dispute), exit criteria written before real pilot; real-money stays NO-GO until gates pass",
] as const;

// ---------- Gemini Slice E: real-money gate (preview, NO-GO stands) ----------
export const SLICE_E = [
  "E01 counsel: terms/privacy/refund/creator-rules signed off by counsel in bn+en; hi/ne strategy owner/counsel call",
  "E02 proof: counted-views formula, disclosure, proofHash dedup and human review proven on pilot evidence, not slides",
  "E03 rail enablement: rails enabled one by one in owner-chosen order with fencing kept; display never equals enablement, no rail removed",
  "E04 financial simulation: ledger, dual control, reconciliation, chargeback/clawback and negative-balance paths simulated end-to-end with test money",
  "E05 restore drill: backup restore + flag rollback rehearsed with timings recorded; failed drill blocks launch",
  "E06 phased rollout: closed pilot → limited public → full, each phase gated on written exit criteria, kill switch armed throughout",
  "E07 scorecard: Preview GO / Pilot conditional / RealMoney NO-GO until every must-fix is evidence-green; owner signs the gate, silence never signs",
  "E08 hypercare: 14-day war-room, pause/freeze/fence/rollback triggers, BN+EN comms ready before launch day",
] as const;

// ---------- Duck audit + ChatGPT UIUX-163 notes ----------
export const AUDIT19_NOTES = [
  "Filter counts never show (0) while loading — a loading ellipsis replaces facet counts until data arrives (Duck live-audit fix)",
  "Demo/sample labels stay strong on every surface; authenticated and mobile flows are labelled unaudited until checked on real accounts/devices",
  "Metric provenance: every follower/view/rating figure carries its source + date or is labelled demo/estimate — no naked numbers",
  "Campaign-detail boundary options (UIUX-163) stay open for owner decision: brief-first vs budget-first vs creator-fit-first layouts are options, none adopted",
] as const;

// ---------- Language inventory + adversarial honesty (Duck/Gemini) ----------
export const LANG_INVENTORY = [
  "Fully localised (bn/en/hi/ne): navigation, home, creators/campaigns filters, pricing headings, dashboard shell, status, referral, claims",
  "Partially mixed surfaces (honest inventory): legal pages EN + clickable Bangla summary (hi/ne legal preview), admin ops panels EN with localised titles, checkout/order-room guidance notes EN, support macros bn/en",
  "Rule: a surface is never claimed fully translated while mixed; mixed surfaces carry preview labelling and stay enabled in all 4 languages",
  "Fix order: checkout + order room first (money), then legal hi/ne certified, then admin panels; owner/counsel decides legal precedence",
] as const;
export const ADVERSARIAL19 = [
  "Non-escrow copy: deposits are 'held by the platform under the order terms' — never called escrow, trust account or guaranteed; release/refund follows approval, dispute decision or refund-by-stage terms only",
  "Security ≠ consent: security controls (auth, RBAC, audit, fraud checks) protect everyone and are not optional consent toggles; analytics/marketing consent is separate, off means off, and refusing it never blocks core flows",
  "proofHash holds: a fingerprint match places proof on hold for human review — it never auto-rejects, auto-claws-back or auto-bans; creator can appeal with native analytics",
  "Displayed ≠ enabled matrix: BD wallets (bKash/Nagad/Rocket/Upay) displayed + confirm-at-order · Bank/Card displayed + manual review · Binance/OKX displayed + high-risk fencing · UPI displayed + high-risk fencing — enablement order and timing owner-open, no rail removed",
] as const;

export const DEMO_GOVERNANCE = [
  "Demo governance: sample creators/campaigns are labelled on every card, profile, checkout and metric; sample verified ticks, ratings and funded chips say 'sample'",
  "Demo creators are non-orderable for real accounts; demo data never enters metrics, payouts, reviews or Year-2 KPIs",
  "Claims register: no '#1', 'best' or 'leading' claim is made anywhere; any future claim needs evidence + register entry before it ships",
  "Single-source stats: every public count derives from SITE_STATS (actual data shown); conflicting/inflated numbers are a P0 defect",
  "Held wording only: 'held by the platform under the order terms' — never escrow/trust/guaranteed; hi/ne stay enabled with preview fencing, never disabled",
] as const;
