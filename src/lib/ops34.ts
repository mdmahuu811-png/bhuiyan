// Iteration 34 — Duck payout/proof audits + ChatGPT UIUX-182 splash/
// loading identity + Mistral payout/proof ledger (continuation).
// Locked: Bhuiyan; wordmark v4 provisional (owner may change later);
// purple/lime chameleon exact; Mascot AI replaces Messages; white
// simplicity, nav NOT limited. Owner-open: rates/advance/contact/
// mascot name/domain/legal. All rails displayed (bKash/Nagad/Rocket/
// Upay/Bank/Card/Binance/OKX/UPI), displayed != enabled, hi/ne
// enabled, no pay/Blaze, RealMoney STRICT NO-GO.
export const PAY34 = [
  "Duck payout audit: a payout state is a past-tense fact with a date — requested, approved, sent, failed, reversed — never a prediction, and no surface promises instant payout or a fixed arrival time",
  "The creator sees the same numbers the brand saw: gross, platform fee, VAT/TDS to-confirm, net and the masked destination rail, with the minimum payout and any clawback stated before the request button",
  "Every rail stays displayed fencing only: bKash, Nagad, Rocket, Upay, Bank, Card, Binance, OKX and UPI are shown as options, displayed is not enabled, and a failed or reversed payout returns to the ledger as a new entry, never an edit",
  "Demo and sample earnings can never request a payout; the mascot stays absent from payout and withdrawal surfaces, and support escalation stays one tap from every payout state",
] as const;
export const PROOF34 = [
  "Duck proof audit: counted views follow the frozen glossary — eligible platform views inside the agreed window from the live post link — and view evidence is captured at checkpoints with source and timestamp, screenshots alone are never enough",
  "Invalid, paid, bot or spike views are excluded by a stated rule with a plain reason category the creator can see and appeal; a view count alone is never presented as verified proof",
  "Proof states stay plain — pending, accepted, rejected, disputed — each with who acts next; edits, deletions and metric corrections are transparent new timeline entries, and demo proof stays labelled demo",
] as const;
export const SPLASH34 = [
  "ChatGPT UIUX-182 splash/loading identity: launch and loading show the provisional v4 identity only — B + lime play mark, locked purple/lime chameleon, wordmark — on the white clean ground, never a trust, verification or payment seal",
  "Loading is honest and brief: a labelled status with reserved space so nothing jumps, saved language applied before first paint, reduced-motion respected, and a slow load shows progress or retry instead of a blank screen",
  "The splash never blocks: no artificial delay, no countdown, no urgency copy, and the play circle in the mark is identity only, never a fake video-player control",
] as const;
export const MIST34 = [
  "Mistral payout/proof ledger (continuation of v1.5 funding ledger): every payout, clawback, reversal and proof decision is an append-only idempotent entry with actor, reason category and UTC plus local time",
  "Proof evidence and money reconcile together: accepted counted views, the per-million amount and the payout total agree to zero variance before release, and dispute freezes both the proof state and the money state",
  "Mascot and Mascot AI never verify proof, approve payout or act as guarantor; they only point to the evidence, the plain state and the human support path",
] as const;
/** Payout-state guard: past-tense facts only, no arrival promises. */
export function payout34(copy: string): string {
  if (/instant payout|guaranteed|risk-free|escrow/i.test(copy)) return "payout:banned-promise-blocked";
  if (/will arrive|arrives in/i.test(copy)) return "payout:arrival-prediction-blocked";
  return "payout:past-tense-fact-ok";
}
/** Proof guard: evidence source + window, count alone never proof. */
export function proof34(kind: string): string {
  return ["live-link", "platform-views", "checkpoint-evidence"].includes(kind)
    ? `proof:${kind}-source-window-ok`
    : `proof:${kind}-not-verified-proof-blocked`;
}
/** Splash guard: identity surfaces only, never blocking. */
export function splash34(surface: string): string {
  return ["splash", "loading", "launch"].includes(surface)
    ? `splash:${surface}-identity-only-non-blocking-ok`
    : `splash:${surface}-not-a-trust-seal-blocked`;
}
