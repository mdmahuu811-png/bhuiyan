// Iteration 46 — Duck privacy/analytics audits + ChatGPT UIUX-199
// + Perplexity Round 218 + Arena round 4.
// Copilot permanently dropped by Toufiq 2026-12-14, never counted again.
// Locked: Bhuiyan; wordmark v4 provisional; purple/lime chameleon exact;
// Mascot AI replaces Messages; white simplicity, nav NOT limited.
// Owner-open: rates/advance/contact/mascot name/domain/legal. Rails
// displayed named (bKash/Nagad/Rocket/Upay/Bank/Card/Binance/OKX/UPI),
// displayed != enabled, bn/en/hi/ne enabled, no pay/Blaze, RealMoney NO-GO.
export const PRIV46 = [
  "Duck privacy audit: a data map separates public profile and campaign data from private contact, identity and age, metrics, messages, evidence and payout data, each with purpose, access, sharing and retention stated",
  "Sensitive data stays out of public pages and analytics, essential processing stays separate from optional marketing, analytics and non-essential cookies, and marketing consent is never a condition for verification or support",
  "Retention, deletion, export and correction cover backups and audit records with any defined reason to keep data stated, vendors and transfers list what, why, where, access and deletion, and payout data is never collected or described as live",
] as const;
export const ANALYTICS46 = [
  "Duck analytics audit: events for search, profile, apply, order, proof and views, dispute and payout screens state trigger, properties, source, timestamp and whether the data is real or demo",
  "Payout-screen events record spec views and rail information only, never payment attempts or money movement, and metrics state unit, window, dedupe, exclusions, attribution, source and as-of date with self-reported, estimated and checked kept separate",
  "Properties are minimized with no messages, evidence, identity, contact or credentials, non-essential analytics needs consent, experiments state success, harm and stop rules, and nothing optimizes for deceptive or fake activity",
] as const;
export const CHAT46 = [
  "ChatGPT UIUX-199 Brand Applications-Review Workspace Home is recorded as provisional spec only, owner system options open, none selected, ranked or adopted, and brand review stays independent from creator surfaces",
  "Perplexity Round 218 sitting pack v2 is recorded the same way: mascot name and every owner decision remain blank unless the owner answers, rails stay static in their own neutral strip, and no new design system or component was added",
  "Arena round 4 stays proposals for counsel verification only: its categories-not-brands and Hindi/Nepali-gated suggestions are not adopted, named rails stay displayed and bn/en/hi/ne stay enabled, and real-money launch remains a strict no-go",
] as const;
export function priv46(copy: string): string {
  if (/sell (your )?data|share identity publicly/i.test(copy)) return "priv:sensitive-sharing-blocked";
  return "priv:data-map-ok";
}
export function analytics46(copy: string): string {
  if (/payout completed|earnings guaranteed/i.test(copy)) return "analytics:false-money-event-blocked";
  return "analytics:demo-labelled-ok";
}
export function chat46(copy: string): string {
  if (/trademark cleared|real money live|hi\/ne (disabled|gated off)/i.test(copy)) return "chat46:clearance-or-money-blocked";
  return "chat46:provisional-spec-ok";
}
