// Iteration 25 — Mino code-decode system + Mistral mascot trust /
// order-room ledger v1.2 + Duck/Qwen/Perplexity/ChatGPT mascot plans.
// Owner-locked: app name Iftopia; purple/lime chameleon stays exactly;
// Mascot AI replaces Messages; white clean simplicity, nav NOT limited.
// Owner-open: rates/advance/contact/mascot name/domain/legal.
// All rails displayed, displayed != enabled, hi/ne enabled, no pay/Blaze,
// RealMoney STRICT NO-GO. No new Firestore collections.
export const MINO25 = [
  "Mino code pattern (original application, no copied code/art/name): one mascot component, two artworks (full-body cutout + head tile), four tiers T0 identity 32-44px everywhere / T1 companion 72-96px beside speech / T2 hero+chat-empty 200-240px / T3 splash-loading 260-300px alone",
  "Size inversely proportional to work: biggest when arriving/loading/chatting, smallest/absent on data, pricing, checkout and order-room screens except an Ask pill; greet once in onboarding step 1, then leave forms alone",
  "Voice registers: system copy third-person, mascot first-person only inside bubbles/quotes; every instruction paired with reassurance; time-aware greeting; daily tip rotates; permission-giving, zero guilt, no streak-shaming",
  "Guest memory transparency: 'what I remember' panel lists device-only state (language, last topic, tip date) with clear-memory control; mascot never claims to know brand/orders/payments it was not told",
  "Beat Mino gaps: mascot empty states with one recovery action, branded 404 with search, CSS idle float on T2/T3 only with prefers-reduced-motion off, good alt text kept (Mino alt is empty)",
  "Route image budget: data screens <=2 mascot images, home <=4, chat <=5; transparent cutouts, fixed aspect (no CLS), lazy below fold; quiet white UI so purple/lime is the colour event",
] as const;
export const TRUST25 = [
  "Mistral mascot trust: mascot points to evidence, never guarantor — never implies verified, payment guarantee, escrow or trust account; body colour fixed, never changes for money/verified states",
  "Absent: checkout celebration, creator cards, legal pages, dispute/report/admin surfaces, auth forms; at most 1 mascot per viewport; messages never impersonate a person; report gets no playful prompts",
  "Mascot AI honesty: FAQ scope labelled, no fake AI/human claim, never ask passwords/PINs/payment codes, human admin escalation always visible, policy links beside money answers",
  "Order-room ledger v1.2 (preview): append-only dated entries (proof, counted views, revision, dispute, release/refund) each with actor + timestamp + evidence link; corrections are contra-entries, never edits; idempotency replay = no-op",
  "Ledger integrity: held = releasable + disputed + refunded + released at all times; daily reconciliation 0 unexplained variance; proofHash match = hold for human review, never auto-verdict/clawback/ban",
  "Duck P0 carried: hero search+CTA first viewport, chat trust/privacy/policy, 4-language greeting/chips/placeholder/errors, mobile safe-area/keyboard/focus, floating button never covers CTA",
] as const;
export const PLAN25 = [
  "Qwen/Perplexity/ChatGPT mascot plans merged: context-aware Mascot AI chips per route (calculator/creators/campaigns/pricing/checkout), related-page link with every FAQ answer, coach hints at help moments only",
  "FAQ depth: advance %, fee base, counted-views definition, keep-live window, revision rounds, privacy/data — answers state owner-open items as open, never invent rates/advance/contact",
  "Ajgubi exact pattern kept A-to-Z (flows/fields/states, own name/logo/code) with research improvements layered; white clean nav NOT limited, only useless options removed",
  "All payment rails displayed 0 hidden (bKash/Nagad/Rocket/Upay/Bank/Card/Binance/OKX/UPI), fencing only, displayed != enabled; bn/en/hi/ne enabled with preview fencing",
  "Domain honesty (Perplexity): Iftopia is the locked app name only — iftopia.com and iftopia.vercel.app are taken by others; main public link is goiftopia.vercel.app; site never implies domain/trademark ownership (footer note)",
  "Duck I24 fixes: 10-item nav one line no-wrap scroll-safe (options kept, not capped), logo one word Iftopia (no Bhui/yan split), Calculator + footer + card labels in bn/en/hi/ne, hero verified claim fenced as launch-preview sample in all 4 languages, metrics provenance note on creator cards",
  "Verdict unchanged: Preview GO synthetic / Bounded Sandbox Pilot CONDITIONAL / Limited + General Real-Money STRICT NO-GO; AI consensus locks no owner decision",
] as const;
/** Mascot placement checker: surface -> tier rule (preview). */
export function mascotTier25(surface: string): string {
  const s = surface.toLowerCase();
  if (/(checkout|pricing|legal|terms|privacy|dispute|report|admin|login|signup|creator card|grid)/.test(s)) return "absent-or-ask-pill-only";
  if (/(splash|loading)/.test(s)) return "T3-splash-260-300px";
  if (/(hero|chat-empty|404|empty)/.test(s)) return "T2-hero-200-240px";
  if (/(calculator|onboarding|success|coach|help)/.test(s)) return "T1-companion-72-96px-speech";
  return "T0-identity-32-44px";
}
/** Ledger v1.2 balance check (preview): held must reconcile exactly. */
export function ledger25(held: number, releasable: number, disputed: number, refunded: number, released: number): string {
  return held === releasable + disputed + refunded + released ? "reconciled-0-variance" : "variance-hold-for-review";
}
