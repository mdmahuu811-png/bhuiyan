// Iteration 37 — Duck notifications + support + Mascot AI audits +
// ChatGPT UIUX-186 identity owner-review pack. Mistral v1.8 prompt is
// submitted but the account limit is exhausted (~3h unlock), so no
// Mistral content this round — nothing invented in its place.
// Locked: Bhuiyan; wordmark v4 provisional; purple/lime chameleon exact;
// Mascot AI replaces Messages; white simplicity, nav NOT limited.
// Owner-open: rates/advance/contact/mascot name/domain/legal. Rails
// displayed (bKash/Nagad/Rocket/Upay/Bank/Card/Binance/OKX/UPI),
// displayed != enabled, bn/en/hi/ne, no pay/Blaze, RealMoney NO-GO.
export const NOTIF37 = [
  "Duck notifications audit: every event maps trigger to authorised recipient to classification to channel to template version, essential and marketing stay separate and marketing is never bundled into essential consent",
  "Payout notices are illustrative while payments are not enabled and never claim money was sent, held or released; channels in-app, email, SMS, push and digest exist only when available and consented, delivery states are evidence-based",
  "Preferences cover quiet hours, timezone and digest, previews stay privacy-safe with deep links after sign-in, one stable event id deduplicates, and failure, retry and bounce stay auditable",
] as const;
export const SUPP37 = [
  "Duck support audit: six plain categories — order, campaign, dispute, verification, payout, safety — sample tickets labelled, guest access only under a defined policy that never exposes another person's data",
  "No unsupported hours, languages, SLA, human availability or resolution promise is shown; evidence stays minimal, attachment limits are disclosed, sensitive material is restricted and masked",
  "Help search distinguishes articles from tickets, every ticket shows status and next step, reopen, appeal and escalation are defined paths, never a dead end",
] as const;
export const MASC37 = [
  "Duck Mascot AI audit: the assistant is clearly automated, never impersonates a person, never asks for credentials, and makes no payment, payout, verification or dispute decision and no case change",
  "Answers ground in approved versioned Help and policy with source and uncertainty stated, never inventing fees, deadlines or rail availability; Payment, Verification, Payout and Dispute chips route to help or intake only",
  "ChatGPT UIUX-186 identity owner-review pack: provisional wordmark and mascot decisions are packaged for the owner with plain fallback and accessible name Bhuiyan, never registered or final until the owner decides; Mistral v1.8 waits on its message limit, nothing is fabricated for it",
] as const;
export function notif37(copy: string): string {
  if (/money (sent|released|held)|payout sent/i.test(copy)) return "notif:money-claim-blocked";
  if (/marketing.*essential|essential.*marketing/i.test(copy)) return "notif:bundled-consent-blocked";
  return "notif:essential-plain-ok";
}
export function supp37(copy: string): string {
  if (/24\/7|guaranteed response|instant resolution/i.test(copy)) return "support:unsupported-promise-blocked";
  return "support:plain-status-ok";
}
export function masc37(copy: string): string {
  if (/password|otp|pin code/i.test(copy)) return "mascot:credential-ask-blocked";
  if (/i (approved|released|verified|decided)/i.test(copy)) return "mascot:decision-claim-blocked";
  return "mascot:help-only-ok";
}
