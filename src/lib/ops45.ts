// Iteration 45 — Duck notifications/support/admin/security audits
// + ChatGPT UIUX-198 + Perplexity Round 217 + Z.ai Spec v19.
// Copilot permanently dropped by Toufiq 2026-12-14, never counted again.
// Locked: Bhuiyan; wordmark v4 provisional; purple/lime chameleon exact;
// Mascot AI replaces Messages; white simplicity, nav NOT limited.
// Owner-open: rates/advance/contact/mascot name/domain/legal. Rails
// displayed (bKash/Nagad/Rocket/Upay/Bank/Card/Binance/OKX/UPI),
// displayed != enabled, bn/en/hi/ne, no pay/Blaze, RealMoney NO-GO.
export const NOTIF45 = [
  "Duck notifications audit: every notification states the true event only and never claims a payout, refund, release or ownership change happened when it has not, with the action, deadline and timezone shown plainly",
  "Essential time-sensitive notices for applications, disputes, verification, support and safety stay separate from routine and marketing messages, marketing needs explicit channel consent, and opting out never suppresses essential notices",
  "Sensitive details stay out of lock-screen and SMS text, links open authenticated pages, duplicates are grouped, delivery failures stay visible with a fallback, and no notification uses pressure or implies payment",
] as const;
export const SUPPORT45 = [
  "Duck support audit: Help search comes before a ticket, categories cover orders, campaigns, disputes, verification, payout, safety and general questions, and guests give only minimal contact and context with a secure continuation",
  "Support never asks for payment credentials, identity documents or private evidence in open text, hours, response targets, languages and escalation are stated, and a response target is never a resolution guarantee",
  "Every case shows status, last update, next step, evidence needed and the reopen window, urgent safety or retaliation goes to a restricted human route, and the mascot never implies it is human or decides an outcome",
] as const;
export const ADMIN45 = [
  "Duck admin audit: verification, campaigns, proof and views, disputes, support and safety run as distinct queues with status, priority, owner, deadline and next step, under least-privilege access with routine, sensitive, policy, export and security roles separated",
  "Consequential actions use maker-checker approval, every admin action is audit-logged with actor, time, record, reason and approval, and exports stay permitted, scoped, logged and minimized",
  "Duck security audit: admins use MFA and reauthentication for privileged actions, recovery never bypasses verification, uploads are type and size checked and scanned before staff open them, links are untrusted, and controls never imply escrow or an operational payment rail",
] as const;
export const CHAT45 = [
  "ChatGPT UIUX-198 is recorded as provisional spec only, owner system options open, none selected, ranked or adopted, and no specific title or finding is fabricated beyond what was handed over",
  "Perplexity Round 217 is recorded the same way: mascot name, fonts, descriptor, native-script form, exact hex values, icon style and density remain blank, not final brand approval or trademark clearance",
  "Z.ai Spec v19 stays specification and research only, nothing in it is built, deployed or registered by that round, and real-money launch remains a strict no-go with rails displayed fencing only",
] as const;
export function notif45(copy: string): string {
  if (/payout sent|refund released/i.test(copy)) return "notif:false-event-blocked";
  if (/act now or lose/i.test(copy)) return "notif:pressure-blocked";
  return "notif:true-event-ok";
}
export function support45(copy: string): string {
  if (/send your otp|share your password/i.test(copy)) return "support:secret-request-blocked";
  return "support:trackable-case-ok";
}
export function admin45(copy: string): string {
  if (/export all users|disable audit/i.test(copy)) return "admin:unscoped-action-blocked";
  return "admin:least-privilege-ok";
}
export function chat45(copy: string): string {
  if (/trademark cleared|real money live/i.test(copy)) return "chat45:clearance-or-money-blocked";
  return "chat45:provisional-spec-ok";
}
