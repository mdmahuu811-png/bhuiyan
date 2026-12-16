// Iteration 50 — owner focus: strong, simple, beautiful, app-like.
// Inputs: Duck migration/prototype, Teamily round 5, ChatGPT UIUX-205,
// Perplexity Round 225 — recorded provisional spec only, no fabricated
// findings, owner options blank. Locked: Iftopia; wordmark v4
// provisional; purple/lime chameleon exact, small; Mascot AI replaces
// Messages; bn/en/hi/ne enabled; rails displayed named
// (bKash/Nagad/Rocket/Upay/Bank/Card/Binance/OKX/UPI), displayed !=
// enabled; owner-open rates/advance/contact/mascot name/domain/legal;
// no pay/Blaze, RealMoney STRICT NO-GO, Copilot permanently dropped,
// never counted.
export const SIMPLE50 = [
  "Campaign and order detail calm: what, money and one next action first; lifecycle, rights, proof and report detail folded, nothing removed",
  "Create campaign in 3 steps: basics and budget, brief, review — draft still auto-saves, attestations still required",
  "Help starts with search and one-tap topics; pricing shows plans and calculator first, policy panels folded below",
  "Footer decluttered: three calm columns, extra links one tap away, payment rails line stays honest display only",
  "App-like everywhere: white surfaces, 48px touch targets, sticky apply action on phones, safe-area bottom navigation",
] as const;
export function simple50(copy: string): string {
  if (/guaranteed|escrow|real money live|withdraw now/i.test(copy)) return "simple50:false-claim-blocked";
  return "simple50:calm-ok";
}
