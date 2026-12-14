// Iteration 54 — owner focus: strong, simple, beautiful, app-like.
// Language display order locked: English, Bangla, Hindi, Nepali
// (owner 2026-12-14 15:43) — selectors, onboarding, lists, hreflang;
// all four enabled, saved choice respected, nothing removed.
// Inputs: Duck work/you/mascot/visual, Arena round 10, Teamily
// round 11, ChatGPT UIUX-211, Perplexity Round 231 — provisional
// spec only, owner options blank, no fabricated findings.
// Locked: Bhuiyan; wordmark v4 provisional; purple/lime chameleon
// exact, small; Mascot AI replaces Messages (no Message button);
// rails displayed named (bKash/Nagad/Rocket/Upay/Bank/Card/Binance/
// OKX/UPI), displayed != enabled; owner-open rates/advance/contact/
// mascot name/domain/legal; no pay/Blaze, RealMoney STRICT NO-GO,
// Copilot permanently dropped, never counted.
export const SIMPLE54 = [
  "Home first screen app-like: one question, search, two big actions (find creators, start campaign), language line English Bangla Hindi Nepali",
  "Visual tokens one system: canvas, surface, radius, spacing, soft shadow, 44px touch, visible focus",
  "Mascot AI chips follow the screen: Work next step, Your profile, Compare creators — 4 chips, rest folded",
] as const;
export const LANG_ORDER54 = ["en", "bn", "hi", "ne"] as const;
export const TOKENS54 = { canvas: "#faf9fc", surface: "#ffffff", radius: 20, touch: 44 } as const;
export function simple54(copy: string): string {
  if (/guaranteed|escrow|real money live|withdraw now/i.test(copy)) return "simple54:false-claim-blocked";
  return "simple54:calm-ok";
}
