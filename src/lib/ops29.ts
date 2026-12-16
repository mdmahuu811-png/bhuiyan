// Iteration 29 — Duck checkout audit + Qwen glossary. Locked: Iftopia name;
// purple/lime chameleon stays exactly; Mascot AI replaces Messages; white
// simplicity, nav NOT limited. Wordmark design PENDING owner choice — plain
// Iftopia text stays, no logo sample locked. Owner-open:
// rates/advance/contact/mascot name/domain/legal/wordmark. All rails
// displayed, displayed != enabled, hi/ne enabled, no pay/Blaze,
// RealMoney STRICT NO-GO. No new Firestore collections.
export const CHECKOUT29 = [
  "Duck checkout audit: advance 25/50/100 consequences shown BEFORE confirmation — pay-now amount, remaining amount due only after approval/dispute decision, and refund-by-stage wording update live with the selected option in bn/en/hi/ne (aria-live status), so no option can be confirmed blind",
  "Demo fencing: checkout demo banner states no real payment, no real funding and no real refund can happen here; demo creator remains not orderable; success screen repeats no real payment was taken",
  "Consistency: fee/VAT/held/refund/dispute wording is the same glossary across checkout, order room and support — held means held under order terms, never escrow, never a guarantee of views or sales; Binance/OKX/UPI/manual rails stay displayed, never enabled without approval evidence",
  "Recovery + a11y: save failure is role=alert with a retry hint and explicit no-payment-taken line; advance buttons aria-pressed with 44px targets; consequence summary perceivable on mobile and desktop in all four languages",
] as const;
export const GLOSSARY29 = [
  "Qwen glossary: one canonical term per concept in bn/en/hi/ne — advance, held under order terms, counted views, dispute, verified, sample/demo, refund by stage — reused by checkout, Mascot AI answers and help so translations never drift between pages",
  "Glossary guard: banned substitutions stay banned in every language — held is never rendered as escrow/guaranteed, sample is never rendered as verified, illustrative rate is never rendered as final rate",
  "Native-speaker proofreading of hi/ne glossary remains an owner-open quality gate; machine strings are never claimed final",
  "Verdict unchanged: Preview GO synthetic / Bounded Sandbox Pilot CONDITIONAL / Limited + General Real-Money STRICT NO-GO; AI consensus locks no owner decision; all rails displayed with fencing only",
] as const;
/** Advance consequence (preview): pct -> pay-now/remaining split label. */
export function advanceSplit29(price: number, pct: number): string {
  const now = Math.round((price * pct) / 100);
  return `pay-now-${now}-remaining-${price - now}-after-approval-or-dispute-decision`;
}
/** Glossary term guard (preview): concept -> canonical, never banned synonym. */
export function glossaryGuard29(concept: string): string {
  return `${concept}:canonical-term-no-escrow-no-guarantee-no-final-rate`;
}
