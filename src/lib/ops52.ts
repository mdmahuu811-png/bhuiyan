// Iteration 52 — owner focus: strong, simple, beautiful, app-like.
// PRIORITY owner order 2026-12-14 15:43: language display order
// everywhere is English, Bangla, Hindi, Nepali (was Bangla first) —
// header/mobile selectors, settings, signup chips, blog/help/contact
// lists, hreflang/sitemap order; all four stay enabled, default and
// saved choice unchanged. Inputs: Duck campaign flow, Arena round 9,
// Teamily round 7, ChatGPT UIUX-207, Perplexity Round 227 — recorded
// provisional spec only, no fabricated findings, owner options blank.
// Locked: Bhuiyan; wordmark v4 provisional; purple/lime chameleon
// exact, small; Mascot AI replaces Messages; en/bn/hi/ne enabled;
// rails displayed named (bKash/Nagad/Rocket/Upay/Bank/Card/Binance/
// OKX/UPI), displayed != enabled; owner-open rates/advance/contact/
// mascot name/domain/legal; no pay/Blaze, RealMoney STRICT NO-GO,
// Copilot permanently dropped, never counted.
export const SIMPLE52 = [
  "Language order English, Bangla, Hindi, Nepali in every menu, list and selector — nothing removed, all four enabled",
  "Categories calm: pick one category first, trending creators folded below, counts stay honest demo",
  "Settings calm: language first with big pills in owner order, notifications and account detail below",
] as const;
export const LANG_ORDER52 = ["en", "bn", "hi", "ne"] as const;
export function simple52(copy: string): string {
  if (/guaranteed|escrow|real money live|withdraw now/i.test(copy)) return "simple52:false-claim-blocked";
  return "simple52:calm-ok";
}
