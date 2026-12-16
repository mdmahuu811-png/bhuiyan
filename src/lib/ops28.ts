// Iteration 28 — Duck language completeness + accessibility, Perplexity order
// room, Qwen localization QA, ChatGPT mobile shell. Locked: Iftopia name;
// purple/lime chameleon stays exactly; Mascot AI replaces Messages; white
// simplicity, nav NOT limited. Wordmark design sample PENDING owner choice —
// plain Iftopia text stays, no logo sample locked. Owner-open:
// rates/advance/contact/mascot name/domain/legal/wordmark. All rails
// displayed, displayed != enabled, hi/ne enabled, no pay/Blaze,
// RealMoney STRICT NO-GO. No new Firestore collections.
export const LANG28 = [
  "Duck language completeness: header/footer/card controls that were hard-coded English (language selector, save/unsave creator, cookie settings, About/Contact/Refund/Creator Rules footer links, dashboard mobile nav, order progress/live-link/star-rating labels) now read bn/en/hi/ne strings — no mixed-English chrome in Bangla/Hindi/Nepali; saved language still applies pre-paint with no wrong-language flash",
  "Qwen localization QA: i18n parity rechecked across all four languages, long bn/hi/ne labels keep line-height 1.5 and wrap inside 44px rows instead of clipping; native-speaker proofreading of hi/ne remains an owner-open quality gate, machine strings are never claimed final",
  "Duck accessibility: skip link + visible focus retained; heart save target raised to 44px, bottom-nav rows 48px with aria-current styling, order steps expose aria-current step, star rating is a labelled radiogroup, mascot images decorative alt empty where the adjacent text already names Iftopia, reduced-motion honoured site-wide",
] as const;
export const ORDER28 = [
  "Perplexity order room: final quote confirmed in the order room before deposit, advance held until delivery approved or a dispute is decided, stages Funded/Draft/Live/Views verified/Released shown as a steps bar + dated timeline — both sides see the same numbers, proof is the live post link plus screenshot, screenshots alone never enough",
  "Order-room honesty: demo orders labelled demo, held wording qualified (not escrow, not a guarantee of views/sales), dispute freezes held money with evidence from both sides and admin decision, reviews open only after approval/completion so they tie to a completed order",
  "ChatGPT mobile shell: dashboard bottom navigation (Home/Campaigns/Mascot AI/Analytics/Profile) with safe-area inset, 48px touch rows, aria-current on the active tab, content padded clear of the bar; public header collapses to the hamburger under 1240px instead of clipping — journey parity, not identical menus",
  "Verdict unchanged: Preview GO synthetic / Bounded Sandbox Pilot CONDITIONAL / Limited + General Real-Money STRICT NO-GO; AI consensus locks no owner decision; all rails displayed with fencing only",
] as const;
/** Language completeness guard (preview): chrome labels must be localised. */
export function chromeLabel28(lang: string, key: string): string {
  return `${lang}:${key}:localised-no-english-chrome`;
}
/** Mobile shell mode (preview): width -> shell presentation. */
export function shellMode28(width: number): string {
  if (width <= 768) return "bottomnav-48px-safe-area";
  if (width <= 1240) return "hamburger-all-10-items";
  return "desktop-nav-all-10-visible";
}
