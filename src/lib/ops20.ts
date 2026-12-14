// Iteration 20 — Gemini I20 Slice A+B evidence previews, Grok I20-01..18,
// Perplexity campaign state machines + dispute codes, Qwen remediation
// board. ALL preview/spec: nothing moves real money, locks an owner
// decision, or removes a payment rail. All rails (bKash/Nagad/Rocket/
// Upay/Bank/Card/Binance/OKX/UPI) stay displayed with fencing only.
// hi/ne stay enabled with preview fencing. 38 owner decisions open.
// Public split/margin is never shown.

// ---------- Gemini Slice A: parity / rails / fixtures / consent ----------
export const SLICE_A20 = [
  "A20-01 parity evidence: /, /creators, /campaigns, /get-sponsor, /get-started, /dashboard, /app-shell routes return non-404 with own brand/copy/code; card order Category → Location → Followers → From $ → Total reach → Verified (approved_verified only, sample tick fenced)",
  "A20-02 rails evidence: every BD rail + Binance + OKX + India UPI-type displayed with fencing, 0 hidden in any state incl. outage; displayed ≠ enabled, unapproved live execution blocked",
  "A20-03 fixtures: offline / permission-denied / loading / empty / error / logged-out states labelled on every route; demo rows never masquerade as real in any fixture",
  "A20-04 locales: bn-BD / en / hi-IN / ne-NP at 100% and 130% text size, 0 overflow on core flows, en fallback named honestly; hi/ne legal preview fencing, never disabled",
  "A20-05 consent vs security: analyticsConsent off = zero non-essential events; security/audit/fraud logs are separate and never consent-gated; refusing analytics never blocks core flows",
  "A20-06 deletion hold: /delete-account stepped confirmation; open orders finish/cancel first, held money and dispute evidence are never deleted, legal-hold beats deletion",
] as const;

// ---------- Gemini Slice B: identity / security / upload / masking ----------
export const SLICE_B20 = [
  "B20-01 auth: rate limits, session handling, password 8+ preview policy (final policy owner-open), mandatory admin 2FA preview",
  "B20-02 RBAC/IDOR: every record checked server-side; another user's order/KYC/payout read returns 403, never data; guest KYC read must fail",
  "B20-03 dual control: preparer ≠ approver on payout/badge/ban/high-value dispute; threshold owner-open; bypass attempt = 403 + audit entry",
  "B20-04 KYC/name-match: synthetic KYC/NID preview, raw ID never stored; payout beneficiary name-match — mismatch = extra checks, not rejection",
  "B20-05 brand ownership: linked ≠ owned until checked; duplicate handle blocked; ownership code per platform, audience checks labelled estimate",
  "B20-06 upload/EXIF/SSRF: https-only links, local/private hosts rejected, EXIF stripped preview, file type/size limits owner-open; no upload until Storage decision",
  "B20-07 IP/fraud holds: /report-ip freeze-as-review first, verdict after evidence; fraud/referral holds are flags with appeal, never auto-ban",
  "B20-08 rate masking: public price is brand price only; creator share/split/margin never shown publicly; cold-start empty states guide, never invent supply",
] as const;

