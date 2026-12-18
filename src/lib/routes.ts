// Payment route registry — SINGLE SOURCE OF TRUTH for money display.
// Iteration 8: pricing / checkout / order room / wallet / help all render
// from here so held vs direct, fees, refund-by-stage and payout can never
// contradict each other (the Ajgubi pattern's worst defect).
//
// Owner decisions NOT locked: advance % (preview 25/50/100), exact fee,
// minimum withdrawal, payout timing. Everything below is labelled
// illustrative/preview in the UI until the owner locks policy.
// Qualified wording only: held payment is not a guarantee of views/sales;
// release/refund/dispute follow order terms + evidence review.

export const POLICY_VERSION = "preview-2026-12-14";

export const ADVANCE_OPTIONS = [25, 50, 100] as const; // preview only

export const CREATOR_FEE = {
  illustrativePct: 5, // illustrative math only — final fee not locked
  firstJobFree: true,
  chargedTo: "creator earnings (never added on top of the brand package price)",
} as const;

export const PAYOUT = {
  minWithdrawalIllustrative: 5, // $, illustrative
  window: "manual batches after approval (exact timing shown before you confirm in the live system)",
  methods: ["bKash", "Nagad", "Binance"],
} as const;

export type RefundStage = { stage: string; outcome: string };

export type PaymentRoute = {
  id: "held" | "direct";
  name: string;
  payer: string;
  payee: string;
  holder: string;
  fees: string;
  refundByStage: RefundStage[];
  dispute: string;
  payout: string;
  warning?: string;
};

export const PAYMENT_ROUTES: PaymentRoute[] = [
  {
    id: "held",
    name: "Held route (recommended)",
    payer: "Brand deposits the advance with the platform",
    payee: "Creator, after brand approves the live post (or a dispute decision)",
    holder: "Platform, under the order terms — not the creator, not yet released",
    fees: `Brand pays the package price, nothing on top. Creator fee is illustrative ${CREATOR_FEE.illustrativePct}% of creator earnings, first completed job fee-free (final fee shown before any order is confirmed).`,
    refundByStage: [
      { stage: "Before a creator is picked / work starts", outcome: "Held advance refundable to the brand under the terms" },
      { stage: "Work in progress, no proof yet", outcome: "Held stays frozen until delivery, cancellation agreement, or dispute decision" },
      { stage: "Proof submitted, awaiting approval", outcome: "Brand approves, asks for revision, or opens a dispute with evidence" },
      { stage: "Approved / completed", outcome: "Released to creator wallet — no longer refundable through the platform" },
      { stage: "Dispute open", outcome: "Held money frozen; both sides submit evidence; admin decides release or refund" },
    ],
    dispute: "In-platform dispute freezes held money while evidence is reviewed.",
    payout: `Creator withdraws from wallet (${PAYOUT.methods.slice(0, 5).join(" / ")}…), illustrative minimum $${PAYOUT.minWithdrawalIllustrative}, ${PAYOUT.window}.`,
  },
  {
    id: "direct",
    name: "Direct route (outside held payment)",
    payer: "Brand pays the creator directly (e.g. personal bKash)",
    payee: "Creator immediately",
    holder: "Nobody — money never passes through the platform",
    fees: "No platform fee, and no platform process either.",
    refundByStage: [
      { stage: "Any stage", outcome: "The platform cannot refund money it never held — refund is between brand and creator only" },
    ],
    dispute: "No held money to freeze; support can only mediate with evidence both sides share.",
    payout: "Already with the creator; no wallet step.",
    warning: "Direct payment is outside the held-payment process. The order room marks it clearly so it is never presented as protected.",
  },
];

export const routeById = (id: string) => PAYMENT_ROUTES.find((r) => r.id === id) ?? PAYMENT_ROUTES[0];

/** Itemised checkout math — totals always reconcile: dueNow + dueLater = price. */
export function checkoutMath(price: number, advancePct: number) {
  const dueNow = Math.round((price * advancePct) / 100);
  const dueLater = price - dueNow;
  const feeIllustrative = Math.round((price * CREATOR_FEE.illustrativePct) / 100);
  return {
    price, advancePct, dueNow, dueLater,
    feeIllustrative,
    creatorNetIllustrative: price - feeIllustrative,
    creatorNetFirstJob: price, // first completed job fee-free
  };
}

