// Iteration 17: delivery & revision depth.
// Structured revision requests (reason + note, recorded on the order),
// delivery-deadline state, and extension requests. Pure logic; nothing
// here moves money or locks owner policy — a revision/extension request
// is not an approval, held money follows the order terms, and the
// original deadline stays until the other side confirms a change.

// ---- Structured revision requests ----
// Replaces the old vague "request revision" stage flip: the brand says
// exactly what is wrong, the creator fixes that, both sides (and admin
// in a dispute) see the same recorded list.
export const REVISION_REASONS = [
  "logo_not_visible",
  "wrong_placement",
  "mention_missing",
  "disclosure_missing",
  "wrong_link",
  "other",
] as const;
export type RevisionReason = (typeof REVISION_REASONS)[number];

export type RevisionRequest = {
  reason: RevisionReason;
  note: string;
  at: string; // ISO date
  status: "requested" | "resubmitted" | "closed";
};

export const REVISION_NOTE =
  "A revision request tells the creator exactly what to fix. It does " +
  "not release or refund held money — approval, cancellation agreement " +
  "or a dispute decision does that under the order terms.";

// Revisions only make sense once proof exists and before completion.
export function canRequestRevision(status: string): boolean {
  const s = status.toLowerCase();
  if (/approved|completed|released|paid|dispute|cancel/.test(s)) return false;
  return /proof|revision|delivered|live|review/.test(s);
}

export function validateRevision(reason: string, note: string): string[] {
  const errs: string[] = [];
  if (!(REVISION_REASONS as readonly string[]).includes(reason)) errs.push("revErrReason");
  const n = note.trim();
  if (n.length < 10) errs.push("revErrNoteShort");
  if (n.length > 500) errs.push("revErrNoteLong");
  return errs;
}

export function normaliseRevisions(raw: unknown): RevisionRequest[] {
  if (!Array.isArray(raw)) return [];
  const out: RevisionRequest[] = [];
  for (const r of raw.slice(0, 50)) {
    if (!r || typeof r !== "object") continue;
    const o = r as Record<string, unknown>;
    const reason = String(o.reason ?? "");
    if (!(REVISION_REASONS as readonly string[]).includes(reason)) continue;
    const st = String(o.status ?? "requested");
    out.push({
      reason: reason as RevisionReason,
      note: String(o.note ?? "").slice(0, 500),
      at: String(o.at ?? "").slice(0, 10),
      status: st === "resubmitted" || st === "closed" ? st : "requested",
    });
  }
  return out;
}

// ---- Delivery deadline state ----
// Derived from the agreed delivery date only. "Overdue" is a display
// state, not an automatic penalty or refund — the order terms and any
// dispute decision govern what happens next.
export type DeliveryState = "unknown" | "on_time" | "due_soon" | "overdue" | "done";

export function deliveryState(
  dueDate: string | undefined,
  status: string,
  now: number = Date.now(),
): { state: DeliveryState; daysLeft: number | null } {
  if (/approved|completed|released|paid/.test(status.toLowerCase()))
    return { state: "done", daysLeft: null };
  if (!dueDate) return { state: "unknown", daysLeft: null };
  const due = new Date(dueDate + (dueDate.length === 10 ? "T23:59:59" : "")).getTime();
  if (Number.isNaN(due)) return { state: "unknown", daysLeft: null };
  const daysLeft = Math.ceil((due - now) / 86400000);
  if (daysLeft < 0) return { state: "overdue", daysLeft };
  if (daysLeft <= 1) return { state: "due_soon", daysLeft };
  return { state: "on_time", daysLeft };
}

export const DELIVERY_NOTE =
  "The deadline state is worked out from the agreed delivery date. " +
  "Being overdue does not by itself refund or release held money — " +
  "message early, or use the dispute path if work does not arrive.";

// ---- Extension requests ----
// Creator asks for more time with a new date + reason. A request is
// not an approval: the original deadline stays on the order until the
// brand confirms the change in this room / messages.
export type ExtensionRequest = {
  newDate: string;
  reason: string;
  at: string;
  status: "requested" | "confirmed" | "declined";
};

export const EXTENSION_NOTE =
  "An extension request is not an approval. The original deadline " +
  "stays until the other side confirms the new date.";

export function validateExtension(newDate: string, reason: string, now: number = Date.now()): string[] {
  const errs: string[] = [];
  const d = new Date(newDate + "T23:59:59").getTime();
  if (!newDate || Number.isNaN(d) || d <= now) errs.push("extErrDate");
  if (d - now > 90 * 86400000) errs.push("extErrTooFar");
  const r = reason.trim();
  if (r.length < 10) errs.push("extErrReasonShort");
  if (r.length > 500) errs.push("extErrReasonLong");
  return errs;
}

