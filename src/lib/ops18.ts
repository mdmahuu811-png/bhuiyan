// Iteration 18 — money-ops / admin-ops / identity / launch depth
// (Qwen C2R5–C2R7, C3R1–C3R8, C4R1–C4R5 incorporated as previews).
//
// HARD RULES carried from the owner:
// - ALL payment rails stay DISPLAYED (BD wallets + Binance/OKX + UPI).
//   Display is not enablement: availability is confirmed at order time and
//   some rails need manual review before they can be selected live.
// - Nothing here locks an owner decision: fee/VAT/TDS, payout SLA/cutoff,
//   minimum, Pro price/renewal, SLA timers, strike counts, rail triggers,
//   password policy, role model, match model, analytics thresholds,
//   consent model, referral economics — all preview/options only.
// - Public split/margin is never shown; price views are role-masked.
// - Honest labels: preview panels say preview; no invented metrics.

// ---------- Payment rails: display vs enablement ----------
export type RailState = "displayed" | "manual_review" | "confirmed_at_order";
export type Rail = { name: string; group: string; state: RailState; note: string };
export const RAILS: Rail[] = [
  { name: "bKash", group: "Bangladesh mobile wallet", state: "confirmed_at_order", note: "Shown for deposit and payout; availability confirmed when the order is placed." },
  { name: "Nagad", group: "Bangladesh mobile wallet", state: "confirmed_at_order", note: "Shown for deposit and payout; availability confirmed when the order is placed." },
  { name: "Rocket", group: "Bangladesh mobile wallet", state: "confirmed_at_order", note: "Shown for deposit and payout; availability confirmed when the order is placed." },
  { name: "Upay", group: "Bangladesh mobile wallet", state: "confirmed_at_order", note: "Shown for deposit and payout; availability confirmed when the order is placed." },
  { name: "Bank transfer", group: "Bank", state: "manual_review", note: "Displayed; bank details are checked by a human before a live transfer is accepted." },
  { name: "Card", group: "Card", state: "manual_review", note: "High-risk rail fencing: displayed only; live use needs gateway + manual review, eligibility check and possible delay — never instant, never guaranteed." },
  { name: "Binance", group: "International dollar platform", state: "manual_review", note: "High-risk rail fencing: displayed at owner direction; live use only after manual review, eligibility/KYC check and possible delay — never instant." },
  { name: "OKX", group: "International dollar platform", state: "manual_review", note: "High-risk rail fencing: displayed at owner direction; live use only after manual review, eligibility/KYC check and possible delay — never instant." },
  { name: "UPI", group: "India UPI-type", state: "manual_review", note: "High-risk rail fencing: displayed for India-side users; live use only after manual review, eligibility check and possible delay — never instant." },
];
export const RAIL_FENCE =
  "Every rail above is displayed. Displayed does not mean enabled for every order: " +
  "availability is confirmed at order time, and manual-review rails are checked by a " +
  "human before money moves. No rail is removed from display; which rails go live " +
  "first is an owner decision (options A/B stay open).";
export const railByName = (name: string) => RAILS.find((r) => r.name === name);

// ---------- Fee / VAT / TDS / invoice ambiguity ----------
export const TAX_FEE_NOTE =
  "Fee, VAT and any withholding (TDS) treatment is not final yet — it is an " +
  "owner/counsel decision. Until it is locked, invoices show the package price, " +
  "the illustrative creator fee and a clearly-labelled tax line reading " +
  "\"to be confirmed before payment\"; no tax amount is invented and nothing is " +
  "charged on top of the package price without being shown first.";
export const INVOICE_LINES = [
  "Package price (brand gross — what the brand pays)",
  "Advance due now / due later (preview % until locked)",
  "Illustrative creator fee (first completed job fee-free; final fee shown before confirmation)",
  "VAT / TDS line: to be confirmed before payment (owner/counsel-open)",
  "Rail used + manual-review state, order ref, policy version",
] as const;

// ---------- Payout batch / states / clawback / negative balance ----------
export const PAYOUT_STATES = [
  { id: "requested", label: "Requested", note: "In the queue; nothing has been sent yet." },
  { id: "in_batch", label: "In next batch", note: "Grouped for the next manual payout batch after the cutoff." },
  { id: "processing", label: "Processing", note: "Sent to the rail; waiting for the provider to confirm." },
  { id: "paid", label: "Paid", note: "Provider confirmed; reference shown on the statement." },
  { id: "failed", label: "Failed — returned", note: "Wrong number / name mismatch / provider reject: money returns to wallet balance, fix details and re-request. No fee is invented for a failed payout." },
  { id: "on_hold", label: "On hold (review)", note: "Name-match, dispute or fraud-flag review; reason shown, appeal path open." },
  { id: "clawback", label: "Clawback preview", note: "If a paid order is later reversed (e.g. chargeback or proven fake views), recovery follows the terms — preview wording only, no clawback rule or penalty is locked." },
  { id: "negative", label: "Negative balance preview", note: "If recovery exceeds the wallet, the balance can show negative and future earnings offset it first — preview only, owner-open." },
] as const;
export const PAYOUT_BATCH_NOTE =
  "Payouts run in manual batches after approval. Batch days, cutoff time, SLA and " +
  "minimum withdrawal are owner decisions and are shown before you confirm a request " +
  "in the live system — no payout time is promised here.";
