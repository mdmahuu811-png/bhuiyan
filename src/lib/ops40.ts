// Iteration 40 — Duck creator profile / campaign builder / onboarding /
// mobile audits + ChatGPT UIUX-191/192 + Perplexity Rounds 211/212.
// Copilot permanently dropped by Toufiq 2026-12-14, never counted again.
// Locked: Iftopia; wordmark v4 provisional; purple/lime chameleon exact;
// Mascot AI replaces Messages; white simplicity, nav NOT limited.
// Owner-open: rates/advance/contact/mascot name/domain/legal. Rails
// displayed (bKash/Nagad/Rocket/Upay/Bank/Card/Binance/OKX/UPI),
// displayed != enabled, bn/en/hi/ne, no pay/Blaze, RealMoney NO-GO.
export const CREATOR40 = [
  "Duck creator profile audit: identity and category are correctable, unconfirmed is never shown as verified, district and languages stay optional and creator-controlled with no precise location exposed",
  "Platform metrics show source and as-of date, combined followers are an aggregate and never unique people, rate per million shows unit, currency, minimum, cap and proration beside packages and add-ons",
  "Availability and contact stay creator-controlled and private, visibility and share controls are explicit, reviews need eligibility and moderation, and Pro never affects search, match, selection, verification or review prominence",
] as const;
export const CAMP40 = [
  "Duck campaign builder audit: structured brief covers deliverables, goals, platforms, timelines and disclosure, with missing or conflicting fields flagged before publish",
  "Logo placement, assets, permitted uses, period and exclusivity are plain language with authority stated; total budget, per-creator rate, cap and advance stay separate and allocations stay within budget",
  "Eligibility and slots are explicit, deadlines carry one consistent timezone, drafts stay unpublished, creator preview is accurate, and moderation status, rejection reasons and material edits notify applicants",
] as const;
export const ONBOARD40 = [
  "Duck onboarding audit: Brand, Creator, Both and Agency are explained and changeable later without losing work, signup stays minimal with details deferred",
  "Intent, role, language and progress are preserved across Bangla, English, Hindi and Nepali, saved state is clear, and resume never repeats finished steps",
  "Terms stay distinct from optional marketing with nothing preselected, verification meaning and pending state are plain, Pro or payment never grants verification, and the coach is brief, dismissible and never hides essential terms",
] as const;
export const MOBILE40 = [
  "Duck mobile audit: header, nav, language, login and CTA fit every width with no clipping, filter drawer preserves context, and dashboard needs no essential horizontal scroll",
  "Checkout costs, currency, fees, taxes, terms and cancel stay readable with no crowded accidental confirmation, touch targets and focus stay reachable, safe areas never cover content",
  "Long Bangla, Hindi, Nepali and English text wraps without overlap, low-bandwidth skeletons show progress with failure recovery; ChatGPT UIUX-191/192 and Perplexity Rounds 211/212 continue as provisional spec only, owner options open, mascot restrained on task screens",
] as const;
export function creator40(copy: string): string {
  if (/verified creator|guaranteed audience/i.test(copy)) return "creator:unconfirmed-claim-blocked";
  if (/exact location|home address/i.test(copy)) return "creator:precise-location-blocked";
  return "creator:profile-honest-ok";
}
export function camp40(copy: string): string {
  if (/unlimited usage forever|all rights transferred/i.test(copy)) return "campaign:rights-overreach-blocked";
  if (/apply now, only \d+ slots left/i.test(copy)) return "campaign:pressure-blocked";
  return "campaign:brief-plain-ok";
}
export function onboard40(copy: string): string {
  if (/marketing consent required|pre-checked/i.test(copy)) return "onboarding:bundled-consent-blocked";
  if (/pay to get verified/i.test(copy)) return "onboarding:paid-verification-blocked";
  return "onboarding:minimal-ok";
}
export function mobile40(copy: string): string {
  if (/desktop only|rotate your phone to continue/i.test(copy)) return "mobile:desktop-only-blocked";
  return "mobile:fits-width-ok";
}
