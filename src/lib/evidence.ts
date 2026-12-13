// Iteration 17 addendum (Qwen Cycle 2 Round 4): evidence authenticity,
// counted-views formula transparency, auto-approval safeguards,
// keep-live breach wording, revision escalation, fraud-reason
// transparency, no-show edge state. Everything here is a labelled
// preview — no window, formula, penalty or clawback rule is locked;
// those stay owner/counsel decisions and the order terms govern.

// ---- Evidence authenticity ----
// Preference ladder: platform API/native analytics first, live post
// second, screenshots last. A screenshot alone never proves views.
export const EVIDENCE_LADDER_KEYS = [
  "evLadderApi", "evLadderNative", "evLadderLive", "evLadderShot",
] as const;
export const EVIDENCE_NOTE =
  "Evidence preference: platform API or native analytics first, then " +
  "the live post itself, screenshots last. A screenshot alone never " +
  "proves views, and edited or recycled evidence is a fraud reason.";

/** Small deterministic fingerprint for duplicate-evidence preview.
 *  Not a security hash — it only spots the same link/text submitted
 *  twice so a human can check. */
export function evidenceFingerprint(text: string): string {
  const norm = text.trim().toLowerCase().replace(/\s+/g, " ");
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < norm.length; i++) {
    h1 = Math.imul(h1 ^ norm.charCodeAt(i), 0x01000193) >>> 0;
    h2 = Math.imul(h2 + norm.charCodeAt(i), 31) >>> 0;
  }
  return (h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0")).slice(0, 12);
}
export function isDuplicateEvidence(text: string, seen: string[]): boolean {
  if (!text.trim()) return false;
  return seen.includes(evidenceFingerprint(text));
}

// ---- Counted-views formula transparency ----
// Formula shown to both sides before money moves. Shortfall pro-rata
// and over-delivery are previews: over-delivery never auto-charges the
// brand beyond the order amount without an agreed top-up.
export const COUNTED_FORMULA =
  "counted views = highest dated verified count from the live post " +
  "(native analytics checked against the post), minus any views " +
  "removed as invalid in evidence review; payable views then follow " +
  "the agreed threshold/cap in the order terms.";
export function shortfallPreview(amount: number, countedViews: number, targetViews: number) {
  const ratio = targetViews > 0 ? Math.max(0, countedViews / targetViews) : 0;
  const cappedRatio = Math.min(1, ratio);
  const creatorPreview = Math.round(amount * cappedRatio);
  return {
    ratio, creatorPreview, refundPreview: amount - creatorPreview,
    overDelivered: ratio > 1,
    overViews: Math.max(0, countedViews - targetViews),
  };
}
export const SHORTFALL_NOTE =
  "Shortfall / over-delivery preview only — the final counted views " +
  "and any pro-rata split follow the order terms and evidence " +
  "review. Over-delivery never auto-charges beyond the order amount; " +
  "extra views are paid only if a top-up was agreed.";

// ---- Auto-approval / auto-release safeguards (preview) ----
// No auto-release is live. If the owner enables it, these safeguards
// are the minimum: proof submitted, notifications proven delivered,
// revision/dispute pauses the clock, and the window is stated in the
// order terms before funding. Window length is an owner decision.
export const AUTO_APPROVAL_SAFEGUARDS = [
  "autoSafeProof", "autoSafeNotify", "autoSafePause", "autoSafeWindow",
] as const;
export const AUTO_APPROVAL_NOTE =
  "Auto-approval is not live and no auto-release window is set. " +
  "This preview shows the safeguards that must exist first; the " +
  "window length stays an owner decision written into order terms.";

// ---- Keep-live breach / clawback wording (preview) ----
export const KEEP_LIVE_NOTE =
  "Preview wording only: if a post is deleted or made private before " +
  "the agreed keep-live window ends, payable views may be reduced " +
  "and already-released money may be reviewed under the order terms. " +
  "No clawback rule or penalty is set yet — owner/counsel decide.";

// ---- Revision cap / escalation ----
// Cap comes from the package/order (creator-set), never invented.
// Beyond the included rounds: agree more in messages, or escalate to
// support/dispute with evidence — endless free revisions are not owed.
export function revisionEscalation(used: number, included: number): "within" | "at_cap" | "beyond" | "unstated" {
  if (included <= 0) return "unstated";
  if (used < included) return "within";
  if (used === included) return "at_cap";
  return "beyond";
}
export const REVISION_ESCALATION_NOTE =
  "Revision rounds included come from the package/order. Beyond them, " +
  "agree extra rounds in messages or escalate to support/dispute " +
  "with evidence — the platform does not invent a cap or a fee.";

// ---- Fraud-reason transparency ----
// Specific reasons, never a vague "fraud" label: the accused side sees
// exactly what is alleged and can answer with evidence / appeal.
export const FRAUD_REASON_KEYS = [
  "fraudBoughtViews", "fraudFakeAnalytics", "fraudRecycledProof",
  "fraudLogoHidden", "fraudDeletedEarly", "fraudOffPlatform",
] as const;
export const FRAUD_NOTE =
  "Fraud flags name the specific reason and the evidence behind it. " +
  "A flag is an allegation to review, not a verdict — the other side " +
  "can answer with evidence and appeal.";

// ---- No-show / deadline edge state ----
// Creator never submitted proof and the deadline passed: display
// state only. Refund/release still follow terms + dispute review.
export function noShowState(status: string, dueDate: string | undefined, hasProof: boolean, now: number = Date.now()):
  "no_show" | "waiting" | "delivered" | "unknown" {
  if (hasProof || /proof|revision|approved|completed|paid/i.test(status)) return "delivered";
  if (!dueDate) return "unknown";
  const due = new Date(dueDate + (dueDate.length === 10 ? "T23:59:59" : "")).getTime();
  if (Number.isNaN(due)) return "unknown";
  return due < now ? "no_show" : "waiting";
}
export const NO_SHOW_NOTE =
  "No-show means the deadline passed with no proof in this room. It " +
  "does not by itself refund held money — message first, then use " +
  "cancellation request or dispute so evidence is reviewed.";
