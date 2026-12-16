// Iteration 43 — Duck checkout audit + ChatGPT UIUX-196
// + Perplexity Round 215 + Arena round 2.
// Copilot permanently dropped by Toufiq 2026-12-14, never counted again.
// Locked: Iftopia; wordmark v4 provisional; purple/lime chameleon exact;
// Mascot AI replaces Messages; white simplicity, nav NOT limited.
// Owner-open: rates/advance/contact/mascot name/domain/legal. Rails
// displayed (bKash/Nagad/Rocket/Upay/Bank/Card/Binance/OKX/UPI),
// displayed != enabled, bn/en/hi/ne, no pay/Blaze, RealMoney NO-GO.
export const CHECKOUT43 = [
  "Duck checkout audit: the full price is shown before any confirmation step with currency, unit and what is included, fee, VAT and tax lines are labelled illustrative or to-confirm and never silently zero, and the demo banner states no real payment, funding or refund happens here",
  "Advance choices 25, 50 and 100 percent stay selectable previews with their consequences explained before confirmation, the advance percentage itself remains an owner decision, and held is described in plain terms, never called escrow, insured or guaranteed",
  "Nothing selectable at checkout moves money while payments are not enabled, rails stay displayed only with equal treatment, and refund-to-original, dispute and cancellation consequences are stated before, not after, any confirm step",
] as const;
export const CHAT43 = [
  "ChatGPT UIUX-196 is recorded as provisional spec only, owner system options open, none selected, ranked or adopted, and no specific title or finding is fabricated beyond what was handed over",
  "The purple and lime chameleon mascot stays exactly as character and colour, restrained on task and money screens, never implying security, verification, endorsement or a payment outcome",
  "Wordmark v4 stays provisional and changeable later if Toufiq dislikes it, Mascot AI replaces Messages and support, and white clean simplicity keeps navigation not limited to four or five options",
] as const;
export const PERP43 = [
  "Perplexity Round 215 is recorded as provisional spec only with owner decisions blank: mascot name, fonts, descriptor, native-script form, exact hex values, icon style and density remain open, not final brand approval or trademark clearance",
  "All displayed payment rails stay displayed in their own neutral payment-methods strip away from the lockup, never inside header, hero or lockup, with equal treatment and no motion beyond the focus ring",
  "The Ajgubi pattern stays the base A-to-Z with research improvements layered on top only, in Bangla, English, Hindi and Nepali, and no owner rate, advance or contact is locked from research consensus",
] as const;
export const ARENA43 = [
  "Arena round 2 is treated as spec and research only: its gap list and improvement proposals stay proposals until Toufiq decides, and unverified Ajgubi or Bangladesh legal points need counsel before any claim is published",
  "Mascot AI may guide, explain and structure intake, but never decides payment, payout, verification or disputes, never asks for credentials or secrets, and always offers a visible human report and appeal route",
  "Real-money launch remains a strict no-go: preview with synthetic demo data only, no custody, licensing, merchant, escrow or guarantee claim, and public split or margin is never shown",
] as const;
export function checkout43(copy: string): string {
  if (/pay now|complete payment/i.test(copy)) return "checkout:real-payment-blocked";
  if (/escrow guaranteed|funds insured/i.test(copy)) return "checkout:escrow-claim-blocked";
  return "checkout:preview-honest-ok";
}
export function chat43(copy: string): string {
  if (/mascot guarantees|mascot verified this/i.test(copy)) return "chat:mascot-claim-blocked";
  return "chat:provisional-spec-ok";
}
export function perp43(copy: string): string {
  if (/trademark cleared|brand approved final/i.test(copy)) return "perp:clearance-claim-blocked";
  return "perp:provisional-open-ok";
}
export function arena43(copy: string): string {
  if (/real money live|payout guaranteed/i.test(copy)) return "arena:real-money-blocked";
  return "arena:spec-only-ok";
}
