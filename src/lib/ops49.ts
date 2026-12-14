// Iteration 49 — owner focus continued: strong, simple, beautiful,
// app-like on every main screen. Duck screens input (search, creator
// profile, campaign builder, onboarding, dashboard audits): Pro never
// buys rank, metrics carry source/as-of, brief terms plain, one next
// action first. Locked: Bhuiyan; wordmark v4 provisional; purple/lime
// chameleon exact, small; Mascot AI replaces Messages; bn/en/hi/ne;
// rails displayed named (bKash/Nagad/Rocket/Upay/Bank/Card/Binance/
// OKX/UPI), displayed != enabled; owner-open rates/advance/contact/
// mascot name/domain/legal; no pay/Blaze, RealMoney STRICT NO-GO,
// Copilot permanently dropped, never counted.
export const SIMPLE49 = [
  "Creators and campaigns lists first: search and cards up front, category chips one tap, guides and ranking notes folded below, nothing removed",
  "Creator profile calm: who, numbers, packages and one order action first; trust, rights, proof and report detail one tap under More details",
  "Dashboard home answers one question: your next step, with progress and quick actions; demo numbers never presented as real earnings",
  "Signup light: role, name, email, password first; platform links optional and folded, consent and age still required, rails displayed only",
  "App-like everywhere: white surfaces, big touch targets, sticky order action on phones, safe-area bottom navigation",
] as const;
export function simple49(copy: string): string {
  if (/guaranteed|escrow|real money live|withdraw now/i.test(copy)) return "simple49:false-claim-blocked";
  return "simple49:calm-ok";
}
