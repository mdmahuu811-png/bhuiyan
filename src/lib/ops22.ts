// Iteration 22 — Gemini Slice D bounded adversarial sandbox pilot, AT24
// adversarial hardening, Duck mobile audit, Perplexity data-saver, Qwen
// Day-0 gate. Preview/spec: synthetic/bounded test data only, zero real
// money/PII/outreach, no owner decision locked, all rails displayed with
// fencing, hi/ne enabled. Public split never shown.
export const SLICE_D22 = [
  "I22-01 allowlist & caps: ff_iter18_closed_pilot, [PILOT_COHORT_CAP] + [PILOT_FUNDING_CAP] + [PILOT_DURATION_WINDOW] owner-open — caps are enforced in code paths, never guessed, never silently raised",
  "I22-02 pilot terms & rail fencing: counsel-checked non-escrow wording, every BD rail + Binance + OKX + UPI-type displayed (0 hidden), displayed ≠ enabled, unapproved live execution blocked",
  "I22-03 seeded bad actors (never friendly-only): fake views, recycled proof, self-dealing, off-platform ask, duplicate handle — randomised, not predictable, blinded QA",
  "I22-04 kill switch across queued jobs + webhooks + cache + retries + app offline queue; kill never kills held-money/dispute rights or evidence",
  "I22-05 corrupt-state restore rehearsal: subtle corruption (not just empty DB) detected, restore verified against ledger reconciliation 0 unexplained variance",
  "I22-06 environment isolation: sandbox pilot hard-separated from preview/staging/live — no shared data, flags, webhooks or analytics; isolation leak = stop",
  "I22-07 bn-BD/en/hi-IN/ne-NP at 100% and 130% text scale in pilot flows; hi/ne stay enabled with preview fencing, legal counsel-owned",
  "I22-08 daily reconciliation + SRM + [MIN_AGG_COHORT_SIZE] suppression; demo/synthetic excluded from every metric, cohort floor before any aggregate is shown",
  "I22-09 chargeback lag window [CHARGEBACK_LAG_WINDOW] owner-open: pilot does not close before lag evidence exists; refund/chargeback contra-entries append-only",
  "I22-10 exit criteria written before start: pass/fail evidence per task (ev_i22_*), rollback path, hypercare cadence; silence ≠ decision at the gate",
  "Verdict: Preview GO synthetic only / Bounded Adversarial Sandbox Pilot CONDITIONAL GO (Slice A–C evidence + allowlist/caps/kill/restore) / Limited + General Real-Money STRICT NO-GO throughout Iteration 22",
] as const;
/** Pilot cap check (preview): over any cap = blocked, caps owner-open. */
export function capCheck22(used: number, cap: number) {
  if (cap <= 0) return { state: "cap-not-set", remaining: 0 };
  return used >= cap ? { state: "cap-reached", remaining: 0 } : { state: "within-cap", remaining: cap - used };
}
export const AT24_22 = [
  "Adversarial verdict on I22 as written: not pilot-safe without hardening — passing I22-01..10 on paper can still mislead via cap/allowlist loopholes, predictable bad actors/QA traps, partial kill/restore, isolation leak pilot↔preview/prod, flag misconfiguration",
  "Entry downgrade: Iteration 22 cannot start merely because Slice C spec/code exists — requires signed Slice A–C behavioral/negative/replay/concurrency/reconciliation logs with 0 Blocker failures + explicit environment isolation",
  "Randomised bad actors + anti-unblinding QA: actors/QA cannot tell which cases are seeded; predictable traps are rejected as evidence (AT24)",
  "Multi-layer kill: jobs, webhooks, cache, retries and app offline queue all stop; a kill that leaves one layer running = failed test, not a partial pass",
  "Subtle corrupt restore: single-field ledger/flag corruption must be detected by reconciliation, not only full-loss restore",
  "Flag precedence: pilot flags never override safety fencing (rails displayed, demo quarantine, dispute freeze); flag misconfiguration fails closed",
  "Cap/allowlist loopholes tested: duplicate accounts, invite forwarding, cap reset by rejoin, funding-cap split across campaigns — all must stay blocked",
  "Evidence standard unchanged: behavioral/negative/concurrency/replay logs only; screenshots, friendly pilot, machine translation, unverified kill/restore are NOT proof; false-green register kept",
] as const;
export const DUCK_MOBILE22 = [
  "Duck mobile audit scope: authenticated + guest mobile flows (home, creators, campaigns, checkout, dashboard, order room) at low-end Android widths — previously labelled unaudited, now the audit target",
  "44px minimum touch targets, stacked rows, no horizontal scroll, Bangla line-height at 100%/130% text scale, reduced-motion honoured",
  "Hero/creator/campaign images sized for mobile (mascot + cards lazy, width/height set, no layout shift); skeleton placeholders keep CLS near zero",
  "Search/filter/save/eligibility persistence guest→auth on mobile; language choice persists across hard navigation (internal language key)",
  "Metric/sample labelling at point of use on small screens: sample tick/rating/funded fenced, reach/followers/avg-views definitions reachable in one tap",
  "Performance budget owner-open: page weight + First Load JS recorded per route, data-saver mode (below) never removes trust/legal/dispute/fee text",
] as const;
export const PERPLEXITY22 = [
  "Data saver (Perplexity R192, improvement layer — Ajgubi low-bandwidth behaviour unverified, no parity claimed): modes Off/Auto/On, proposed default Auto, owner-open",
  "Save-Data header is limited-availability (Chrome Android mirrors system Data Saver; desktop Chrome/Firefox/Safari do not send it) — manual toggle in header + settings is primary, signals only suggest Auto, explicit setting always wins",
  "First visit: at most one non-blocking neutral banner; 'Data saver on' chip opens what-changed sheet with 'Load full page this time'; persistence device-level + account setting, independent of language/numerals",
  "Content parity rule: saver changes images/animation/prefetch/pagination/font weights only — never removes or shortens trust, legal, dispute, verification, sample-badge, fee-display or boundary text",
  "Accessibility parity: same semantics, focus order and alt text in every mode; reduced-motion honoured in every mode",
] as const;
export const QWEN22 = [
  "Qwen C7R5 Day-0 readiness gate — all 8 evidence items before any Day 1: signed owner decisions; auth/dual-control logs (password complexity, 2FA, requester_id !== approver_id); rail-fencing checkout recording (Card/Binance/OKX/UPI → pending_manual_review); CA fee/tax sign-off",
  "Day-0 gate continued: 100% Bangla rendering on /privacy, /terms, /refund + /signup labels; Firestore emulator guest-read block report + backup restore log; BN+EN macro library + /status templates; recorded Owner Go call",
  "Live evidence credited: /get-started Creator/Brand/Sandbox paths, 8+ password preview copy, Pro never buys position, displayed-vs-enabled fencing; still open — /status Go/No-Go 0/8, payments demo only, mixed-language headings, backend enforcement",
  "Day 1–3 treated as tabletop/sandbox validation protocol only — no cohort metrics, incident outcomes or enforcement proof invented",
  "Mascot: chameleon chosen for Iftopia (2026-12-14) — megaphone version in hero, board version in empty states/404; brand name itself still owner-open, mascot carries no name/rate claim",
  "Owner decisions (38) remain open: name, rates/split, advance %, contact, fee/tax, SLA, thresholds, cohort/funding caps, backend choice — AI consensus locks nothing; RealMoney STRICT NO-GO",
] as const;
