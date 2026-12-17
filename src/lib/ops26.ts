// Iteration 26 — Duck search/discovery + Perplexity R203 referral consent/
// disclosure + Qwen mascot asset production + ChatGPT mascot identity +
// Mistral trust/order-ledger carry (v1.3 aborted, no output — not invented).
// Locked: Iftopia name; purple/lime chameleon stays exactly; Mascot AI
// replaces Messages; white simplicity, nav NOT limited. Owner-open:
// rates/advance/contact/mascot name/domain/legal/referral reward.
// All rails displayed, displayed != enabled, hi/ne enabled, no pay/Blaze,
// RealMoney STRICT NO-GO. No new Firestore collections.
export const SEARCH26 = [
  "Duck search/discovery: one search behaviour in bn/en/hi/ne — spelling, transliteration (Banglish/Hinglish/Nepanglish) and mixed-script queries expand to the same terms; normalisation strips zero-width joiners and folds case/diacritics so গেমিং, geming and gaming agree",
  "Filters/sort/save accessible mobile + desktop: labelled controls, visible selected states, keyboard + screen-reader operable, 44px touch targets, aria-live result counts; sort is one named factor, filters never secretly re-rank",
  "Empty/no-result explains and offers next steps (did-you-mean, clear filters, save-search alert) — never invented results, demo supply never dressed as real supply (Ajgubi 211 creators vs our labelled demo 9: journey parity, not count parity)",
  "Demo rankings/metrics labelled with definitions + sources at point of use; Pro buys no search position, match score or discovery advantage unless product/pricing explicitly changes (owner decision)",
] as const;
export const REFERRAL26 = [
  "Perplexity R203 referral consent: invites only to people the sender knows, sent by the sender (e.g. WhatsApp wa.me share link the user taps) — Iftopia never imports address books, never messages recipients itself, recipient consent respected; Ajgubi referral pattern unverified (fetches failed), not copied as fact",
  "Disclosure: any referral perk is a material connection — invite copy must disclose it plainly in bn/en/hi/ne (good-practice reference only, not Bangladesh legal advice; counsel-final owner-open)",
  "No reward promised: rewards not live, amount/trigger/cap owner-open; self-referral and duplicate-account guards are planned, not enforced; attribution is not recorded yet",
] as const;
export const ASSET26 = [
  "Qwen mascot asset production (locked purple/lime chameleon, no species/colour change): master artwork per pose (12-pose pack), transparent cutouts, fixed aspect ratios (no CLS), size tiers T0 32-44 / T1 72-96 / T2 200-240 / T3 260-300px, lazy below fold, route image budget data<=2 home<=4 chat<=5",
  "ChatGPT mascot identity: one character, one voice — system copy third-person, mascot first-person only in bubbles; name still owner-open (never invented); head-tile logo/avatar, favicon/app-icon family, alt text meaningful or decorative-empty by role",
  "Mistral trust carry: mascot points to evidence, never guarantor; absent checkout-celebration/cards/legal/dispute/report/admin/auth; order ledger append-only, contra-entries never edits, held reconciles 0 variance; v1.3 campaign spec aborted with no output — nothing from it is claimed built",
  "Header P0 (owner-reported): full-width header, all 10 nav options fit without clipping at desktop, no hidden horizontal scroll strip, hamburger below 1240px with all items + Login/Get Started/language; sample cards show visible sample-verified preview label, never a bare verified tick; Pro copy consistent — no priority in search anywhere",
  "Verdict unchanged: Preview GO synthetic / Bounded Sandbox Pilot CONDITIONAL / Limited + General Real-Money STRICT NO-GO; AI consensus locks no owner decision",
] as const;
/** Search normalisation check (preview): mixed-script query -> canonical. */
export function searchNorm26(q: string): string {
  return q.toLowerCase().replace(/[\u200c\u200d]/g, "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").trim();
}
/** Referral guard (preview): consent + disclosure required, reward unpromised. */
export function referral26(consent: boolean, disclosed: boolean): string {
  if (!consent) return "blocked-no-recipient-consent";
  if (!disclosed) return "blocked-disclosure-required";
  return "invite-link-only-no-reward-promised";
}