export const REFUND_ORIGINAL_NOTE =
  "Refunds go back to the original payment method where the rail allows it; timing " +
  "depends on the provider (wallet vs bank vs card differ) and is stated on the " +
  "refund confirmation. If the original method is closed, support verifies identity " +
  "before any alternative — fallback rule stays owner-open.";
export const CHARGEBACK_NOTE =
  "Chargeback / rail reversal preview: if a deposit is reversed by the rail after " +
  "release, the order is flagged, both sides are notified, and recovery follows the " +
  "terms and evidence — an exception queue, never a silent deduction. Preview only.";

// ---------- Pro billing / renewal preview ----------
export const PRO_BILLING_NOTE =
  "Pro is a preview plan: price, billing period, auto-renew on/off, grace period and " +
  "what happens to portfolio/packages on expiry are owner decisions. No card is " +
  "charged, nothing auto-renews, and expiry never deletes your profile or orders.";
export const PRO_RENEWAL_STATES = ["active (preview)", "renewal due — reminder first", "grace — features stay, no silent charge", "expired — back to Free limits, data kept"] as const;

// ---------- Direct-route liability waiver copy (route kept, fenced) ----------
export const DIRECT_WAIVER =
  "Direct payment stays available as a route, outside held payment: by paying a " +
  "personal number directly you accept that the platform cannot freeze, refund or " +
  "release money it never held, and dispute help is mediation with shared evidence " +
  "only. Keep/remove and any waiver wording finalisation stay owner/counsel-open.";

// ---------- Reserved usernames / routes ----------
export const RESERVED_USERNAMES = new Set([
  // live top-level routes (a creator profile must never collide)
  "about", "accessibility", "blog", "calculator", "campaigns", "categories",
  "checkout", "claims", "contact", "creator-rules", "creators", "dashboard", "faq",
  "get-sponsor", "get-started", "help", "hire-creator", "login", "offline", "pricing",
  "privacy", "referral", "refund-policy", "report", "signup", "status",
  "terms", "trust", "view-verification", "work-with-bhuiyan", "icon",
  "apple-icon", "opengraph-image", // i212 every top-level route reserved, faq collision fixed
  // admin / support / system names
  "admin", "admin-setup", "administrator", "support", "system", "api", "www",
  "root", "official", "team", "staff", "moderator", "mod", "helpdesk",
  "iftopia", "bhuiyan", "security", "billing", "payments", "payouts", "wallet",
  "settings", "profile", "messages", "notifications", "orders", "packages",
  "applications", "pipeline", "earnings", "analytics", "saved", "sitemap",
  "robots", "manifest", "favicon", "null", "undefined", "me", "you",
  "ai", "campaign", "creator", "brand", "earn", "payout", "apply", "join", // i218 round39 future-route namespaces
  "forgot-password", "reset-password", "home", "search", // i232 recovery routes never profiles
  "explore", "discover", "promoters", // i297 directory redirect route reserved like creators
  "verify", "verified", "premium", "pro", "promoter-rules", // i316 comment-swallowed names actually restored (parity with firestore.rules)
]);
export const isReservedUsername = (u: string) =>
  RESERVED_USERNAMES.has(u.trim().toLowerCase().replace(/[^a-z0-9_-]/g, ""));
export const RESERVED_NOTE =
  "Reserved names (admin, support, system and every site route) can never be taken " +
  "as a promoter username, so /admin can never collide with a public profile.";

// ---------- Identity: roles, self-dealing, password, verification steps ----------
export const SELF_DEALING_NOTE =
  "Self-dealing is banned: you cannot use your own promoter profile, apply to your " +
  "own campaign, or review your own order. The order room blocks brand = creator " +
  "on the same account; duplicate accounts made to bypass this are a strike matter.";
export const ROLE_MODEL_NOTE =
  "One account, one primary role for now. Whether roles stay strictly separate or " +
  "become a unified account with a non-reversible switch is an owner decision — " +
  "switching role never merges KYC, payout methods or verification between roles.";
export function passwordStrength(pw: string): { score: 0 | 1 | 2 | 3; label: string } {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s++;
  const score = Math.min(3, s) as 0 | 1 | 2 | 3;
  return { score, label: ["Weak — add length", "Okay — longer is stronger", "Good", "Strong"][score] };
}
export const PASSWORD_NOTE =
  "Guidance only: a longer passphrase beats a short complex one. The final password " +
  "policy (length, breach check, 2FA requirement) is an owner decision — the meter " +
  "never blocks signup by itself beyond the current minimum.";
export const VERIFY_STEPS = [
  { id: "email", label: "Email verified", note: "Confirmation link to your signup email; Google sign-in counts as email-verified." },
  { id: "phone", label: "Phone / mobile verified", note: "OTP to your mobile before payout details can be confirmed (preview step)." },
  { id: "kyc", label: "KYC / NID name-match", note: "Name on ID must match the payout account holder. We record the match result — raw ID numbers are never stored in the profile." },
  { id: "ownership", label: "Platform ownership", note: "Linked is not owned: bio-code or platform OAuth check (owner-open which) before metrics count as checked." },
  { id: "brand_docs", label: "Brand documents", note: "Trade License / business page checked for brand verification before funding (preview fields)." },
] as const;
export const VERIF_MACHINE = [
  "not_submitted → in_review → approved",
  "in_review → needs_info (what is missing is named) → in_review",
  "in_review → rejected (reason named) → appeal → appeal_in_review → approved / rejected",
  "approved → expired (recheck due) → in_review",
] as const;
export const KYC_RETENTION_NOTE =
  "KYC/PII preview: collect the minimum, store match results not raw ID copies, " +
  "retention period and deletion SLA are owner/counsel-open. Export and deletion " +
  "requests are stepped (open orders finish first, held money is never deleted).";

