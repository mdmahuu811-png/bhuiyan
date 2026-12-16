// Iteration 48 — NEW OWNER FOCUS (Iftopia, 2026-12-14): strong, simple,
// beautiful, app-like. Ajgubi pattern and same work, but calm: enter and
// feel impressed, everything easy, native phone-app quality A-to-Z.
// Duck new-focus blueprint input. Locked: Iftopia; wordmark v4
// provisional; purple/lime chameleon exact, small; Mascot AI replaces
// Messages; bn/en/hi/ne; rails displayed named
// (bKash/Nagad/Rocket/Upay/Bank/Card/Binance/OKX/UPI), displayed !=
// enabled; owner-open rates/advance/contact/mascot name/domain/legal;
// no pay/Blaze, RealMoney STRICT NO-GO, Copilot permanently dropped.
export const SIMPLE48 = [
  "Calm home: one primary action (search), one quiet secondary link, small mascot, no stats wall, sample note stays honest and quiet",
  "Nav decluttered: five primary destinations up front, the rest under More, nothing removed, mobile menu and footer keep every route",
  "Creator cards show essentials only: name, category, district, platforms, followers, average views, price from with per-million estimate",
  "App shell on phones: white bottom navigation (Home, Creators, Campaigns, Profile) with safe-area, dashboard keeps its own shell",
  "Sections trimmed: category chips instead of cards, three creators, three campaigns, duplicate trust/testimonial clutter removed",
] as const;
export function simple48(copy: string): string {
  if (/guaranteed|escrow|real money live/i.test(copy)) return "simple48:false-claim-blocked";
  return "simple48:calm-ok";
}
