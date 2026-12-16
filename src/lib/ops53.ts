// Iteration 53 — owner focus: strong, simple, beautiful, app-like.
// Language display order locked everywhere: English, Bangla, Hindi,
// Nepali (owner 2026-12-14 15:43) — onboarding pills, selectors,
// lists, hreflang; all four enabled, saved choice respected.
// Inputs: Duck onboarding/home/search/profile/campaign, Arena round
// 10, Teamily rounds 9-10, ChatGPT UIUX-208/209/210, Perplexity
// Rounds 228/229/230 — provisional spec only, owner options blank.
// Locked: Iftopia; wordmark v4 provisional; purple/lime chameleon
// exact, small; Mascot AI replaces Messages (no Message button);
// rails displayed named (bKash/Nagad/Rocket/Upay/Bank/Card/Binance/
// OKX/UPI), displayed != enabled; owner-open rates/advance/contact/
// mascot name/domain/legal; no pay/Blaze, RealMoney STRICT NO-GO,
// Copilot permanently dropped, never counted.
export const SIMPLE53 = [
  "Onboarding in 3 screens: language (English, Bangla, Hindi, Nepali), role, goal — one choice per screen, skip anytime",
  "Dashboard as Work: needs action, active, done first; KPI wall and analytics folded below",
  "Search toggle Creators/Campaigns keeps your words when you switch",
] as const;
export const LANG_ORDER53 = ["en", "bn", "hi", "ne"] as const;
export function simple53(copy: string): string {
  if (/guaranteed|escrow|real money live|withdraw now/i.test(copy)) return "simple53:false-claim-blocked";
  return "simple53:calm-ok";
}
