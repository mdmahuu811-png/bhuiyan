// Iteration 55 — owner focus: strong, simple, beautiful, app-like.
// Language display order locked: English, Bangla, Hindi, Nepali
// (owner 2026-12-14 15:43); all four enabled, saved choice respected.
// Inputs: Duck migration/prototype, Arena round 11, Teamily round 12,
// ChatGPT UIUX-212/213, Perplexity Round 232 — provisional spec only,
// owner options blank, no fabricated findings.
// Locked: Bhuiyan; wordmark v4 provisional; purple/lime chameleon
// exact, small; Mascot AI replaces Messages (no Message button);
// rails displayed named (bKash/Nagad/Rocket/Upay/Bank/Card/Binance/
// OKX/UPI), displayed != enabled; owner-open rates/advance/contact/
// mascot name/domain/legal; no pay/Blaze, RealMoney STRICT NO-GO,
// Copilot permanently dropped, never counted.
export const SIMPLE55 = [
  "Search cards lead with the rate amount: dollar per 1M views estimate, package-from second, average views never a guarantee",
  "Campaign cards lead with total budget, budget per creator and slots left; secondary chips stay, nothing removed",
  "Profile order card shows selected package amount big with per-1M estimate; Work adds a calm You list",
  "Mascot AI chips follow search, profile and campaign screens — 4 chips, rest folded",
] as const;
export const LANG_ORDER55 = ["en", "bn", "hi", "ne"] as const;
export function simple55(copy: string): string {
  if (/guaranteed views|escrow|real money live|withdraw now/i.test(copy)) return "simple55:false-claim-blocked";
  return "simple55:calm-ok";
}