export type HeldBreakdown = { held: number; releasable: number; refunded: number; disputed: number; released: number };

/** Held-funds breakdown for an order amount + stage. Demo/preview state. */
export function heldBreakdown(amount: number, stage: string): HeldBreakdown {
  const s = stage.toLowerCase();
  if (/dispute/.test(s)) return { held: 0, releasable: 0, refunded: 0, disputed: amount, released: 0 };
  if (/refund|cancel/.test(s)) return { held: 0, releasable: 0, refunded: amount, disputed: 0, released: 0 };
  if (/approved|completed|paid|released/.test(s)) return { held: 0, releasable: 0, refunded: 0, disputed: 0, released: amount };
  if (/proof/.test(s)) return { held: 0, releasable: amount, refunded: 0, disputed: 0, released: 0 };
  return { held: amount, releasable: 0, refunded: 0, disputed: 0, released: 0 };
}

/** Refund outcome text for the current stage, from the held route registry. */
export function refundOutcomeForStage(stage: string): string {
  const s = stage.toLowerCase();
  const rows = PAYMENT_ROUTES[0].refundByStage;
  if (/dispute/.test(s)) return rows[4].outcome;
  if (/approved|completed|paid|released/.test(s)) return rows[3].outcome;
  if (/proof/.test(s)) return rows[2].outcome;
  if (/progress/.test(s)) return rows[1].outcome;
  return rows[0].outcome;
}

// ---------- Campaign consistency (card = detail, expired never live) ----------

export type CampaignLike = {
  title?: string; brand?: string; budget?: number; creatorsNeeded?: number;
  applied?: number; deadline?: string; deadlineDate?: string; status?: string; desc?: string;
};

export function isCampaignClosed(c: CampaignLike): boolean {
  // i402 deadline is a Dhaka calendar day, ends 23:59:59 Asia/Dhaka
  const dlTxt402 = /^\d{4}-\d{2}-\d{2}$/.test(c.deadlineDate || "") ? c.deadlineDate : "";
  const dl402 = dlTxt402 && new Date(dlTxt402 + "T00:00:00Z").toISOString().slice(0, 10) === dlTxt402
    ? Date.parse(dlTxt402 + "T23:59:59+06:00") : NaN; // i402 invalid calendar date never rolls over
  return /expired|closed|paused|completed|cancelled/i.test(c.status || "")
    || (dlTxt402 !== "" && Number.isNaN(dl402)) || (!Number.isNaN(dl402) && dl402 < Date.now())
    || /ended|expired/i.test(c.deadline || "");
}

export type ConsistencyIssue = { level: "error" | "warn"; msg: string };

/** Publish-time consistency checker: the numbers creators see on the card
 *  must be the numbers on the detail page, and a closed/expired campaign
 *  can never be presented as live. */
export function checkCampaignDraft(d: {
  title: string; brand: string; budget: number; creators: number; days: number; brief: string; advance: number;
}): ConsistencyIssue[] {
  const issues: ConsistencyIssue[] = [];
  if (!d.title.trim()) issues.push({ level: "error", msg: "Campaign title is required — it is the headline on both the card and the detail page." });
  if (!d.brand.trim()) issues.push({ level: "warn", msg: "Brand name is empty — creators will see a placeholder brand." });
  if (!(d.budget > 0)) issues.push({ level: "error", msg: "Budget must be above $0 — card and detail show this exact figure." });
  if (!(d.creators >= 1)) issues.push({ level: "error", msg: "Creators needed must be at least 1 (positions on the card = positions on the detail page)." });
  if (!(d.days >= 1)) issues.push({ level: "error", msg: "Campaign days must be at least 1 — a past deadline would make the campaign expired on publish." });
  if (d.budget > 0 && d.creators >= 1 && d.budget / d.creators < 1000)
    issues.push({ level: "warn", msg: `Budget per creator is $${Math.round(d.budget / d.creators).toLocaleString("en-US")} — quality creators may not apply.` });
  if (!(ADVANCE_OPTIONS as readonly number[]).includes(d.advance))
    issues.push({ level: "error", msg: "Advance must be one of the preview options (25% / 50% / 100%)." });
  if (d.brief.trim().length < 40)
    issues.push({ level: "warn", msg: "Brief is very short — add logo placement, mention, proof and deadline so creators can price the work." });
  return issues;
}
