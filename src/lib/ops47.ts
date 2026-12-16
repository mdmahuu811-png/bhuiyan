// Iteration 47 — Duck referral/Pro/pricing/calculator audits
// + ChatGPT UIUX-200/201 + Perplexity Rounds 219/220 + Arena round 5
// + Teamily round 1. Duck search audit was requested, not yet returned,
// so no search finding is recorded here.
// Copilot permanently dropped by Toufiq 2026-12-14, never counted again.
// Locked: Iftopia; wordmark v4 provisional; purple/lime chameleon exact;
// Mascot AI replaces Messages; white simplicity, nav NOT limited.
// Owner-open: rates/advance/contact/mascot name/domain/legal. Rails
// displayed named (bKash/Nagad/Rocket/Upay/Bank/Card/Binance/OKX/UPI),
// displayed != enabled, bn/en/hi/ne enabled, no pay/Blaze, RealMoney NO-GO.
export const REF47 = [
  "Duck referral audit: referral bonus, commission and campaign reward stay separate with eligibility, calculation, duration and status stated, and lifetime never means an unconditional entitlement",
  "Attribution is fixed before signup by link or code with window, tie and self-referral rules, caps, expiry, reversals and appeal are plain, and fraud flags get human review, never unexplained auto-cancel",
  "The referral dashboard separates estimated, pending, approved, expired, reversed and paid, and in preview every amount is illustrative and not payable, with no withdraw action",
] as const;
export const PRO47 = [
  "Duck Pro audit: Pro cannot purchase ranking, matching, selection, verification or dispute outcomes, and the 999 dollar per year figure stays a preview, not a live offer, until currency, tax and renewal are confirmed",
  "Earned, paid, active, expired and cancelled stay separate, paid means a real transaction only, and the Pro badge shows subscription status only, never identity, quality, trust or ownership",
  "Renewal, cancel, grace and refund terms come before signup, cancelling is accessible with end date and remaining access confirmed, and fairness tests review tier differences periodically",
] as const;
export const PRICE47 = [
  "Duck pricing audit: the per-million rate states the counted metric, period, source, rounding, exclusions, cap and minimum, before or after fee and tax, with packages and add-ons itemized into one total",
  "The 5 percent fee and first-job-free stay illustrative previews with base, eligibility and abuse rules to confirm, VAT, TDS, invoice and FX source and timestamp are stated, and held is never escrow",
  "Duck calculator audit: Views, Cost, Budget and Share modes carry inputs over, show calculation order and itemized pre-fee, fee, tax, FX and rounding, and every output is an estimate, never a quote, earnings or amount due",
] as const;
export const CHAT47 = [
  "ChatGPT UIUX-200 Creator Earnings and UIUX-201 Brand Orders are recorded as provisional spec only, owner system options open, none selected, ranked or adopted",
  "Perplexity Rounds 219 and 220 are recorded the same way: mascot name and every owner decision remain blank unless the owner answers, rails stay static in their own neutral strip, mascot whole and uncropped",
  "Arena round 5 mascot-name candidates and Teamily round 1 spec document stay proposals only, no name selected or cleared, categories-not-brands and Hindi/Nepali-gated suggestions not adopted, named rails stay displayed, bn/en/hi/ne stay enabled, and real-money launch remains a strict no-go",
] as const;
export function ref47(copy: string): string {
  if (/lifetime guaranteed|withdraw referral/i.test(copy)) return "ref:lifetime-promise-blocked";
  return "ref:illustrative-ok";
}
export function pro47(copy: string): string {
  if (/pro (boosts|buys) (ranking|selection|verification)/i.test(copy)) return "pro:paid-advantage-blocked";
  return "pro:subscription-only-ok";
}
export function price47(copy: string): string {
  if (/guaranteed earnings|final quote|escrow/i.test(copy)) return "price:false-quote-blocked";
  return "price:estimate-labelled-ok";
}
export function chat47(copy: string): string {
  if (/name cleared|real money live|hi\/ne (disabled|gated off)/i.test(copy)) return "chat47:clearance-or-money-blocked";
  return "chat47:provisional-spec-ok";
}