// ---------- Campaigns: match honesty, eligibility, slot race, spam guard ----------
export const MATCH_FACTORS = [
  "Category fit between campaign and creator niche",
  "Platform fit (campaign platform vs creator platforms)",
  "Budget per creator vs creator package range",
  "Funded state (advance held or still funding)",
  "Deadline vs creator delivery days",
] as const;
export const MATCH_NOTE =
  "No fake precision: guests see eligibility, not a percentage. Signed-in creators " +
  "see the factor breakdown labelled as an estimate — it is not a ranking promise " +
  "and nobody can pay to raise it. Final match model stays owner-open (A/B).";
export const SLOT_RACE_NOTE =
  "Applying does not reserve a slot. A slot is yours only when the brand selects " +
  "you and the order is confirmed; until then other creators can still be selected.";
export const APPLY_GUARD_NOTE =
  "One application per creator per campaign. Duplicate/spam applications are " +
  "collapsed, and the eligibility checklist must be confirmed before submitting — " +
  "friction level (one-tap vs pitch-first) stays owner-open (A/B).";
export const APPLICATION_STATES = [
  "applied → shortlisted → selected (order created) / rejected",
  "applied → withdrawn by creator (while open)",
  "every state change notifies in-app; email follows when sending is enabled",
] as const;
export const PER_SLOT_NOTE =
  "Payout per slot clarity: budget ÷ creators needed is the average per slot shown " +
  "on the card; your quote is what you ask, the order amount is what is agreed — " +
  "the platform split is agreed privately and never displayed.";

// ---------- Order price confidentiality / guards / asset lock ----------
export const PRICE_MASKING_NOTE =
  "Role-masked money: the brand sees the gross they pay, the creator sees their own " +
  "payout, and neither side sees the platform split or the other side's numbers in " +
  "the shared order view, invoice, CSV or notifications.";
export const STATE_GUARDS = [
  "Proof can be submitted only on a funded, in-progress order",
  "Revision can be requested only after proof, before approval",
  "Approval closes revision/dispute paths for that proof",
  "Dispute freezes held money and pauses any auto-release clock",
  "Cancellation is a request until the other side / admin confirms",
  "Every transition is written to the audit log with actor + time",
] as const;
export const ASSET_LOCK_NOTE =
  "Asset version-lock: the logo file, colour and brief version frozen at order " +
  "confirmation are what proof is judged against; later asset changes need both " +
  "sides to accept a new version in the order room.";
export const CONTACT_LEAK_NOTE =
  "Contact-leak moderation: phone numbers, personal payment numbers and off-platform " +
  "asks in messages/briefs are flagged for review (warn first, strike on repeat) — " +
  "contact details are shared inside a funded order only.";
export const COUNTED_DEDUCTIONS = [
  "Highest dated verified count from native analytics / live post",
  "Minus invalid removals (platform-removed / proven bought views), itemised",
  "Threshold and cap from the order terms applied last",
  "Every deduction named with evidence — no silent rounding",
] as const;

// ---------- Admin ops: queues, RBAC, dual control, flags, strikes ----------
export const ADMIN_QUEUES = [
  { id: "verification", label: "Verification", check: "Profile, socials, portfolio, name-match; needs-info names what is missing." },
  { id: "campaign", label: "Campaign review", check: "Brief safety scan, budget/card consistency, brand verification gate." },
  { id: "dispute", label: "Disputes", check: "Freeze held money first, evidence both sides, pro-rata preview is not the decision." },
  { id: "payout", label: "Payouts", check: "Batch list, name-match, dual-control second approver before release." },
  { id: "report", label: "Guest reports", check: "Urgency first (money/safety), freeze request is not a freeze." },
  { id: "claim", label: "Admin claims", check: "Only an existing admin approves; nobody self-assigns admin." },
  { id: "rail", label: "Manual rail review", check: "Bank/card/Binance/OKX/UPI orders checked by a human before money moves." },
  { id: "ledger", label: "Ledger reconciliation", check: "Per-rail totals vs orders/payouts/refunds; mismatch = exception queue." },
] as const;
export const RBAC_ROLES = [
  { role: "Support", can: "Tickets, macros, read-only order view", cannot: "Release money, verify, change roles" },
  { role: "Moderator", can: "Verification, campaign review, reports, strikes", cannot: "Release payouts, approve own actions" },
  { role: "Finance", can: "Payout batches, ledger, refund execution", cannot: "Verify creators, edit audit log" },
  { role: "Admin", can: "All queues, role grants, feature flags", cannot: "Self-approve money release (dual control)" },
] as const;
export const RBAC_NOTE =
  "RBAC + 2FA preview: least-privilege roles, 2FA required for finance/admin before " +
  "live money, session revocation honestly labelled until backend support exists. " +
  "Role definitions are preview — staffing stays owner-open.";
export const DUAL_CONTROL_NOTE =
  "Dual-control payout preview: one person prepares the batch, a second approves " +
  "release; the preparer can never approve their own batch. Threshold (every batch " +
  "vs above an amount) stays owner-open (A/B). Every step lands in the audit log.";
