// Iteration 41 — Duck data-rights / account-settings audits + ChatGPT
// UIUX-193 auth entry + Perplexity Round 213 spacing + Poe checklist.
// Copilot permanently dropped by Toufiq 2026-12-14, never counted again.
// Locked: Iftopia; wordmark v4 provisional; purple/lime chameleon exact;
// Mascot AI replaces Messages; white simplicity, nav NOT limited.
// Owner-open: rates/advance/contact/mascot name/domain/legal. Rails
// displayed (bKash/Nagad/Rocket/Upay/Bank/Card/Binance/OKX/UPI),
// displayed != enabled, bn/en/hi/ne, no pay/Blaze, RealMoney NO-GO.
export const DATA41 = [
  "Duck data-rights audit: access, correction, export, deletion and marketing objection each have one accessible route with receipt, status and result, and any SLA is stated only if supportable",
  "Export scope and format are plain — profile, messages, reviews, campaigns and transactions, with exclusions named; correction works directly and by request, closure versus deletion effects on campaigns, applications, messages, reviews, payouts and balances are shown before confirm",
  "Ongoing orders, disputes and balances are resolved first with retained categories explained, marketing opt-out is separate, retention and anonymization are by category, verification is proportionate with recovery, and denied or limited requests can be appealed",
] as const;
export const SETTINGS41 = [
  "Duck account-settings audit: profile and Brand/Creator/Both/Agency roles change without data loss, language persists, notification type and channel stay optional and separate from essential and marketing",
  "Privacy and contact public visibility are user-controlled with no private leak, payout methods stay masked with secure add, update and remove plus confirm and recovery, password, MFA and recovery are plain",
  "Sessions and devices can sign out selected or all, team and agency access carry role and revoke, export and deletion link to closure effects, and settings are never a paid gate",
] as const;
export const AUTH41 = [
  "ChatGPT UIUX-193 authentication entry home: entry choice, public exit, role context and verification/recovery separation stay open owner options, none selected or ranked, mascot restrained and never implying security, verification or eligibility",
  "No authentication method, provider, password, OTP, passkey or social login is locked from research, secrets are never mascot or AI requests, failure is never blamed on the user and private data is never exposed",
  "Perplexity Round 213 provisional spacing and layout: mascot whole and uncropped with contain sizing, payment rails in their own neutral strip away from the lockup with equal treatment, density and exact tokens remain owner-open",
] as const;
export const POE41 = [
  "Poe checklist, spec only: audience and actors, what logo promotion is, campaign deliverable and completion, discovery and ranking, eligibility and identity, fraud signals, accountable owner and human escalation are P0 before any build",
  "Mascot AI exact job replacing messages, AI limits, refusals and disclosure, personal-data privacy, rights and Bangladesh legal review, reporting, blocking and appeals, and end-to-end journeys stay defined before pilot, with displayed rails carrying no pay action, balance or payment instruction",
  "Poe flagged its own uncertainty: Ajgubi workflows, ranking, fees and safety controls were not verified from public information there, so nothing from Poe locks a rate, advance, contact or legal claim",
] as const;
export function data41(copy: string): string {
  if (/delete everything instantly|no records retained/i.test(copy)) return "data:instant-erasure-blocked";
  if (/export includes other users/i.test(copy)) return "data:third-party-export-blocked";
  return "data:rights-route-ok";
}
export function settings41(copy: string): string {
  if (/public phone by default|show exact address/i.test(copy)) return "settings:private-leak-blocked";
  if (/settings require Pro/i.test(copy)) return "settings:paid-gate-blocked";
  return "settings:user-controlled-ok";
}
export function auth41(copy: string): string {
  if (/mascot verified your identity|share your OTP/i.test(copy)) return "auth:mascot-secret-blocked";
  if (/sign up now or lose/i.test(copy)) return "auth:pressure-blocked";
  return "auth:entry-restrained-ok";
}
export function poe41(copy: string): string {
  if (/pay via displayed rail|send advance to/i.test(copy)) return "poe:zero-money-boundary-blocked";
  return "poe:checklist-spec-ok";
}
