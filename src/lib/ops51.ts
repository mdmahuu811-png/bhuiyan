// Iteration 51 — owner focus: strong, simple, beautiful, app-like.
// Inputs: Duck home/search/profile, Arena round 8, Teamily round 6,
// ChatGPT UIUX-206, Perplexity Round 226 — recorded provisional spec
// only, no fabricated findings, owner options blank. Locked: Iftopia;
// wordmark v4 provisional; purple/lime chameleon exact, small; Mascot
// AI replaces Messages; bn/en/hi/ne enabled; rails displayed named
// (bKash/Nagad/Rocket/Upay/Bank/Card/Binance/OKX/UPI), displayed !=
// enabled; owner-open rates/advance/contact/mascot name/domain/legal;
// no pay/Blaze, RealMoney STRICT NO-GO, Copilot permanently dropped,
// never counted.
export const SIMPLE51 = [
  "Home beauty: one search, popular one-tap chips, short section heads, calm cards — pricing, calculator and FAQ stay, nothing removed",
  "Search beauty: sticky pill search, one-tap categories, guides folded below results, clear empty state with one reset",
  "Profile beauty: who and numbers first, packages and one order action, reviews and trust detail folded below",
  "Mascot AI screen: warm greeting, four clear question chips first, more questions folded, pill composer, human escalation visible",
  "Login and get-started: one calm card, brand or creator in one tap, checklist and rails detail folded, app-like 52px targets",
] as const;
export function simple51(copy: string): string {
  if (/guaranteed|escrow|real money live|withdraw now/i.test(copy)) return "simple51:false-claim-blocked";
  return "simple51:calm-ok";
}