export const AUDIT_NOTE =
  "Audit log is append-only: entries record who/when/what/target and cannot be " +
  "edited or deleted from the client. Evidence viewer shows the exact links and " +
  "snapshots a decision relied on; CSV exports mask PII by default (unmasking is " +
  "owner-open and itself audited).";
export const FEATURE_FLAGS = [
  { id: "checkout_live", label: "Live checkout / deposits", state: "off — demo checkout only" },
  { id: "payout_live", label: "Live payouts", state: "off — requests recorded, manual preview" },
  { id: "direct_route", label: "Direct route display", state: "on — fenced with waiver copy" },
  { id: "referral_rewards", label: "Referral rewards", state: "off — preview link only, attribution not recorded" },
  { id: "auto_approval", label: "Auto-approval / auto-release", state: "off — safeguards preview only" },
  { id: "kill_switch", label: "Kill switch", state: "one switch pauses deposits + payouts + publishing; orders stay readable" },
] as const;
export const FLAGS_NOTE =
  "Feature flags / kill switches preview: risky money paths ship dark and can be " +
  "paused without a deploy; rollback = flag off + previous release, orders and " +
  "audit history are never rolled back.";
export const STRIKES_NOTE =
  "Strikes preview: warning → restriction → suspension, each with the named reason, " +
  "evidence and an appeal path. Strike counts, decay and triggers are owner-open " +
  "examples only — a flag is an allegation, not a verdict.";
export const SLA_NOTE =
  "Moderation/support SLA timers are internal working aims (examples only, e.g. " +
  "frozen-money or security tickets escalate first) — never a user promise until " +
  "the owner locks staffing and targets.";

// ---------- Launch / analytics / incident / support ops ----------
export const LAUNCH_CHECKLIST = [
  "Owner decisions locked: name/domain, rate display, advance terms (owner decision, not promised), contact",
  "First admin set; RBAC + 2FA on finance/admin; dual control rehearsed",
  "Payout methods: bKash, Nagad and Binance only; manual payout review staffed",
  "Fee/VAT/TDS + invoice wording signed off (counsel)",
  "Terms/privacy/earnings-and-cancellations/promoter-rules final in Bangla + English; hi/ne labelled preview until certified",
  "Firestore rules audit + backup/restore test done",
  "Status page + incident templates + support macros approved",
  "Go / No-Go is an owner call — this checklist informs it, never replaces it",
] as const;
export const FUNNEL_DEFS = [
  { step: "Visit → signup", def: "Unique visitors who create an account (consent-gated analytics)." },
  { step: "Signup → verified", def: "Promoter accounts reaching approved verification." },
  { step: "Verified → first selection", def: "Activation: first selected campaign application (promoter)." },
  { step: "Order → proof → approval", def: "Delivery funnel with revision/dispute leakage named." },
  { step: "Cohort D7 / D30", def: "Share of a signup cohort still active at day 7 / 30 — definition preview, targets owner-open." },
  { step: "NPS / CSAT", def: "Post-order and post-ticket surveys; small samples labelled, never inflated." },
] as const;
export const ANALYTICS_NOTE =
  "Analytics/KPI preview only: no tracker fires beyond necessary cookies until the " +
  "owner picks the tool and consent model; retention period labelled in privacy. " +
  "KPI targets and alert thresholds are owner-open examples, not commitments.";
export const ALERTS_NOTE =
  "Error/alert preview: P1 = money frozen wrongly, auth down, payout failure spike; " +
  "P2 = queue backlog, error-rate rise, rail rejects. Threshold numbers are " +
  "examples for the owner to set — nothing pages anyone yet.";
export const INCIDENT_NOTE =
  "Incident runbook preview: detect → banner on status page → kill-switch the " +
  "affected path → templated user update (BN+EN) → post-mortem in audit log. " +
  "Backup/DR: Firestore export schedule + restore test before live money; status " +
  "subscriptions (email) start when sending is enabled — honestly labelled until then.";
export const PLAN_30 = [
  "Days 1–7: watch verification/payout queues daily, fix top support macros, no new features",
  "Days 8–14: first cohort D7 read, dispute/revision pattern review, rail reject analysis",
  "Days 15–21: promoter activation push, SEO/content from real search terms, CSAT review",
  "Days 22–30: D30 cohort, unit-economics review with real numbers, owner Go/No-Go on phase 2",
] as const;
export const SUPPORT_MACROS = [
  { id: "verify_wait", en: "Your verification is in review. We check profile, socials and portfolio; if anything is missing we will name it here.", bn: "আপনার ভেরিফিকেশন রিভিউতে আছে। প্রোফাইল, সোশ্যাল লিংক ও পোর্টফোলিও যাচাই করা হচ্ছে; কিছু বাকি থাকলে এখানেই জানানো হবে।" },
  { id: "payout_batch", en: "Your payout is in the next manual batch. Timing is confirmed on the request; a failed payout returns to your wallet.", bn: "আপনার পেআউট পরের ম্যানুয়াল ব্যাচে আছে। সময় রিকোয়েস্টেই নিশ্চিত করা হয়; পেআউট ব্যর্থ হলে অর্থ ওয়ালেটে ফেরত আসবে।" },
  { id: "dispute_frozen", en: "A dispute is open, so held money stays frozen while both sides submit evidence. You will be notified of the decision and appeal path.", bn: "ডিসপিউট খোলা আছে, তাই দুই পক্ষের প্রমাণ যাচাই পর্যন্ত হেল্ড অর্থ ফ্রিজ থাকবে। সিদ্ধান্ত ও আপিলের পথ জানানো হবে।" },
  { id: "never_otp", en: "We will never ask for your PIN, OTP or password. Anyone asking is not us — report it.", bn: "আমরা কখনো আপনার PIN, OTP বা পাসওয়ার্ড চাইব না। কেউ চাইলে সে আমরা নই — রিপোর্ট করুন।" },
] as const;
export const REFERRAL_GUARDS =
  "Planned referral fraud guards (preview, not enforced yet): self-referral and " +
  "duplicate-account checks would need server-side enforcement before any reward " +
  "could launch (owner-open: credit vs cash, trigger, caps). Nothing is blocked, " +
  "recorded or rewarded today, and no amount is promised.";
