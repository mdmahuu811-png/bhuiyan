// Iteration 32 — Duck campaign dual-budget/apply/selection audits +
// ChatGPT UIUX-180 wordmark boundaries + Qwen readability + Mistral
// v1.4 selection fairness (continuation spec) + blank-render guard
// shortened. Locked: Iftopia; wordmark v4 provisional (owner may
// change later); purple/lime chameleon exact; Mascot AI replaces
// Messages; white simplicity, nav NOT limited. Owner-open:
// rates/advance/contact/mascot name/domain/legal. All rails displayed,
// displayed != enabled, hi/ne enabled, no pay/Blaze, RealMoney NO-GO.
export const CAMP32 = [
  "Duck dual-budget audit: total budget and per-creator budget are always shown together with creators-needed, so per-creator math can be checked by the reader — total divided by creators needed, aggregate equals sum of suborders, rounding remainder is stated plainly instead of hidden",
  "Duck apply-eligibility audit: the apply button states its state before any tap — eligible, login needed, verification pending, category/platform/district mismatch, campaign closed, or already applied — each with one plain next step, never a dead button or a surprise rejection after applying",
  "Duck selection audit: selection is never first-come pressure and never paid placement — brands see category, platform, district, verified state and sample-labelled metrics; creators see applied/needed counts and a plain selected / not-selected / still-reviewing state with dates",
  "Sample campaigns keep sample fencing through apply and selection previews: sample budgets, sample applicants and sample selection states are labelled sample and can never become a real order, real advance or real held money",
] as const;
export const WORD32 = [
  "ChatGPT UIUX-180 wordmark boundaries: the provisional v4 mark (gradient B-h-u-i-y-a-n, spiral i-dot, lime play circle inside the a) is used only as identity — header, footer, favicon, app icon, OG — never as a trust badge, verification mark, payment symbol or guarantee seal",
  "Clear space and minimum size: the wordmark never shrinks below readable size, never stretches, never recolours outside purple/lime, and the play circle never stands alone as a fake video-player control on non-video surfaces",
  "The locked purple/lime chameleon beside the wordmark stays exact; mascot poses never replace the wordmark in legal, checkout, dispute or report surfaces, and a future owner wordmark swap touches Logo/icon/OG only",
] as const;
export const READ32 = [
  "Qwen readability: money and eligibility sentences stay short — one fact per line, numbers before explanations, bn/en/hi/ne glossary terms (advance, held, counted views, dispute, refund by stage) reused exactly instead of new synonyms",
  "Long bn/hi/ne labels wrap inside 44px rows and never clip in header, cards or buttons; native hi/ne proofreading stays owner-open and machine text is never presented as final legal wording",
  "Blank-render guard shortened safely: the pre-paint language guard safety timeout drops from 1200ms to 600ms — LangProvider still reveals on the next frame after applying the saved language, so no English flash and no clipped-header width swap return, while a script failure can no longer blank the page for over a second",
] as const;
export const MIST32 = [
  "Mistral v1.4 selection fairness (continuation of v1.3 campaign lifecycle): every selection decision leaves an append-only timeline entry (actor, UTC + local time, reason category) and corrections are new entries, never edits",
  "Not-selected creators get a plain reason category and may re-apply to future campaigns; no shadow scores, no paid priority in selection, Pro never buys selection or search advantage",
  "Campaign aggregate and per-creator suborders reconcile to zero variance before any funding state is shown; demo namespaces never mix with live ledgers, and held is never called escrow or a guarantee",
] as const;
/** Dual-budget remainder guard: remainder stated, never hidden. */
export function dualBudget32(total: number, creators: number): string {
  if (creators <= 0) return "dual-budget:no-creators-blocked";
  const per = Math.floor(total / creators);
  const rem = total - per * creators;
  return `dual-budget:per-creator-${per}-remainder-${rem}-stated-plainly`;
}
/** Apply-state guard: state known before tap, with a next step. */
export function applyState32(state: string): string {
  const known = ["eligible", "login-needed", "verification-pending", "mismatch", "closed", "already-applied"];
  return known.includes(state) ? `apply:${state}-next-step-plain` : "apply:unknown-state-blocked";
}
/** Selection guard: no paid priority, no first-come pressure. */
export function selection32(copy: string): string {
  return /paid priority|first come|hurry|guaranteed selection/i.test(copy)
    ? "selection:banned-copy-blocked"
    : "selection:fair-plain-state-ok";
}
/** Wordmark boundary guard: identity only, never trust/payment seal. */
export function wordmark32(surface: string): string {
  return ["header", "footer", "favicon", "app-icon", "og"].includes(surface)
    ? `wordmark:${surface}-identity-ok`
    : `wordmark:${surface}-not-a-trust-seal-blocked`;
}
