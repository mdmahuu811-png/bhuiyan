// Iteration 35 — Duck dispute audit + ChatGPT UIUX-183 favicon/social-
// share identity + Mistral v1.5/v1.6 verification/KYC-for-payout/Pro.
// Locked: Bhuiyan; wordmark v4 provisional (owner may change later);
// purple/lime chameleon exact; Mascot AI replaces Messages; white
// simplicity, nav NOT limited. Owner-open: rates/advance/contact/
// mascot name/domain/legal. All rails displayed (bKash/Nagad/Rocket/
// Upay/Bank/Card/Binance/OKX/UPI), displayed != enabled, hi/ne
// enabled, no pay/Blaze, RealMoney STRICT NO-GO.
export const DISP35 = [
  "Duck dispute audit: a dispute is one plain state with who acts next — opened, evidence requested, under review, decided, appeal window — and the amount, proof and timeline both sides see are the same numbers",
  "Opening a dispute freezes release and payout for that order only, never the whole account; evidence is the live post link, checkpoint view evidence and the order timeline, screenshots alone are never enough",
  "A decision states the plain reason category, the stage-table outcome and the appeal path with its deadline; no surface predicts the result, promises a refund date or calls held funds escrow",
  "The mascot stays absent from dispute and report surfaces, Mascot AI only points to the evidence and the human support path, and demo disputes stay labelled demo",
] as const;
export const SHARE35 = [
  "ChatGPT UIUX-183 favicon/social-share identity: one provisional v4 mark family — favicon, app icon, maskable, apple icon and social-share image — white B on purple with the lime play circle inside the safe zone, identity only",
  "A share preview is never proof: the title and description stay plain Bhuiyan copy with no sample metrics, no invented creator counts and no verified or payment claim the page itself does not make",
  "The play circle in the mark is identity only, never a fake video-player control, and the accessible name is always plain Bhuiyan; a future wordmark swap touches the Logo, icon and share image only",
] as const;
export const MIST35 = [
  "Mistral v1.5/v1.6 verification and KYC-for-payout (continuation): verification, profile completion and public visibility stay three separate states, and the Verified badge means identity plus channel ownership checked, nothing more",
  "Payout destination name-match stays to-be-confirmed until owner and counsel decide; a masked destination is shown, a name-match is never displayed as passed before it is checked, and destination changes need step-up plus admin review",
  "Pro criteria stay plain and earned: Pro never buys search rank, match order or campaign selection, every verification and Pro decision is an append-only entry with actor and reason category, and Mascot AI never verifies or approves",
] as const;
/** Dispute guard: plain states only, no outcome prediction. */
export function dispute35(copy: string): string {
  if (/guaranteed refund|will win|escrow|risk-free/i.test(copy)) return "dispute:outcome-prediction-blocked";
  if (/refund in \d+|arrives in/i.test(copy)) return "dispute:refund-date-promise-blocked";
  return "dispute:plain-state-next-actor-ok";
}
/** Share guard: identity surfaces only, never proof or fake player. */
export function share35(surface: string): string {
  return ["favicon", "app-icon", "maskable", "apple-icon", "share-image"].includes(surface)
    ? `share:${surface}-identity-only-ok`
    : `share:${surface}-not-proof-blocked`;
}
/** Verification guard: three separate states, badge scope exact. */
export function verify35(state: string): string {
  return ["verified", "completion", "visibility"].includes(state)
    ? `verify:${state}-separate-state-ok`
    : `verify:${state}-merged-state-blocked`;
}