export const LEGAL_LANG_NOTE =
  "Legal language parity: Bangla + English are the governing texts; Hindi/Nepali " +
  "legal pages stay available as labelled previews until certified translation — " +
  "languages are never disabled. Breach-notification and AML/tax statements are " +
  "counsel-open previews.";
export const A11Y_NOTE =
  "Accessibility/mobile preview: 44px touch targets, Bangla line-height that never " +
  "clips conjuncts, keyboard focus visible, screen-reader labels on every control, " +
  "tables become stacked rows on small screens, offline shell for the PWA. Perf " +
  "budget for low-end Android stays owner-open.";

export const SEO_NOTE =
  "SEO honesty preview: meta/OG/Twitter and per-route canonical are checked; language is a client preference, so no localised URLs or hreflang are claimed. " +
  "sitemap and robots are checked each iteration; schema only repeats facts shown on " +
  "the page (no invented ratings, prices or authors). Hindi/Nepali content is real but " +
  "thinner than Bangla/English — labelled, never machine-padded. E-E-A-T author lines " +
  "are preview until real authors are named. Sample campaigns/profiles and demo category counts are never indexed as live supply, and private order/dashboard data is never in the sitemap; " +
  "claims on any page must trace to the claim registry.";
export const SEO_CHECKS = [
  "Title/description/OG/Twitter per route; canonical per route, no hreflang without localised URLs",
  "Sitemap: public routes only, honest lastmod, no dashboard/order URLs",
  "Robots: dashboard, checkout, status and report disallowed; sitemap linked",
  "Schema: Organization/WebSite/FAQ/Breadcrumb only — no fake rating/review/offer",
  "Internal links: every claim links to /claims, /trust or /view-verification",
  "hi/ne thin content labelled preview; author bylines preview until named",
] as const;

