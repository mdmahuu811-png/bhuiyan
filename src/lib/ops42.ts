// Iteration 42 — Duck dashboard / order-room audits + ChatGPT UIUX-194/195
// + Perplexity Round 214 motion + Arena gap analysis.
// Copilot permanently dropped by Toufiq 2026-12-14, never counted again.
// Locked: Iftopia; wordmark v4 provisional; purple/lime chameleon exact;
// Mascot AI replaces Messages; white simplicity, nav NOT limited.
// Owner-open: rates/advance/contact/mascot name/domain/legal. Rails
// displayed (bKash/Nagad/Rocket/Upay/Bank/Card/Binance/OKX/UPI),
// displayed != enabled, bn/en/hi/ne, no pay/Blaze, RealMoney NO-GO.
export const DASH42 = [
  "Duck dashboard audit: Brand, Creator and Agency role overviews stay permission-relevant, multi-role switching never loses context, and next actions, orders, applications, campaigns, earnings and support are findable without hunting",
  "Every next action names its actor and deadline with timezone and no false urgency, demo stays prominently labelled and separate from live, and a sample is never presented as a real transaction",
  "Earnings split pending, available, paid and held with currency, dates and links, an estimate is never guaranteed or withdrawable, and empty, loading and error states explain themselves with recovery, never blank or sample-as-live",
] as const;
export const ORDER42 = [
  "Duck order-room audit: the evidence ledger is the money truth and the timeline is the action truth, both append-only with no edit or delete, corrections by reversal entry only, and demo records never mix with real ones",
  "Both sides see the same numbers — final quote before any deposit step, advance held in plain terms never called escrow or guaranteed, funded, draft, live, views-verified and released states kept distinct",
  "Proof is a live post link plus checkpoint views with source and timestamp, a screenshot alone is never enough, and nothing selectable in the room moves money while rails stay displayed only",
] as const;
export const BROWSE42 = [
  "ChatGPT UIUX-194 public browse gateway: destination, search-entry, editorial, minimal-entry and content-preview options stay open owner options, none selected or ranked, with no listings, counts, rankings or featured status invented",
  "Mascot placement stays restrained on public browse and never implies endorsement, verification, popularity or quality, and never discloses private or confidential data; UIUX-195 is recorded as provisional spec only, owner options open",
  "Perplexity Round 214 provisional motion: mascot whole and uncropped, pose changes only as layered crossfades, payment rails static in their own neutral strip with no hover scale or colour motion beyond the focus ring, motion level owner-open",
] as const;
export const ARENA42 = [
  "Arena gap analysis, spec only: audience both sides, trademark clearance for the common Iftopia name, catalog unit-of-sale, dispute ladder, fraud taxonomy, governance and decision rights are P0 gaps before any real-money step",
  "Improvements over the Ajgubi pattern stay proposals: structured Mascot AI deal record, objective acceptance criteria, published dispute ladder, no-funds honesty layer, and Pro rebuilt around reach rather than paywalling getting paid",
  "Arena flagged its own limits: Ajgubi messaging, dispute policy, auto-release and legal structure were unverified there and Bangladesh legal points need counsel, so nothing from Arena locks a rate, advance, contact or legal claim",
] as const;
export function dash42(copy: string): string {
  if (/sample earnings are withdrawable|demo balance is real/i.test(copy)) return "dash:demo-as-live-blocked";
  if (/act now or lose your place/i.test(copy)) return "dash:false-urgency-blocked";
  return "dash:role-overview-ok";
}
export function order42(copy: string): string {
  if (/edit the ledger|delete timeline entry/i.test(copy)) return "order:append-only-blocked";
  if (/screenshot is enough proof/i.test(copy)) return "order:screenshot-only-blocked";
  return "order:ledger-truth-ok";
}
export function browse42(copy: string): string {
  if (/mascot recommends this creator|featured by mascot/i.test(copy)) return "browse:endorsement-blocked";
  if (/top ranked creator guaranteed/i.test(copy)) return "browse:ranking-claim-blocked";
  return "browse:gateway-restrained-ok";
}
export function arena42(copy: string): string {
  if (/escrow guaranteed by Iftopia|funds are insured/i.test(copy)) return "arena:escrow-claim-blocked";
  return "arena:gap-spec-ok";
}
