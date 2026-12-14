// Iteration 27 — header FOUC/zoom/hamburger hardening + Perplexity campaign
// sample-funded fencing + Duck audits carry. Locked: Bhuiyan name; purple/lime
// chameleon stays exactly; Mascot AI replaces Messages; white simplicity, nav
// NOT limited (all 10 options kept). Wordmark design sample is PENDING owner
// choice — current plain Bhuiyan text stays, no new logo design locked here.
// Owner-open: rates/advance/contact/mascot name/domain/legal/wordmark.
// All rails displayed, displayed != enabled, hi/ne enabled, no pay/Blaze,
// RealMoney STRICT NO-GO. No new Firestore collections.
export const HEADER27 = [
  "FOUC fix: pre-paint inline script reads saved bhuiyan-lang before first paint, sets html lang + lang-pending, header/main/footer stay visibility-hidden (space reserved, no CLS, no English flash, no clipped-then-swap header) until LangProvider applies the saved language; 1.2s safety timeout reveals regardless so a script failure never blanks the page",
  "Zoom/width matrix bn/en/hi/ne: desktop all 10 nav items visible at 1920/1600/1366 (tighter gap/font 1241-1500, user name hidden before nav clips); browser zoom shrinks CSS width so 150-200% zoom crosses the 1240px breakpoint into the hamburger instead of clipping; no hidden horizontal scroll strip is the primary nav at any width",
  "Mobile hamburger: 44px target, aria-expanded/controls, localised Menu label, closes on route change, Escape and resize past 1240px, mobile links carry aria-current + 44px rows, Login/Get Started/language all inside the menu; logo/language/Login/Get Started never squeezed off-screen",
  "Wordmark pending owner choice: Bhuiyan stays one plain word with the locked purple/lime chameleon — no recoloured/designed wordmark is locked or shipped until Toufiq picks a sample option; mascot species/colour unchanged",
] as const;
export const CAMPAIGN27 = [
  "Perplexity campaign sample-funded fencing: a demo/sample campaign never says Advance held by platform or bare Fully Funded — card and detail show Sample: funded preview (no money held) in bn/en/hi/ne, amber/grey not green, so sample funding can never read as real held money",
  "Sample values fenced at point of use: budget, per-creator budget, creators needed and applied counts on sample cards/detail carry a sample-values note; funded-only filter is labelled as including sample-funded previews while demo supply is shown",
  "Duck audits carry: search/discovery, creator profile/packages, campaign eligibility/budget/deadline/application status and header overflow acceptance stay — demo/live unambiguous, Pro buys no search/match advantage, funded language accurate, no escrow or rail-availability implication",
  "Verdict unchanged: Preview GO synthetic / Bounded Sandbox Pilot CONDITIONAL / Limited + General Real-Money STRICT NO-GO; AI consensus locks no owner decision; all rails displayed with fencing only",
] as const;
/** Header mode check (preview): width -> nav presentation, never clipped. */
export function headerMode27(width: number): string {
  if (width <= 1240) return "hamburger-all-10-items";
  if (width <= 1500) return "desktop-compact-all-10-visible";
  return "desktop-all-10-visible";
}
/** Funded label guard (preview): sample never claims held money. */
export function fundedLabel27(sample: boolean, funded: boolean): string {
  if (sample) return funded ? "sample-funded-preview-no-money-held" : "sample-funding-preview";
  return funded ? "advance-held-by-platform" : "funding-in-progress";
}