// ---------- Iteration 18 addendum: Go/No-Go tiers, hypercare, finance,
// Gemini Loop71/72 previews. Preview GO (sandbox), real-money NO-GO
// until proven — separable: preview can ship, real money cannot yet.
export const GO_NO_GO = {
  verdict: "Preview GO (sandbox/demo) · Real-money NO-GO until must-fix items are proven with live rails, KYC and ledger tests.",
  must: [
    "KYC + payout name-match proven end-to-end (raw ID never stored)",
    "Admin RBAC + 2FA + dual-control payout rehearsed with two people",
    "Per-rail ledger reconciliation + daily close with exception ageing",
    "Legal: terms/refund/fee-VAT-TDS signed off (BN+EN governing)",
    "Rail fencing: all rails displayed, enablement/manual-review proven per rail",
    "Order proof standard (Day 0/3/7, native analytics) tested on real posts",
  ],
  should: [
    "Mobile dashboard readability + Bangla font clipping checks on low-end Android",
    "Accessibility pass: keyboard, screen reader, contrast, touch targets",
    "SEO/meta/hreflang + hi/ne thin-content labelling",
    "Analytics consent + KPI definitions wired (preview until tool chosen)",
    "Support macros BN+EN approved, escalation path staffed",
    "Backup/DR restore test actually performed, not just planned",
  ],
  defer: ["Referral rewards/growth mechanics", "Paid placement / Pro upsell optimisation", "New deal types beyond logo-per-million"],
} as const;
export const HYPERCARE = [
  "14-day hypercare: named roles (ops lead, finance, support, on-call) + daily war-room check",
  "Metrics watched: verification queue age, payout failures, dispute rate, rail rejects, error rate (thresholds owner-open examples)",
  "Incident triggers: pause deposits / freeze payouts / fence a rail / rollback release — each pre-authorised, none silent",
  "Feedback triage: money/safety first, then blocking bugs, then polish; every item gets an owner",
  "Exit criteria: queues within aim for 3 straight days, zero unexplained ledger exceptions, support backlog cleared",
] as const;
export const FINANCE_PREVIEW = [
  "Double-entry chart preview: brand deposits, held liability, creator payable, fee income, refunds — every movement two-sided",
  "Per-rail reconciliation: provider statement vs ledger, exceptions aged (0–1d / 2–3d / 4d+) with daily close sign-off",
  "Dual-control extras: cooling-off for new payout details, idempotency keys so a retry never double-pays, audit fields (who/when/before/after)",
  "Rail kill switches per rail (display stays, enablement pauses) + dispute freeze tied to the same ledger",
  "CSV exports: checksum line + PII masked by default; unmasking audited and owner-open",
  "Finance Go/No-Go tests: test deposit→hold→release→payout→refund on each enabled rail before real money",
] as const;
export const LOGO_SELF_CHECK = [
  "Logo visible at phone size without zooming; not covered by captions/UI safe areas",
  "Aspect ratio un-stretched, transparent background clean, colours match asset pack",
  "On screen for the agreed seconds; mention + #ad disclosure present",
  "Self-check is a helper — final judgement is the proof standard + evidence review",
] as const;
export function milestonePreview(targetViews: number, countedViews: number, amount: number) {
  const pct = targetViews > 0 ? Math.min(100, Math.round((countedViews / targetViews) * 100)) : 0;
  const proRata = Math.round((amount * Math.min(countedViews, targetViews)) / Math.max(1, targetViews));
  return { pct, proRata, note: "Illustrative pro-rata preview only — not the dispute decision, over-delivery never auto-charges beyond the order amount." };
}
export const DISPUTE_TIMELINE = [
  "Dispute opened → held money frozen immediately, freeze state + audit entry shown to both sides",
  "Evidence window: both sides submit dated native-analytics counts + live link (expiry pauses while dispute is open)",
  "Review → decision with named reason → appeal with new evidence",
  "No countdown promise: timers shown are internal working aims until the owner locks SLAs",
] as const;
export const STATE_GUARDS2 = [
  "Campaign: draft→in-review→live→closing→selection→delivery→completed; illegal jumps rejected (e.g. draft→completed)",
  "Proof: none→submitted→revision/approved/disputed; approved proof cannot be edited, only superseded by a new version",
  "Wallet: held→releasable→available→payout-requested→paid/failed; failed returns to available, never vanishes",
  "Dispute: open→evidence→under-review→resolved/appealed; money stays frozen through appeal",
  "Delete guard: accounts/orders with held money, open disputes or legal hold cannot be deleted — stepped request only",
  "Fixture states: demo data is labelled fixture/sample everywhere and never mixes with real records",
] as const;
export const PLATFORM_VIEW_DEFS = [
  "Facebook: views as reported by Meta native analytics for the live post, dated",
  "TikTok: views from TikTok analytics on the live video, dated",
  "YouTube: views from YouTube Studio on the live video, dated (Shorts counted as the platform counts them)",
  "Instagram: plays/views from Instagram insights on the live reel, dated",
  "Disclosure checklist per platform: #ad in caption + verbal mention where the package includes it",
] as const;
export const IP_TAKEDOWN_NOTE =
  "IP/takedown preview: rights holders can report via /report with the order/campaign " +
  "ID; a credible claim freezes release pending review (freeze is review, not a " +
  "verdict), counter-notice/appeal path named. Retention vs legal hold: deletion " +
  "pauses for records under dispute/legal hold. Fraud-ring review: linked accounts/" +
  "devices/payout identities reviewed together; messaging abuse (spam, contact-leak, " +
  "harassment) warns then restricts. TTL/appeal/cross-border rules owner-open.";
export const LOCALE_OVERFLOW_NOTE =
  "Locale overflow checks: bn/hi/ne strings tested at 320px width — buttons wrap, " +
  "never clip; numbers/dates localise (bn-BD/en-GB/hi-IN/ne-NP); long Bangla " +
  "conjuncts keep full line-height.";

// ---------- Iteration 18 addendum 2: liquidity/activation/retention +
// implementation schemas (Qwen C5R3, Gemini Loop73). Preview only.
export const GROWTH_PREVIEW = [
  "Liquidity seed preview: founding creators/brands onboarded manually first; demo inventory is removed only as real profiles replace it — never mixed or relabelled as real",
  "Demo-to-real switch: fixture switcher (demo / live) per environment, demo records carry fixture flags and are excluded from KPIs, payouts and search ranking",
  "Activation Day1/3/7 preview: Day1 profile complete, Day3 first application/campaign, Day7 first order/proof — nudges stop after activation, targets owner-open",
  "Retention preview: saved-search alerts, order milestones, payout confirmations; marketing off by default, critical alerts always on",
  "Event taxonomy preview: signup, verification_state, campaign_published, application_state, order_state, proof_submitted, dispute_state, payout_state — each with actor, entity id, timestamp, no PII in event names",
] as const;
export const IMPL_PREVIEW = [
  "Schemas/enums preview: order/campaign/application/dispute/payout states are closed enums; illegal transitions rejected server-side when backend lands",
  "Permission matrix preview: role × action table (support/moderator/finance/admin) enforced in rules, not just hidden UI",
  "Parity checklist: bn/en/hi/ne keys, help/blog bodies, legal labels — checked by selftest each iteration",
  "Idempotency/audit harness preview: every money write carries an idempotency key + audit entry; retries replay safely, harness tests double-submit",
  "Build slices behind flags with rollback: ship dark, enable per cohort, rollback = flag off (data/audit never rolled back)",
  "Cost-allocation / sample-threshold / referral-trigger choices stay owner-open previews; rails remain displayed",
] as const;

