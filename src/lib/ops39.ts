// Iteration 39 — Duck Pro/pricing/calculator/search audits + ChatGPT
// UIUX-188/189/190 + Perplexity Rounds 209/210 + Z.ai Spec v17.
// Copilot permanently dropped by Toufiq 2026-12-14, never counted again.
// Locked: Bhuiyan; wordmark v4 provisional; purple/lime chameleon exact;
// Mascot AI replaces Messages; white simplicity, nav NOT limited.
// Owner-open: rates/advance/contact/mascot name/domain/legal. Rails
// displayed (bKash/Nagad/Rocket/Upay/Bank/Card/Binance/OKX/UPI),
// displayed != enabled, bn/en/hi/ne, no pay/Blaze, RealMoney NO-GO.
export const PRO39 = [
  "Duck Pro audit: Pro never buys search rank, match, selection or verification; Pro, verification and ranking stay independent systems with ranking fairness tests showing no preferential treatment",
  "The 999 dollar per year Pro figure is a preview only: currency, interval, renewal, included benefits, badge expiry, cancel, refund and grace states stay explicit, with no unexpected status change and nothing purchasable yet",
  "ChatGPT UIUX-188/189/190 keep admin, settings and notifications mascot-restrained: coach silence on task screens, no urgency, outcome, payment or verification implied by the mascot",
] as const;
export const PRICE39 = [
  "Duck pricing audit: fee is 5 percent illustrative with first job free preview, never an ambiguous fixed amount; per-million rate, unit, minimum, cap, proration, rounding, advance, balance, refund, VAT, TDS, invoice and FX stay owner-open and labelled",
  "Duck calculator audit: Views, Cost, Budget and Share use consistent inputs and outputs with the calculation order shown; currency and assumptions sit beside the result, illustrative only, never a guarantee, quote or amount due, and free to use",
  "Perplexity Rounds 209/210: provisional wordmark decision pack and color tokens stay owner-open, mascot whole and uncropped, payment rails in their own neutral strip, never inside the Bhuiyan lockup",
] as const;
export const SEARCH39 = [
  "Duck search audit: ranking is documented and consistent, Pro, subscription and add-ons never affect placement, relevance or eligibility, and relevance is never paid placement",
  "Bangla, English, Hindi and Nepali native, transliteration and typo matching are tested separately and limited matching is never promised as equivalent; results show platform, metric name, unit and source",
  "Z.ai Spec v17 (698 pages) is recorded as research input only; URL preserves query, filters, sort and pagination, and empty results stay clearly different from errors",
] as const;
export function pro39(copy: string): string {
  if (/pro (boosts|improves) (rank|search|selection)|paid placement/i.test(copy)) return "pro:rank-buying-blocked";
  if (/buy pro now|subscribe now/i.test(copy)) return "pro:not-purchasable-blocked";
  return "pro:independent-ok";
}
export function price39(copy: string): string {
  if (/guaranteed (price|earnings|views)|final rate/i.test(copy)) return "pricing:guarantee-blocked";
  if (/amount due now|pay this amount/i.test(copy)) return "pricing:due-claim-blocked";
  return "pricing:illustrative-ok";
}
export function search39(copy: string): string {
  if (/sponsored relevance|pro first in search/i.test(copy)) return "search:paid-relevance-blocked";
  return "search:fair-ranking-ok";
}
