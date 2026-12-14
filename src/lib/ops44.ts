// Iteration 44 — Duck payout/dispute/verification audits + ChatGPT UIUX-197
// + Perplexity Round 216 + Arena round 3.
// Copilot permanently dropped by Toufiq 2026-12-14, never counted again.
// Locked: Bhuiyan; wordmark v4 provisional; purple/lime chameleon exact;
// Mascot AI replaces Messages; white simplicity, nav NOT limited.
// Owner-open: rates/advance/contact/mascot name/domain/legal. Rails
// displayed (bKash/Nagad/Rocket/Upay/Bank/Card/Binance/OKX/UPI),
// displayed != enabled, bn/en/hi/ne, no pay/Blaze, RealMoney NO-GO.
export const PAYOUT44 = [
  "Duck payout audit: payout states stay pending, available, held, paid and disputed with currency, dates and the linked order shown, estimates are never called guaranteed or withdrawable, and this preview moves no real money to any rail",
  "Payout destinations stay masked with secure add, update and remove, name-match and destination-change confirmation before any future payout, and displayed rails bKash, Nagad, Rocket, Upay, bank, card, Binance, OKX and UPI remain displayed only, never enabled here",
  "Fees, minimums, timing and refund-to-original are labelled illustrative or to-confirm until Toufiq locks them, the ledger is append-only with reversals only, and nothing selectable pays out while payments are not enabled",
] as const;
export const DISPUTE44 = [
  "Duck dispute audit: opening a dispute freezes release for that order only, evidence is preserved append-only with timestamps, and both sides see the same status, next step, actor and deadline with timezone, no false urgency",
  "Proof is the live post link plus checkpoint views with source and time, screenshots alone are never enough and a view count alone is never verified proof, while silence is never approval unless that was agreed in advance",
  "Mascot AI may explain the dispute steps and structure intake, but never decides the dispute, predicts the outcome or asks for secrets, and a visible human report, review and appeal route always stays available",
] as const;
export const VERIFY44 = [
  "Duck verification audit: account identity, platform ownership and payout identity stay three separate claims, the Verified badge states exactly what was checked and what was not, and unconfirmed is never shown as verified",
  "Verification is never sold and Pro never buys verification, search rank, match or selection, one channel belongs to one Bhuiyan account, and payout identity checks open only before payouts are enabled, nothing to submit yet",
  "Rejection and appeal use plain reason codes in Bangla, English, Hindi and Nepali, private documents are never public, and the mascot never implies security, eligibility or a verification outcome",
] as const;
export const CHAT44 = [
  "ChatGPT UIUX-197 is recorded as provisional spec only, owner system options open, none selected, ranked or adopted, and no specific title or finding is fabricated beyond what was handed over",
  "Perplexity Round 216 is recorded the same way: mascot name, fonts, descriptor, native-script form, exact hex values, icon style and density remain blank, not final brand approval or trademark clearance",
  "Arena round 3 stays spec and research only, its proposals remain proposals until Toufiq decides, unverified legal points need counsel, and real-money launch remains a strict no-go with rails displayed fencing only",
] as const;
export function payout44(copy: string): string {
  if (/withdraw now|payout sent/i.test(copy)) return "payout:real-payout-blocked";
  if (/guaranteed earnings|instant payout/i.test(copy)) return "payout:guarantee-blocked";
  return "payout:preview-honest-ok";
}
export function dispute44(copy: string): string {
  if (/dispute won|refund guaranteed/i.test(copy)) return "dispute:outcome-claim-blocked";
  return "dispute:evidence-preserved-ok";
}
export function verify44(copy: string): string {
  if (/buy verification|verified guaranteed/i.test(copy)) return "verify:sold-badge-blocked";
  return "verify:claims-separated-ok";
}
export function chat44(copy: string): string {
  if (/trademark cleared|real money live/i.test(copy)) return "chat44:clearance-or-money-blocked";
  return "chat44:provisional-spec-ok";
}