// ---------- Iteration 18 addendum 3: journeys/acceptance/gates, cohort,
// ops cadence, scorecard, do-not-build, STRIDE, counsel inventory,
// Phase-2 requests/messaging, UX system, architecture options,
// measurement, backlog BL01-12, Slice A, OAuth ownership/fraud/iOS.
// All preview; 38 owner decisions stay open; rails displayed.
export const JOURNEYS = [
  "Guest: browse creators/campaigns → eligibility (no fake %) → signup with intent preserved",
  "Creator: signup → verification steps → packages/portfolio → apply → proof → payout",
  "Brand: signup → brand verification → campaign → select → fund (preview) → approve/dispute",
  "Support: ticket → macro reply → escalate money/safety → CSAT",
  "Moderator: verification/campaign/report queues → needs-info/strike with appeal",
  "Finance: payout batch → dual-control approval → reconciliation → exception ageing",
  "Admin: RBAC/flags/kill switch → audit review → Go/No-Go evidence",
  "Owner: decision log → thresholds/caps → Preview/Pilot/RealMoney gate calls",
] as const;
export const ACCEPTANCE = [
  "AC-01 Reserved usernames rejected; /admin never a profile",
  "AC-02 All rails displayed; manual-review fencing shown before selection",
  "AC-03 No public split/margin anywhere (calculator, cards, CSV, notifications)",
  "AC-04 Closed campaigns never listed as open; demo labelled and segregated",
  "AC-05 Dispute freezes held money in UI + audit entry",
  "AC-06 Dual-control: preparer cannot approve own payout batch",
  "AC-07 i18n parity bn/en/hi/ne; locale overflow checked at 320px",
  "AC-08 Demo/sandbox writes blocked; admin link hidden from guest/demo nav",
  "AC-09 Self-dealing blocked (own profile/campaign/review)",
  "AC-10 Selftest + build + dead-link clean before every push",
] as const;
export const GATES = [
  "Preview gate: sandbox/demo GO now — no real money, fixtures labelled",
  "Pilot gate: conditional — capped cohort, invite-only, one rail sequence at a time, stop rules armed",
  "RealMoney gate: NO-GO until must-fix proven (KYC, RBAC/2FA, ledger, legal, rail fencing, proof)",
] as const;
export const RISK_REGISTER = [
  "Fake/bought views → native-analytics proof, fraud flags, appeal",
  "Off-platform payment leakage → direct-route fencing + contact-leak moderation",
  "Payout to wrong person → name-match, cooling-off, dual control",
  "Admin insider abuse → RBAC, 2FA, append-only audit, deprovisioning",
  "Legal/tax misstatement → qualified wording, counsel inventory, no invented tax",
  "Liquidity cold start → manual seed cohort, demo never relabelled real",
] as const;
export const COPY_STRINGS = [
  "Rail fence: \"Displayed does not mean enabled — availability confirmed at order.\"",
  "Disclosure: \"#ad — paid logo placement\" in caption + mention where included",
  "Pro-rate: \"Illustrative preview only — not the dispute decision.\"",
  "Hold: \"Held under order terms; release after approval or dispute decision.\"",
  "Zero state: \"Nothing here yet — real records appear after your first order.\"",
  "Delete: \"Deletion is a stepped request; held money is never deleted.\"",
  "Fixtures: \"Sample/demo data — not real creators, campaigns or money.\"",
] as const;
export const COHORT_PREVIEW = [
  "Controlled cohort: invite caps per week (owner-open), rail sequence one-at-a-time, stop rules on payout failure/dispute spike",
  "Dual-control evidence: preparer + approver + timestamps stored per batch; manual-review queue for bank/card/Binance/OKX/UPI",
  "Moderation workflows: report triage by urgency, bulk actions audited, evidence viewer, impersonation is read-only + banner + audit (never silent)",
  "Admin console: queues/SLA timers (internal aims), kill switches per path, hypercare metrics daily",
] as const;
export const OPS_CADENCE = [
  "Daily: queue ages, payout failures, dispute/report triage, ledger exceptions",
  "Weekly: cohort/retention read, macro updates, localization gate, QA sample of reviewer decisions",
  "Queue priority T1 money/safety, T2 verification/campaign, T3 general (SLA placeholders owner-open)",
  "Runbooks RBK-SEC-01..06 preview: auth outage, payout failure, fraud spike, data leak, rail outage, admin compromise",
  "IAM: joiner/mover/leaver deprovisioning same-day; reviewer QA sampling; QA matrix + rollback/restore rehearsed",
] as const;
export const SCORECARD = [
  "Post-hypercare scorecard RAG: queues, payout success, dispute rate, CSAT, ledger exceptions (evidence pack excludes demo data)",
  "Iteration backlog must/should/could behind flags with rollback per slice",
  "Scaling: queue staffing vs volume, cost per order placeholders — no invented unit economics",
  "Growth experiments guardrails EXP01-04: hypothesis, cap, kill trigger, no pay-to-win, no fake badges",
  "30/60/90 roadmap preview: stabilise → pilot expand → real-money gate review",
] as const;
export const DO_NOT_BUILD = [
  "Do-not-build-yet: pay-to-win ranking, fake/paid badges, locked public rate, referral cash payout",
  "Anti-pay ranking: Pro never buys position; sponsored placement, if ever, labelled",
  "Liquidity segments by category/district/platform; saved creators + rehire supported; referral fraud hold before any reward",
] as const;
export const STRIDE_PREVIEW = [
  "IDOR: owner/participant rules on every doc; guessed IDs return nothing",
  "KYC/credential/OTP: never ask PIN/OTP; 2FA for finance/admin; breach-notification preview",
  "Uploads (when Storage lands): type/size limits, EXIF strip, SSRF-safe link fetching, malware scan — owner-open formats",
  "XSS/CSRF/CSP: escaped rendering, same-site cookies, CSP headers before live money",
  "Offline consent: queued actions re-confirm on reconnect; data classification public/internal/PII/money",
  "Pen-test before RealMoney gate; findings tracked in risk register",
] as const;
export const COUNSEL_INVENTORY =
  "Counsel inventory (NOT legal advice): rail display vs enablement, AML/KYC/age, " +
  "non-escrow held wording, disclosure + fake-views bans, IP takedown/counter-notice " +
  "(/report-ip freeze-as-review), contractor status + tax/VAT/TDS, privacy retention, " +
  "governing law/venue and language precedence (BN/EN governing, hi/ne preview), clause " +
  "placeholders marked [COUNSEL] until signed off.";
