// Iteration 58 — owner focus: strong, simple, beautiful, app-like.
// AI name LOCKED Iftopia. Language order locked: English, Bangla, Hindi, Nepali; all four enabled. Owner direction 2026-12-14:
// complete web marketplace + dedicated Android app (Expo cross-
// platform, NOT a WebView wrapper), same Firebase backend/auth/
// accounts. This iteration prepares the web side: shared core
// (src/lib/shared.ts) the Expo app will reuse.
// Inputs: Duck notifications/pricing/accessibility, Arena round 13
// (platform-defined views, proof tiers, trust lines), Teamily
// rounds 16-17 (Iftopia rename), ChatGPT UIUX-218, Perplexity
// Round 237 — provisional spec only, owner options blank.
// Locked: Iftopia; wordmark v4 provisional; purple/lime chameleon
// exact; Iftopia replaces Messages; rails displayed named
// (bKash/Nagad/Rocket/Upay/Bank/Card/Binance/OKX/UPI), displayed != enabled; owner-open rates/advance/contact/domain/legal;
// no pay/Blaze, RealMoney STRICT NO-GO, Copilot permanently dropped.
export const SIMPLE58 = [
  "Shared core src/lib/shared.ts: tokens, language order, tabs web<->Expo, Firebase project, collections, estimate logic, guardrails",
  "Home calm strip: one account web + Android app, calm notifications, clear pricing (Duck)",
  "Arena 13 trust: each platform counts views differently, platforms can remove views later",
  "Iftopia chip: web and app same account?",
  "Clean Iftopia chat (owner direct): avatar + name + AI pill, warm greeting, max 4 chips, pill composer Ask Iftopia, tiny human link; demo threads/templates/option lists removed from chat",
] as const;
export const LANG_ORDER58 = ["en", "bn", "hi", "ne"] as const;
export function simple58(copy: string): string {
  if (/guaranteed views|escrow|real money live|withdraw now|app is live on play store/i.test(copy)) return "simple58:false-claim-blocked";
  return "simple58:calm-ok";
}
