// Iteration 21 — Gemini Slice C proof, Perplexity i18n visible coverage,
// Duck vendor selection, Qwen scorecard, Grok best-output. Preview/spec:
// synthetic/test only, no real money/PII, no owner decision locked, all
// rails displayed with fencing, hi/ne enabled. Public split never shown.
export const SLICE_C21 = [
  "I21-01 campaign state machine draft→pending_brand_review→funded_active⇄paused→completed|cancelled|expired; illegal transitions rejected + audit-logged, whose-turn + one primary action per role",
  "I21-02 proof & pro-rate: FB/TT/YT disclosure, proofHash dedup (match = hold, never verdict), anti-fake-view anomaly hold, counted views itemised; pro-rate/clawback + minimum sample owner-open",
  "I21-03 dispute freeze/appeal opened→evidence_window→under_review→escalated→resolved_*→appealed→final_closed; dispute_hold freezes contested money, evidence protected, final_closed never reopens",
  "I21-04 idempotent test ledger: credit/debit/hold/release/chargeback/reversal append-only, idempotencyKey replay = no-op, webhook signature + nonce replay guard, $0/hold states",
  "I21-05 concurrency + contra-entries + daily reconciliation 0 unexplained variance + retry/DLQ; refund/chargeback/FX contra-entries never edit history",
  "I21-06 ops queues proof/dispute/fraud/finance with SLA start/pause/stop (lengths owner-open), bn/en macros, reviewer QA sampling (rate owner-open)",
  "I21-07 consent-gated v1 analytics rollups/BI, SRM + cohort-floor suppression, demo excluded, analytics never edits the ledger",
  "I21-08 notifications in preferred locale + messaging guards (spam/link/off-platform), critical alerts always-on",
  "Evidence standard: behavioral/negative/concurrency/replay tests (AT21), screenshots/friendly pilot/machine translation are NOT proof; false-green register kept",
  "Verdict: Preview GO synthetic only / Closed Pilot (Slice D, Iteration 22) CONDITIONAL on Slice C evidence + allowlist/caps/kill switch/restore / RealMoney STRICT NO-GO",
] as const;
export const TRANSITIONS21: Record<string, string[]> = {
  draft: ["pending_brand_review", "cancelled"], pending_brand_review: ["funded_active", "draft", "cancelled"],
  funded_active: ["paused", "completed", "cancelled", "expired"], paused: ["funded_active", "cancelled", "expired"],
  completed: [], cancelled: [], expired: [],
  opened: ["evidence_window"], evidence_window: ["under_review"], under_review: ["escalated", "resolved_brand", "resolved_creator", "resolved_split"],
  escalated: ["resolved_brand", "resolved_creator", "resolved_split"], resolved_brand: ["appealed", "final_closed"],
  resolved_creator: ["appealed", "final_closed"], resolved_split: ["appealed", "final_closed"], appealed: ["final_closed"], final_closed: [],
};
export function canTransition21(from: string, to: string) { return (TRANSITIONS21[from] ?? []).includes(to); }
/** Synthetic ledger replay demo: same idempotencyKey twice = one entry. */
export function ledgerReplay21(keys: string[]) {
  const seen = new Set<string>(); let applied = 0, noops = 0;
  for (const k of keys) { if (seen.has(k)) noops++; else { seen.add(k); applied++; } }
  return { applied, noops, entries: seen.size };
}
export const I18N_COVERAGE21 = [
  "Three measures, never conflated: (1) key parity bn/en/hi/ne, (2) translated-key coverage (value differs from English, allowlist excluded), (3) visible-string coverage per screen — key parity alone proves nothing",
  "Live finding (Perplexity R191): nav/hero/CTAs translate in bn/hi/ne but body areas stay English — search placeholder, category chips, stats labels, sample bios, how-it-works, campaign cards, pricing features, FAQ, footer/legal",
  "Mixed-string defects to fix: 'নমুনাprofile' / 'নমুনাcampaign' / '1demo creators' concatenation + pluralisation; Latin digits + 1.2M/420K in bn/hi/ne vs lakh grouping; English title tag; no locale URL path observed",
  "Targets [SAMPLE, owner-open]: homepage/core flows 100% visible coverage per advertised locale, secondary ≥95%, help ≥90%; legal counsel-owned with disclosed fallback wording",
  "Locale below target labelled 'Preview — partly translated' in the selector; hi/ne stay enabled, never disabled; no bn/hi/ne text presented as final without proofreading",
  "Fix order: money/auth/dispute strings first, then homepage body, then secondary/help; hardcoded strings moved to keys; sample data labelled sample in every locale",
] as const;
/** Visible-string coverage % for a screen (preview calculator). */
export function visibleCoverage21(translated: number, total: number) {
  if (total <= 0) return 0; return Math.round((Math.min(translated, total) / total) * 100);
}
export const VENDOR21 = [
  "Build product-specific logic (packages/campaign states/fee/proof/disputes/ledger presentation); buy commodity email/SMS/hosting/monitoring/support/translation workflow; partner regulated payments/payouts/KYC/tax-invoice — no vendor capability verified yet",
  "Categories: payments/payouts (rails displayed ≠ enabled, per rail/country/currency/user confirmation), KYC, analytics/metrics provenance, messaging, email/SMS, 4-language localisation, moderation, support, hosting/storage, security/monitoring, fraud/chargebacks, tax/invoice VAT/TDS placeholders",
  "RFP rubric 0–5 evidenced/tested: BD coverage/rails/currency 15% · settlement/refund/dispute/reconciliation 15% · security/privacy/DPA/incident 15% · API/webhooks/sandbox/idempotency 10% · fees/reserves/FX 10% · SLA/support/continuity 10% · export/exit 8% · localisation/a11y 7% · verification/fraud evidence 5% · implementation/docs 5%; mandatory fail overrides score",
  "Mandatory per rail/country/currency/user: availability state, approvals/docs, who receives/settles/refunds/holds/pays out, webhook events + replay/reconciliation refs, fees/minimums/reserves/FX source+timestamp+spread, sandbox vs production limits, subprocessors/locations/retention/deletion/export/incident/audit/termination",
  "Pilot: capability register displayed/under review/approved/sandbox-tested/live; sandbox success/failed/delayed/reversed/refunded/duplicate/disputed; copy stays unavailable until live approval; total cost incl. implementation/FX/reserves/refunds/support/exit",
  "Red flags: broad 'supported' without country/currency/user confirmation; escrow/held/guaranteed-refund claims without operational arrangement; no refs/statements/reconciliation; omitted fees/FX/reserves; pressure to show a rail live before written approval — Binance/OKX/UPI/card never assumed approved (displayed with fencing)",
] as const;
export const QWEN_GROK21 = [
  "Qwen scorecard: Iteration 19 fixes credited live (/get-started paths, 8+ password preview copy, Pro copy, displayed-vs-enabled fencing); still open — /status Go/No-Go 0/8, payments demo only, mixed Bangla nav + English headings, backend enforcement/dual-control/Firestore/legal/CA/Go-call",
  "Grok best-output: CONDITIONAL GO for scoped preview work; cold-start emptiness is the top failure mode — honest empty + waitlist, demo never dressed as supply",
  "hi/ne stay launch locales with preview fencing (demotion suggestions not accepted); rails display-only with fencing, never removed",
  "Owner decisions (38) remain open: name, rates/split, advance %, contact, fee/tax, SLA, thresholds, cohort/funding caps, backend choice — silence ≠ decision, AI consensus locks nothing",
] as const;