export const PHASE2_PREVIEW = [
  "Custom requests: composer → counter (limit owner-open) → expiry → accept converts to order; anti-circumvention fencing",
  "Negotiation safeguards: offers are not orders, no money moves, expiry + round caps, contact-leak scan",
  "Saved creators: collections, filters, alerts, compare; limits owner-open",
  "Realtime messages preview: typing/read receipts, offline queue, moderation + report in-thread; retention/attachments owner-open",
  "Admin finance: KPI + reconciliation across all rails, VAT/TDS export with checksum + PII masking",
  "Shared data/state/flags: one state machine + flag registry across web and future app; data-mapping tests per slice",
] as const;
export const UX_SYSTEM = [
  "Tokens: purple/lime brand, dark text on lime (never white-on-lime), locked card slots (badge/price/CTA positions fixed)",
  "Web-app IA: deep links preserve intent through auth; back returns to the exact list state",
  "Forms: autosave drafts, inline errors naming the fix, eligibility confirmations",
  "WCAG + 4-locale checks at 100%/130% text zoom; low-end performance budgets are placeholders (owner-open constants)",
  "Six fixtures: guest, creator, brand, admin, demo-sandbox, expired-campaign states for QA",
  "Notification prefs: critical always on, marketing off by default (defaults owner-open)",
] as const;
export const ARCH_OPTIONS = [
  "Architecture options preview — none locked, no migration: Firebase (current) vs Postgres vs Hybrid",
  "Equivalence checklist: RLS/rules, private-by-default, backups, background jobs, atomic ledger + idempotency",
  "DLQ for failed jobs, API versioning + cursor pagination, SLO/observability placeholders",
  "Env flags + migrations with rollback; cache invalidation and DR RPO/RTO owner-open",
] as const;
export const MEASUREMENT = [
  "Event taxonomy v1 + metric dictionary: every KPI has a written definition before it is reported",
  "Role dashboards: creator/brand/support/finance views of the same events",
  "Data quality: SRM checks on experiments, analytics-vs-ledger variance flagged, never silently adjusted",
  "Privacy: aggregation floors for small cohorts, retention windows owner-open",
] as const;
export const BACKLOG_BL = [
  "BL01 identity/KYC · BL02 rails/ledger · BL03 proof/counted views · BL04 disputes",
  "BL05 admin RBAC/audit · BL06 campaigns/apply · BL07 messaging · BL08 payouts",
  "BL09 analytics/consent · BL10 support/macros · BL11 SEO/content · BL12 app/PWA",
  "Dependencies: BL02+BL05 before RealMoney; slices A-E sequenced behind flags",
  "Decision log: 38 owner decisions open; RAID (risks/assumptions/issues/dependencies) traced per slice",
  "Verdict stands: Preview GO, Pilot conditional, RealMoney NO-GO; rails displayed",
] as const;
export const SLICE_A = [
  "A01 reserved routes/usernames · A02 design tokens · A03 locked card slots · A04 CTA states",
  "A05 fixtures labelled · A06 locale overflow · A07 rails fencing copy · A08 consent",
  "A09 delete guard · A10 WCAG checks; rollback = flag off; exit = AC-01..10 green",
] as const;
export const OAUTH_FRAUD = [
  "Platform OAuth analytics ownership preview: connect account → ownership proven → native counts for counted views; fallback = dated manual evidence + human check",
  "No scraping: only platform-provided analytics/links the creator authorises",
  "Fraud review preview: 9-point signals (velocity, duplicates, geography, engagement shape…) → human review → appeal; ML never auto-bans (thresholds owner-open)",
  "iOS native vs PWA gate matrix preview: PWA first; native only if push/payments/store policy require it (owner call)",
] as const;

// ---------- Iteration 18 addendum 4: Slice B (Gemini Loop84). Preview.
export const SLICE_B = [
  "B01 auth: email/Google, reserved usernames, password meter, session honesty",
  "B02 RBAC: support/moderator/finance/admin least-privilege, permission matrix in rules",
  "B03 IDOR: owner/participant checks on every doc, guessed IDs return nothing",
  "B04 2FA: required for finance/admin before live money; recovery audited",
  "B05 dual control: payout preparer ≠ approver, cooling-off, idempotency",
  "B06 KYC name-match: ID name = payout holder, raw ID never stored, needs-info named",
  "B07 brand verification + IP: Trade License/business check, takedown freeze-as-review, counter-notice",
  "B08 fraud + masking: 9-point human review/appeal, role-masked prices, CSV PII masking",
  "B09 cold start: liquidity seed cohort, saved creators, rehire as new order, demo never relabelled",
  "B10 SEO + rollback: meta/hreflang/schema honesty, flag-off rollback, exit = AC checks green; 38 decisions open, rails displayed",
] as const;
