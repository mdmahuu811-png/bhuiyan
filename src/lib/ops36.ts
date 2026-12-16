// Iteration 36 — Duck verification audit + ChatGPT UIUX-184 brand-asset
// governance + UIUX-185 mascot pose/state + Mistral v1.7 trust/legal.
// Locked: Iftopia; wordmark v4 provisional; purple/lime chameleon exact;
// Mascot AI replaces Messages; white simplicity, nav NOT limited.
// Owner-open: rates/advance/contact/mascot name/domain/legal. Rails
// displayed (bKash/Nagad/Rocket/Upay/Bank/Card/Binance/OKX/UPI),
// displayed != enabled, bn/en/hi/ne, no pay/Blaze, RealMoney NO-GO.
export const VER36 = [
  "Duck verification audit: the badge states exactly what was checked and what was not checked, which identity, account or metric it applies to, the method, and the issue, expiry and recheck dates — never an endorsement or a genuine-audience guarantee",
  "Brand identity, age, social ownership and metric source/date stay distinct checks with plain states: not submitted, in review, verified, correction needed, rejected, expired; demo profiles collect no documents and hold no real badge",
  "Documents are minimised, masked and restricted, retention stays owner-open, Pro never buys verification, correction, resubmit and appeal are actionable, and impersonation or fake-metric reports are reviewed without prejudgment",
] as const;
export const BRAND36 = [
  "ChatGPT UIUX-184 brand-asset governance: the provisional v4 wordmark, icon and share mark are versioned identity assets with an owner approval path, plain Iftopia accessible name and plain-text fallback, never registered or final until the owner decides",
  "ChatGPT UIUX-185 mascot pose/state: the locked purple/lime chameleon 12-pose set maps one pose to one state, absent from checkout, payout, dispute, report, legal and admin surfaces, reduced-motion respected, alt text decorative unless the mascot speaks",
  "A future wordmark or mascot swap touches the Logo, icon, share image and mascot component only, never trust, verification or payment surfaces",
] as const;
export const MIST36 = [
  "Mistral v1.7 trust content and legal pages: every trust claim cites a Trust Centre page or claim-registry row, plain answer first, one canonical source per fact, and no locale promises more than another",
  "Legal pages stay draft-labelled and not yet binding until counsel and owner approve, untranslated legal text never renders as current, summaries never extend the full terms, and the mascot never appears on legal or dispute pages",
  "Help articles carry a mandatory what-Iftopia-cannot-promise block on money and verification topics, Mascot AI cites article and claim row or escalates, and rails wording displayed is not enabled stays identical everywhere",
] as const;
export function verify36(copy: string): string {
  if (/guaranteed audience|endorsed|trusted creator|escrow/i.test(copy)) return "verify:endorsement-claim-blocked";
  if (/buy.*verif|pro.*verif/i.test(copy)) return "verify:paid-verification-blocked";
  return "verify:checked-scope-plain-ok";
}
export function brand36(surface: string): string {
  return ["header","footer","favicon","app-icon","share-image","splash"].includes(surface)
    ? `brand:${surface}-identity-only-ok` : `brand:${surface}-not-identity-blocked`;
}
export function trust36(claim: string): string {
  return /registry|trust centre|article/i.test(claim) ? "trust:cited-claim-ok" : "trust:uncited-claim-blocked";
}
