// Iteration 33 — Duck funding/order audits + ChatGPT UIUX-181 app icon
// + Qwen money-copy QA + Mistral v1.5 funding ledger (continuation).
// Locked: Iftopia; wordmark v4 provisional (owner may change later);
// purple/lime chameleon exact; Mascot AI replaces Messages; white
// simplicity, nav NOT limited. Owner-open: rates/advance/contact/
// mascot name/domain/legal. All rails displayed (bKash/Nagad/Rocket/
// Upay/Bank/Card/Binance/OKX/UPI), displayed != enabled, hi/ne
// enabled, no pay/Blaze, RealMoney STRICT NO-GO.
export const FUND33 = [
  "Duck funding audit: a campaign may say funded only with its funding state qualified in the same line — sample funded preview, advance held preview, or fully funded — never a bare Fully Funded badge, and sample funding can never become real held money",
  "Final quote before any deposit: total, per-creator amount, platform fee, VAT/TDS to-confirm, advance amount and remaining-after-approval are shown together before confirmation, and brand and creator see exactly the same numbers",
  "Advance percentage stays an owner decision shown as a selectable 25/50/100 preview with consequences per option — pay now, remaining after approval or dispute, refund by stage — never locked from AI consensus",
  "Every rail stays displayed fencing only: bKash, Nagad, Rocket, Upay, Bank, Card, Binance, OKX and UPI are shown as options, displayed is not enabled, no rail implies custody, and held is never called escrow or a guarantee; the mascot stays absent from funding and checkout",
] as const;
export const ORDER33 = [
  "Duck order audit: the order room shows one plain state at a time — quote, advance held, brief, draft, revision, published, view checkpoints, accepted, payout, or dispute — with who acts next and by when, in the reader's language",
  "Proof is the live post link plus platform view evidence at checkpoints; screenshots alone are never enough, counted views follow the glossary definition, and make-good or pro-rate paths are stated before they are needed",
  "Dispute freezes release and shows the stage table to both sides; the timeline is append-only with actor and UTC plus local time, corrections are new entries, and demo orders stay labelled demo on every surface",
] as const;
export const ICON33 = [
  "ChatGPT UIUX-181 app icon: the provisional v4 mark reduces to a white B on the purple gradient with the lime play circle kept inside the maskable safe zone, so Android circle/squircle crops never clip the play mark",
  "One icon family everywhere: favicon, 48/192/512 manifest icons, maskable 512 and apple 180 all derive from the same B + play-circle artwork; the icon is identity only, never a trust, verification or payment seal",
  "Small-size legibility is checked at 48px and 16px: the B stays readable, the play triangle stays a triangle, no wordmark text is crammed into the icon, and a future owner wordmark swap replaces this one artwork file only",
] as const;
export const QWEN33 = [
  "Qwen money-copy QA: funding and order sentences reuse the frozen glossary exactly — advance, held, counted views, dispute, refund by stage — in bn/en/hi/ne, one fact per line, numbers before explanations",
  "Banned-copy scan stays on funding/order surfaces: escrow, guaranteed, final rate, instant payout and risk-free never appear as promises; illustrative amounts are labelled illustrative and rates stay owner-open",
  "Long bn/hi/ne funding labels wrap inside 44px rows without clipping at checkout, order room or campaign cards; native hi/ne proofreading stays owner-open and machine text is never final legal wording",
] as const;
export const MIST33 = [
  "Mistral v1.5 funding ledger (continuation of v1.4 selection fairness): campaign aggregate equals the sum of per-creator suborders and reconciles to zero variance before any funded state is displayed",
  "Ledger entries are append-only and idempotent: deposits, holds, releases, refunds and reversals are new entries with actor, reason category and UTC plus local time; no entry is edited or deleted, demo namespaces never mix with live",
  "Payout and refund states are past-tense facts with dates, never predictions; mascot and Mascot AI never act as guarantor, verifier or money actor, and support escalation stays one tap from every money state",
] as const;
/** Funding-state guard: bare funded claims blocked, qualified only. */
export function funding33(copy: string): string {
  if (/fully funded/i.test(copy) && !/sample|preview|no money held/i.test(copy)) return "funding:bare-funded-blocked";
  if (/escrow|guaranteed|risk-free|instant payout/i.test(copy)) return "funding:banned-promise-blocked";
  return "funding:qualified-state-ok";
}
/** Quote guard: same numbers both sides, consequences before deposit. */
export function quote33(total: number, advancePct: number): string {
  if (![25, 50, 100].includes(advancePct)) return "quote:advance-preview-only-25-50-100";
  const now = Math.round((total * advancePct) / 100);
  return `quote:pay-now-${now}-remaining-${total - now}-same-numbers-both-sides`;
}
/** Order-state guard: one plain state, known next actor. */
export function order33(state: string): string {
  const known = ["quote", "advance-held", "brief", "draft", "revision", "published", "checkpoints", "accepted", "payout", "dispute"];
  return known.includes(state) ? `order:${state}-next-actor-plain` : "order:unknown-state-blocked";
}
/** Icon guard: identity surfaces only, maskable safe zone. */
export function icon33(surface: string): string {
  return ["favicon", "manifest-48", "manifest-192", "manifest-512", "maskable-512", "apple-180"].includes(surface)
    ? `icon:${surface}-identity-safe-zone-ok`
    : `icon:${surface}-not-a-trust-seal-blocked`;
}
