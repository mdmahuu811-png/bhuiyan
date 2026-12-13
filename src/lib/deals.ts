// Iteration 13: structured negotiation offers, ranking transparency and
// account data rights. Pure logic, no owner economics locked: every amount
// is user-entered, an offer is not an order and no money moves on an offer.

export type OfferInput = {
  amount: number; videos: number; days: number; expiryHours: number; note: string;
};
export type OfferRecord = OfferInput & {
  id: string; creatorUsername: string; creatorName: string;
  round: number; status: "sent" | "countered" | "accepted" | "declined" | "expired";
  sentAt: string; expiresAt: string;
};

export const OFFER_EXPIRY_OPTIONS = [24, 48, 72] as const;
export const MAX_OFFER_ROUNDS = 5;
export const OFFER_NOTE =
  "An offer is not an order and no money moves yet. If the creator accepts, " +
  "the agreed amount, videos and delivery days are frozen into the order " +
  "terms at checkout. Either side can decline; an unanswered offer simply " +
  "expires. Paying outside the platform removes held-payment protection.";

// Validation returns i18n error keys; empty list = valid.
export function validateOffer(o: OfferInput): string[] {
  const errs: string[] = [];
  if (!Number.isFinite(o.amount) || o.amount < 100) errs.push("offerErrAmount");
  if (!Number.isInteger(o.videos) || o.videos < 1 || o.videos > 100) errs.push("offerErrVideos");
  if (!Number.isInteger(o.days) || o.days < 1 || o.days > 90) errs.push("offerErrDays");
  if (!OFFER_EXPIRY_OPTIONS.includes(o.expiryHours as 24 | 48 | 72)) errs.push("offerErrDays");
  if (o.note.trim().length > 500) errs.push("offerErrNote");
  return errs;
}

// Maths from user-entered numbers only. Estimated views use the creator's
// average views per video (sample/reported — see metric provenance), so the
// per-million figure is an estimate for comparison, never a view promise.
export function offerMath(amount: number, videos: number, avgViews?: number) {
  const perVideo = videos > 0 ? Math.round(amount / videos) : 0;
  const estViews = avgViews && videos > 0 ? avgViews * videos : null;
  const estPerMillion = estViews ? Math.round(amount / (estViews / 1_000_000)) : null;
  return { perVideo, estViews, estPerMillion };
}

export function makeOffer(
  input: OfferInput, creatorUsername: string, creatorName: string,
  round = 1, now = new Date(),
): OfferRecord {
  return {
    ...input, note: input.note.trim(),
    id: "OFF-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
    creatorUsername, creatorName,
    round: Math.min(Math.max(1, round), MAX_OFFER_ROUNDS),
    status: "sent", sentAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + input.expiryHours * 3_600_000).toISOString(),
  };
}

// A counter-offer is a new round on the same negotiation, capped so neither
// side is spammed; after the cap the sides continue in messages or walk away.
export function counterOffer(prev: OfferRecord, input: OfferInput, now = new Date()): OfferRecord | null {
  if (prev.round >= MAX_OFFER_ROUNDS) return null;
  return makeOffer(input, prev.creatorUsername, prev.creatorName, prev.round + 1, now);
}

export function offerState(o: OfferRecord, now = new Date()): OfferRecord["status"] {
  if ((o.status === "sent" || o.status === "countered") && new Date(o.expiresAt) <= now) return "expired";
  return o.status;
}

export function offerMessage(o: OfferRecord): string {
  return [
    `Structured offer ${o.id} (round ${o.round}/${MAX_OFFER_ROUNDS}): ` +
    `৳${o.amount.toLocaleString("en-IN")} for ${o.videos} video(s), ` +
    `delivery in ${o.days} day(s), offer expires ${o.expiresAt.slice(0, 16).replace("T", " ")} UTC.`,
    o.note ? `Note: ${o.note}` : "",
    "Please accept, counter or decline here. No money moves until an order is funded under its terms.",
  ].filter(Boolean).join("\n");
}

// ---- Ranking transparency ----
// Every directory sort is a single named factor the visitor chose. There is
// no paid placement: Pro, referral or payment never buys a higher position,
// and if sponsored placement ever launches it must carry a visible label.
export const NO_PAID_PLACEMENT =
  "No paid placement: nobody can pay to rank higher here. Pro is a plan " +
  "with more portfolio/package slots — it does not buy position. If " +
  "sponsored placement ever launches, it will be labelled Sponsored.";
export const CREATOR_SORT_KEYS: Record<string, string> = {
  popular: "sortPopular", views: "sortViews", followers: "sortFollowers",
  rating: "sortRating", "price-low": "sortPriceLow", "price-high": "sortPriceHigh",
};
export const CAMPAIGN_SORT_KEYS: Record<string, string> = {
  newest: "sortNewest", budget: "sortBudget",
  "per-creator": "sortPerCreator", slots: "sortSlots",
};

// ---- Account data rights ----
// Device keys this site stores; the export includes exactly these (when
// present) plus the signed-in user's own account document. Passwords and
// payment secrets are never stored by this site and never exported.
export const DEVICE_DATA_KEYS = [
  "bhuiyan-lang", "bhuiyan-saved", "bhuiyan-recent", "bhuiyan-recent-searches",
  "bhuiyan-saved-searches", "bhuiyan-campaign-draft", "bhuiyan-profile",
  "bhuiyan-packages", "bhuiyan-holds", "bhuiyan-my-reports", "bhuiyan-blocked",
  "bhuiyan-currency", "bhuiyan-cookie-choice",
] as const;

export function buildDataExport(account: Record<string, unknown> | null,
  device: Record<string, unknown>, exportedAt = new Date()) {
  return {
    exportedAt: exportedAt.toISOString(),
    note: "Your bhuiyan data export. Account = your signed-in account document " +
      "(null when exported as a guest). Device = data stored in this browser. " +
      "Passwords and payment secrets are never stored or exported.",
    account, device,
  };
}

// Deletion is a request, not an instant erase: open orders and held money
// must finish first so neither side loses money or proof.
export const DELETION_STEPS = [
  "You send the request here (recorded on your account).",
  "Open orders complete or cancel first — held money is never deleted.",
  "Profile, packages and public pages are removed; order/proof records " +
    "needed for disputes and accounting are kept only as long as required.",
  "You get a confirmation in-app when deletion is done.",
] as const;