export function normaliseExtensions(raw: unknown): ExtensionRequest[] {
  if (!Array.isArray(raw)) return [];
  const out: ExtensionRequest[] = [];
  for (const r of raw.slice(0, 50)) {
    if (!r || typeof r !== "object") continue;
    const o = r as Record<string, unknown>;
    const newDate = String(o.newDate ?? "").slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(newDate)) continue;
    const st = String(o.status ?? "requested");
    out.push({
      newDate,
      reason: String(o.reason ?? "").slice(0, 500),
      at: String(o.at ?? "").slice(0, 10),
      status: st === "confirmed" || st === "declined" ? st : "requested",
    });
  }
  return out;
}

// ---- Package revision terms ----
// Creators state how many revision rounds a package includes, so the
// expectation is set before ordering. 0 = not stated / agree in the
// order room; the platform does not invent a cap the creator did not set.
export const MAX_PACKAGE_REVISIONS = 10;
export function normaliseRevisionsIncluded(raw: unknown): number {
  const n = typeof raw === "number" ? Math.round(raw) : 0;
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(n, MAX_PACKAGE_REVISIONS);
}
export const PACKAGE_REVISIONS_NOTE =
  "Revisions included is set by the creator per package. If it is not " +
  "stated, agree revision rounds in the order room before work starts.";

// ---- Qwen C2R3: trust & safety fencing ----
// Direct/off-platform route is fenced, never legitimised: paying a
// personal bKash/Nagad number is outside held payment, with no freeze,
// no refund route and no platform protection. Whether a direct route
// exists at all stays an owner decision — this only warns.
export const DIRECT_ROUTE_WARNING =
  "Paying a personal bKash/Nagad number directly is outside held " +
  "payment: no money is held, nothing can be frozen, and the platform " +
  "cannot refund money it never held. Anyone asking you to pay " +
  "off-platform is asking you to give up that protection.";

// Proof standard (Day 0/3/7): what both sides check, in order. Native
// platform analytics screenshots support the live link; views are
// still counted from the live post under the order terms.
export const PROOF_STANDARD_KEYS = [
  "proofStdDay0", "proofStdLogo", "proofStdAd", "proofStdDay3",
  "proofStdDay7", "proofStdKeepLive",
] as const;
export const PROOF_STANDARD_NOTE =
  "Day 0: live link + logo visible. Day 3 and Day 7: dated view counts " +
  "from native platform analytics, checked against the live post. " +
  "Keep the post live for the agreed window — deleting early can " +
  "affect payable views under the order terms.";

// Dispute pro-rata preview: illustrative maths only (verified views vs
// agreed target), never the decision. Admin decides from evidence;
// either side can appeal with new evidence. Working-aim timing is an
// internal target, not a promise.
export function proRataPreview(amount: number, verifiedViews: number, targetViews: number) {
  const ratio = targetViews > 0 ? Math.min(1, Math.max(0, verifiedViews / targetViews)) : 0;
  const creatorPreview = Math.round(amount * ratio);
  return { ratio, creatorPreview, refundPreview: amount - creatorPreview };
}
export const DISPUTE_PREVIEW_NOTE =
  "Pro-rata preview only — illustrative maths from the numbers entered, " +
  "not the dispute decision. Admin reviews evidence from both sides; " +
  "either side can appeal with new evidence. Review timing is an " +
  "internal working aim, not a promise.";

// Report form: order/campaign ID + urgency + freeze request + evidence
// link (https only; no file upload until Storage exists).
export const REPORT_URGENCY = ["normal", "urgent_money", "urgent_safety"] as const;
export function validateReportExtra(targetId: string, urgency: string, evidenceLink: string): string[] {
  const errs: string[] = [];
  if (targetId.trim().length > 80) errs.push("repErrIdLong");
  if (!(REPORT_URGENCY as readonly string[]).includes(urgency)) errs.push("repErrUrgency");
  if (evidenceLink.trim()) {
    let ok = false;
    try {
      const u = new URL(evidenceLink.trim());
      ok = u.protocol === "https:" && !/localhost|127\.0\.0\.1|192\.168\.|10\./.test(u.hostname);
    } catch { ok = false; }
    if (!ok) errs.push("repErrEvidence");
  }
  return errs;
}
export const FREEZE_REQUEST_NOTE =
  "A freeze request asks admin to pause release while evidence is " +
  "reviewed. It does not by itself freeze or refund held money.";