export const DUCK_P0_21 = [
  "Home Pro fixed: 'Priority in search results' removed — Pro never buys search position or match score, matching /pricing + ranking transparency; 'Most Popular' replaced with 'Preview plan' (no subscriber evidence)",
  "Hero softened: 'millions already watch' / 'hire verified creators' removed in bn/en/hi/ne + OG/layout/SEO/about — launch preview, sample profiles labelled sample, counted views agreed per campaign, no audience-size promise",
  "Language persistence: choice saved in localStorage (internal language key) + html lang bn-BD/en/hi-IN/ne-NP restored on load; selector stays enabled for all 4 languages, below-target locales labelled partly translated",
  "Skeleton loading: creator/campaign grids show .skel placeholders with role=status + aria-busy while loading; counts show ellipsis, never (0), demo badge only after load resolves",
  "Metric definitions: followers = platform-reported subscribers/followers (source + checked date or sample/reported label); avg views = mean of recent videos as reported, never a promise; total reach = cross-platform sum, double-counts people, not unique audience",
  "Counted-views formula: highest dated verified count minus itemised invalid removals (bought/bot/duplicate/removed-post), threshold + cap from order terms; per-1M estimate = package price ÷ avg views × 1,000,000, labelled estimate",
  "Sample labels: sample tick/rating/funded/bios always fenced 'Sample'; sample numbers never enter SITE_STATS as real supply, search-as-real, sitemap-as-real, analytics or metrics",
] as const;