// ---------- Grok I20-01..18 ----------
export const GROK20 = [
  "I20-01 hard demo quarantine: demo/sample excluded from UI-as-real, search, sitemap-as-real, notifications, analytics and metrics; sample tick/rating/funded always fenced",
  "I20-02 creator ownership proof + duplicate-handle block (linked ≠ owned)",
  "I20-03 evidence freeze: proof snapshot frozen at submit; deleted/private post or metric-drop flagged for human review, history never rewritten",
  "I20-04 logo compliance checklist: corner, size, visible seconds, mention, #ad disclosure — checked against brief, self-check before submit",
  "I20-05 delivery/review SLAs as aims (values owner-open): respond-by / review-by wording, Asia/Dhaka, absolute + relative + weekday dates",
  "I20-06 single-appeal dispute freeze: contested money frozen, one appeal with new evidence, final_closed never reopens",
  "I20-07 four-eyes admin approval: badge, ban, payout and high-value dispute need a second approver",
  "I20-08 age gate + prohibited categories: 18+ self-attestation (not ID check); gambling/adult/weapons/drugs/fake-views briefs flagged, clean scan ≠ approval",
  "I20-09 organic/paid view declaration + metric-revision flags: paid boosting declared, downward revisions flagged, counted views itemised",
  "I20-10 SEO noindex for demo/draft/private pages; public pages indexable only when real (campaign indexation owner-open)",
  "I20-11 critical bn/en/hi/ne localisation first (money + auth + dispute), mixed surfaces inventoried honestly",
  "I20-12 low-end Android + poor-network resilience: 44px targets, offline shell, loading ellipsis never (0), no heavy assets on core flows",
  "I20-13 server-side analytics integrity: consent-gated, no PII/split in events, small cohorts suppressed, analytics never edits the ledger",
  "I20-14 display-only rail fencing: rail name + availability status + last-updated + boundary copy; stale status warns; edits owner-only + audit-logged",
  "I20-15 structured IP takedown: claim, counter-notice preview, freeze-as-review (counsel owner-open)",
  "I20-16 privacy export/deletion + consent log + breach-notice stub (window owner/counsel-open)",
  "I20-17 status page + incident banner + backup/restore drill evidence; untested backup = no backup",
  "I20-18 WCAG 2.2 AA baseline for core flows: focus rings, contrast (dark-on-lime), reduced motion, Bangla line-height",
  "Cut line: if it moves money, needs a native binary, adds paid ranking, or weakens demo quarantine / evidence freeze — it is out of Iteration 20",
] as const;

// ---------- Perplexity campaign/application/order state machines ----------
export const CAMPAIGN_STATES20 = [
  "Campaign: Draft → In review (reply-by clock) → Changes requested → Live open → Closing soon → Closed to applications → Picking (applicants see 'under review') → Offers out (reply-by/valid-until, brief lock; declined/lapsed slots reopen) → In production → Delivery and review → Completed / Cancelled (kind ended notice)",
  "Funding display badge only: not_due / due / processing / confirmed / failed / window_ended — brand sees full state, creator/public see badge only; live only when confirmed; boundary text beside it",
  "Application: draft / submitted / shortlisted ('under consideration', no counts) / offered / accepted / declined / expired / withdrawn / not-picked (kind notice, no stats) — whose-turn always shown",
  "Order: accepted / in production / draft delivered (brand review-by) / live link submitted / views counting (counting-until) / revision requested (creator respond-by) / approved / disputed (team) / completed / cancelled — one primary action per role",
  "Pricing basis shown on campaign, offer and order: fixed per-creator offer OR per million verified views — never both silently; refund boundary wording counsel-open (before first pick vs until acceptance)",
  "Timer wording: closes / reply by / due / pay by / valid until / ends — never bare 'expires/deadline'; dates absolute + relative + weekday, Asia/Dhaka",
] as const;

// ---------- Perplexity dispute codes (display taxonomy preview) ----------
export const DISPUTE_CODES20 = [
  "25 opening codes, 6 plain families — delivery: late_delivery, no_delivery, creator_unresponsive, brand_unresponsive, approval_overdue, rejection_without_reason",
  "Placement: logo_missing, wrong_corner, wrong_size, wrong_seconds, mention_missing — evidence = live link + screenshot + order terms",
  "Content: off_brief_content, content_guideline (legal → counsel), brief_changed_after_accept (terms diff shown), unsafe_or_prohibited_request (team first, safety lane)",
  "Link/views: wrong_link, view_count_questioned, wrong_account, platform_post_removed — internal suspicion codes never shown to users",
  "Conduct: harassment_or_abuse, asked_off_platform (team first) · Display/system: payment_display_mismatch (display only), duplicate_dispute (merges), terms_version_conflict, account_suspended_mid_order",
  "7 evidence codes + 11 outcome codes + 4 appeal grounds; one primary code + at most one secondary, never across safety lanes",
  "Labels state observable facts, never intent or accusation; code IDs never change (retired codes readable on old records, hidden from pickers); decision cites code version + terms-snapshot version",
  "Reference DS-xxxx-xxxx with copy control; samples DS-SAMPLE-…; respond-by / review-by timers (lengths owner-open); no reply by respond-by escalates to team",
] as const;
/** Deterministic sample dispute reference (preview only, not a real case). */
export function disputeRef(seed: string) {
  const s = seed.trim().toLowerCase();
  if (!s) return "DS-SAMPLE-0000";
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return "DS-" + h.toString(16).toUpperCase().padStart(8, "0").slice(0, 4) + "-" + h.toString(16).toUpperCase().padStart(8, "0").slice(4);
}

