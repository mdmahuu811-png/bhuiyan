// Iteration 56 — owner focus: strong, simple, beautiful, app-like.
// Language display order locked: English, Bangla, Hindi, Nepali
// (owner 2026-12-14 15:43); all four enabled, saved choice respected.
// Inputs: Duck blueprint/owner/inventory, Arena round 12, Teamily
// round 14, ChatGPT UIUX-214/215, Perplexity Rounds 233/234 —
// provisional spec only, owner options blank, no fabricated findings.
// Locked: Bhuiyan; wordmark v4 provisional; purple/lime chameleon
// exact, small; Mascot AI replaces Messages (no Message button);
// rails displayed named (bKash/Nagad/Rocket/Upay/Bank/Card/Binance/
// OKX/UPI), displayed != enabled; owner-open rates/advance/contact/
// domain/legal; AI/mascot name LOCKED Iftopia (owner 2026-12-14 16:15), no pay/Blaze, RealMoney STRICT NO-GO,
// Copilot permanently dropped, never counted.
export const SIMPLE56 = [
  "Home shows the whole job in 3 calm steps: find, agree terms, proof and counted views",
  "Create campaign opens with one calm line: 3 steps, draft auto-saves, nothing charged in preview",
  "Profile order card adds one trust line: terms agreed before work, proof before release",
  "Iftopia chips follow home and create screens — 4 chips, rest folded; 3D-feel depth: soft glow, contact shadow, gentle float, AI pill, hover lift (no Three.js)",
] as const;
export const LANG_ORDER56 = ["en", "bn", "hi", "ne"] as const;
export function simple56(copy: string): string {
  if (/guaranteed views|escrow|real money live|withdraw now/i.test(copy)) return "simple56:false-claim-blocked";
  return "simple56:calm-ok";
}
