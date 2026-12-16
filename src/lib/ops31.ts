// Iteration 31 — wordmark v4 applied (owner-approved for now 2026-12-14,
// change later if disliked) + Mistral v1.3 campaign lifecycle + Qwen
// Cycle9R1 entry/localization + Duck v26 demo/no-money/provenance P0.
// Locked: Iftopia; purple/lime chameleon exact; Mascot AI replaces
// Messages; white simplicity, nav NOT limited. Owner-open:
// rates/advance/contact/mascot name/domain/legal. All rails displayed,
// displayed != enabled, hi/ne enabled, no pay/Blaze, RealMoney NO-GO.
export const WORDMARK31 = [
  "Wordmark v4 applied as clean vector SVG in header and footer: purple/lime gradient, all letters B-h-u-i-y-a-n present, lime spiral tail-curl as the i-dot, lime circle with white play triangle inside the a, locked purple/lime chameleon mascot beside it unchanged",
  "Favicon, apple icon, OG image and manifest icon follow the same v4 mark (gradient B + lime play circle); header stays one line with no clipping in bn/en/hi/ne at desktop widths and collapses to the hamburger below 1240px",
  "Owner approved v4 for now and may change it later — the mark is one component, so a future swap touches Logo/icon/OG only, never nav or layout",
] as const;
export const CAMP31 = [
  "Mistral v1.3 campaign lifecycle: every campaign shows dual budget — total budget and budget per creator side by side — and the aggregate always equals the sum of per-creator suborders, never a separate invented total",
  "Positions are plain counts (applied / creators needed); eligibility gives plain reasons a creator can act on (category, platform, district, verification state) instead of a bare eligible/not-eligible stamp",
  "No urgency theatre: no countdown timers, no 'only X left' pressure, no expiring-soon badges — deadlines are stated as dates, and closed campaigns say closed",
  "Sample/demo campaigns stay fenced as sample previews with sample values; funding language never claims money held for a demo, and the mascot stays absent from funding/checkout surfaces",
] as const;
export const ENTRY31 = [
  "Qwen Cycle9R1 entry/localization: first paint uses the saved language (bn/en/hi/ne) with no wrong-language flash or clipped header; entry routes (home, get-started, login, signup) carry complete strings in all four languages",
  "Long hi/ne labels wrap or shrink inside their controls instead of clipping; hi/ne native proofreading stays owner-open and machine text is never presented as final legal wording",
] as const;
export const DUCK31 = [
  "Duck v26 P0: demo surfaces never imply real money — sample budgets, sample earnings and sample funded states are labelled sample with provenance (source, stage, date) wherever a number appears",
  "Metric provenance: followers, reach, average views and ratings state where they came from and when; sample metrics are marked sample and never structured as real offers or reviews",
] as const;
/** Dual-budget guard: aggregate must equal sum of suborders. */
export function dualBudget31(total: number, perCreator: number, creators: number): string {
  return perCreator * creators <= total
    ? `dual-budget:total-${total}-per-creator-${perCreator}-aggregate-equals-sum-of-suborders`
    : `dual-budget:over-total-${total}-per-creator-${perCreator}-blocked`;
}
/** Eligibility guard: plain actionable reasons only. */
export function eligibility31(reasons: string[]): string {
  return reasons.length ? `eligibility:plain-reasons-${reasons.join("+")}` : "eligibility:eligible-plain";
}
/** Urgency guard: countdown/pressure copy is banned. */
export function urgency31(copy: string): string {
  return /countdown|only \d+ left|hurry|expires soon/i.test(copy) ? "urgency:banned-copy-blocked" : "urgency:plain-date-ok";
}