// ---------- Qwen remediation board (0/8 must-fix, evidence-gated) ----------
export const REMEDIATION20 = [
  "Blocker 1 owner decisions signed: 38-decision log recorded with date — silence never counts as a decision",
  "Blocker 2 first admin secured: RBAC + 2FA + dual-control payout + audit; password 8+ preview; requester can never approve own request (403 + audit)",
  "Blocker 3 rail fencing UI: all rails displayed, high-risk Card/Binance/OKX/UPI explicit manual-review fencing, displayed ≠ enabled matrix; no rail removed",
  "Blocker 4 fee/tax/invoice confirmed by counsel/accountant — no invented VAT/TDS/fee in preview",
  "Blocker 5 BN legal + language: clickable Bangla legal summaries live, hi/ne preview gating, mixed-language signup surfaces inventoried and fixed in order",
  "Blocker 6 Firestore rules audit + backup restore test: guest users/orders denied, campaigns/reviews public; restore rehearsed with timings",
  "High: status templates + BN/EN support macros staffed; Pro copy unified ('Pro never buys search position'); recorded owner Go call before any real money",
  "Re-drill pass gates: dual-control bypass = 403 + audit · high-risk rail selection = pending manual review, no funds move · guest KYC query rejected — any bypass success cancels Go",
  "Cohort preview only (caps owner-open, never guessed): allowlist, kill switch, 14-day hypercare, expand only after 0 P1 + dispute rate under threshold + 100% dual-control — thresholds owner-open",
  "Verdict unchanged: Preview GO (synthetic) / Closed Pilot CONDITIONAL / RealMoney STRICT NO-GO until 8/8 evidence-green",
] as const;

// ---------- Addendum: Duck pricing P0 + Grok cold-start/masking ----------
export const DUCK_PRICING20 = [
  "Separate examples from live terms: every worked example is labelled 'Example only — not a live rate/term'; live terms live in one versioned terms snapshot, examples never override it",
  "Fee base defined before any number: fee % applies to a named base (order amount / counted-views value / payout) — base, payer and timing written beside every fee figure; illustrative 5% stays labelled illustrative, owner-open",
  "Eligible-view rules: counted views = highest dated verified count minus itemised invalid removals (bought/bot/duplicate/removed-post), threshold + cap from order terms, platform view definitions per FB/TT/YT, disclosure required",
  "Advance reconciliation: due-now held + due-later = order total, always; advance % is a selectable preview (25/50/100, owner-open), top-ups are child payments under same terms, refund-by-stage sums back to the same total",
  "No naked money numbers: every $ figure carries basis (per-creator / per-1M-views / total), source and date or an example/demo label; calculator default is illustrative, not the platform rate",
] as const;
export const GROK_COLD20 = [
  "Cold-start empty states: zero real creators/campaigns shows honest empty + waitlist/join path, never demo rows dressed as supply; sample section stays separately labelled",
  "Waitlist: brand/creator waitlist with category + district, position honesty (no invented queue number), notify on real supply; waitlist data never sold/shared",
  "Contact masking: phone/email masked everywhere public; unmask only inside a funded order to the counterparty, every unmask audit-logged; break-glass admin unmask needs reason + second approver + audit entry",
  "Ownership expiry: platform ownership check expires/rechecks on handle change or stale date; expired ownership = badge paused (not deleted), recheck path shown, linked ≠ owned again until rechecked",
  "Evidence hash: proof fingerprint + frozen snapshot (link, seconds, corner, disclosure, dated counts); hash match = hold for human review, never auto-reject/clawback/ban; appeal with native analytics",
  "Brand verification: Trade License / business identity states (not-submitted / in-review / verified / needs-info / rejected / appeal); funding gate strictness owner-open; brand verified ≠ payment guarantee",
] as const;
