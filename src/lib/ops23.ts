// Iteration 23 — Gemini I23 Slice E gate-readiness, Duck trust + SEO
// demo-noindex, blog/help slug soft-404 fix. Gate-readiness ONLY: no
// real-money enablement, no rail enabled, no owner decision locked,
// all rails displayed with fencing, hi/ne enabled. Mascot pose pack
// pending Toufiq confirm — no new poses locked or added.
export const GATE_E23 = [
  "I23 goal: Slice E gate-readiness + pre-launch audit ONLY (BL-07 full + BL-08 audit) — independently verifiable evidence, never enablement; Limited + General Real-Money STRICT NO-GO throughout",
  "Counsel legal evidence: terms/privacy/refund/creator-rules counsel sign-off, governing law + language precedence owner-open, hi/ne legal meaning checked by native reviewers (machine translation is not proof)",
  "Rail enablement matrix per rail/country/currency/user: every BD rail + Binance + OKX + UPI-type stays displayed (0 hidden), displayed ≠ enabled, each needs written approval + sandbox failure/reversal/refund/dispute evidence before any live use",
  "bn-BD/en/hi-IN/ne-NP native proofreading at 100% and 130% text scale; below-target locale labelled Preview — partly translated, hi/ne never disabled",
  "End-to-end financial/security simulation E-01..08: chargeback/refund/FX contra-entries, dispute_hold, webhook replay, dual-control bypass = 403 + audit, guest KYC read fails, reconciliation 0 unexplained variance",
  "Corrupt-state restore + flag rollback rehearsal: subtle single-field corruption detected, rollback fails closed, kill switch never kills held-money/dispute rights",
  "Phased rollout design Pilot → Limited → General with written entry/exit evidence per phase; a phase never starts on spec/code existence alone",
  "Launch/hypercare dry-run + Qwen Cycle 4 Go/No-Go scorecard: owner-signed gate, silence ≠ decision, demo/synthetic excluded from every metric",
  "Owner decision closure sprint: 38 decisions presented as ready options (name, rates/split, advance %, contact, fee/tax, caps, thresholds, backend) — AI consensus locks nothing",
  "Verdict: Preview GO synthetic only / Bounded Sandbox Pilot CONDITIONAL / RealMoney STRICT NO-GO until counsel + 4-locale proofreading + rail enablement + owner closures pass",
] as const;
/** Gate evidence check (preview): any missing blocker = NO-GO. */
export function gateCheck23(done: number, blockers: number) {
  if (blockers <= 0) return { state: "gate-not-defined", remaining: 0 };
  return done >= blockers ? { state: "evidence-complete-owner-call", remaining: 0 } : { state: "no-go-evidence-missing", remaining: blockers - done };
}
export const TRUST23 = [
  "Duck trust audit: Pro priority-search contradiction CLOSED on copy (home + pricing both: Pro never buys search position or match score); ranking behaviour still needs test evidence, not copy alone",
  "Hero claim qualified for demo supply: launch preview, sample profiles labelled at point of use, counted views agreed per campaign — no verified/millions claim rests on 9 demo creators",
  "Sample labelling consistent at point of use: sample tick/rating/funded/jobs/reach/applied fenced wherever the number appears, not only in a banner",
  "Held funds explicitly not escrow, not a trust account, not a guarantee; provider/custody/release/refund operation unverified until gate evidence exists",
  "Verified views / verified creators definitions + metric provenance (source, captured date, aggregation, correction route) recorded; fake-view flag = hold for human review, never auto-verdict",
  "Testimonials stay labelled demo/sample stories, separated from real proof; real reviews only with consent + evidence; claim registry governs every badge/money claim",
  "Sponsorship disclosure, report/block, contact masking (funded-order unmask + break-glass) and Terms/Privacy preview status consistent across flows and all 4 languages",
] as const;
export const SEO23 = [
  "Duck SEO P0 fixed: demo creator profiles, media-kits and demo campaigns removed from sitemap and marked noindex — sample supply must never index as real/current",
  "Blog/help slug P0 fixed: unknown slug is a real 404 (not soft-404 200) with noindex metadata; known slugs keep canonical + hreflang alternates bn-BD/en/hi-IN/ne-NP",
  "Login page noindex (no search value); signup stays indexable as a landing page; dashboard/checkout stay disallowed in robots",
  "Thin-page risk recorded: district/category pages with only demo supply stay honest launch-preview copy; indexation strategy owner-open, no fake freshness or invented ratings/authors",
  "Campaign expiry end-of-life: expired/closed campaigns never presented as open in lists, cards or sitemap; demo campaigns excluded from sitemap entirely",
  "Language targeting: hreflang alternates in metadata + sitemap, mixed-language surfaces inventoried honestly, hi/ne gaps labelled preview — never disabled",
  "Mascot 12-pose pack confirmed by Toufiq (2026-12-14) — cropped poses on site (megaphone hero, sleeping empty, thumbs-up/jumping success, waving get-started) with light CSS movement, reduced-motion honoured",
] as const;
