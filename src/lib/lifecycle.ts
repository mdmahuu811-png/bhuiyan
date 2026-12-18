// Iteration 12: campaign lifecycle, brief version snapshots, order
// next-action and admin triage — one derivation source so list, detail,
// order room and admin never disagree about "what stage / who acts next".
import type { Campaign } from "@/lib/data";

export type CampaignStage =
  | "draft" | "in-review" | "live" | "closing" | "selection"
  | "delivery" | "completed" | "expired" | "paused" | "cancelled";

export const CAMPAIGN_STAGES: CampaignStage[] = [
  "draft", "in-review", "live", "closing", "selection", "delivery", "completed",
];

export function campaignStage(c: Campaign, now = Date.now()): CampaignStage {
  const s = (c.status || "").toLowerCase();
  if (/cancel/.test(s)) return "cancelled";
  if (/paused|hold/.test(s)) return "paused";
  if (/completed|done/.test(s)) return "completed";
  if (/delivery|in-progress|in progress/.test(s)) return "delivery";
  if (/selection|shortlist/.test(s)) return "selection";
  if (/draft/.test(s)) return "draft";
  if (/review|pending/.test(s)) return "in-review";
  // i402 deadline date is a Dhaka calendar day: expired only after
  // 23:59:59 Asia/Dhaka on that date (was UTC midnight = 06:00 Dhaka).
  const dlText402 = /^\d{4}-\d{2}-\d{2}$/.test(c.deadlineDate || "") ? c.deadlineDate
    : (() => { const m = /^(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(\d{4})$/i.exec((c.deadline || "").trim());
        if (!m) return "";
        const mo = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"].indexOf(m[2].slice(0,3).toLowerCase()) + 1;
        return `${m[3]}-${String(mo).padStart(2,"0")}-${m[1].padStart(2,"0")}`; })(); // i402 passed deadline label never stays open
  const dlReal402 = dlText402 && new Date(dlText402 + "T00:00:00Z").toISOString().slice(0, 10) === dlText402; // i402 invalid calendar date never rolls over
  const dl402 = dlReal402 ? Date.parse(dlText402 + "T23:59:59+06:00") : NaN;
  const past = (dlText402 !== "" && !dlReal402) || (!Number.isNaN(dl402) && dl402 < now) // i402 invalid deadline never stays open
    || /ended|expired|closed/.test(s) || /ended|expired/i.test(c.deadline || "");
  if (past) return "expired";
  const soon = !Number.isNaN(dl402) && dl402 - now < 48 * 3600e3;
  const nearlyFull = c.creatorsNeeded > 0 && c.applied / c.creatorsNeeded >= 0.9;
  if (soon || nearlyFull) return "closing";
  return "live";
}

export const stageAcceptsApplications = (st: CampaignStage) => st === "live" || st === "closing";

// Who must act next, per stage. Honest process wording — no time promise.
export const CAMPAIGN_NEXT: Record<CampaignStage, { who: "brand" | "creator" | "platform" | "none"; key: string }> = {
  draft: { who: "brand", key: "nextDraft" },
  "in-review": { who: "platform", key: "nextInReview" },
  live: { who: "creator", key: "nextLive" },
  closing: { who: "creator", key: "nextClosing" },
  selection: { who: "brand", key: "nextSelection" },
  delivery: { who: "creator", key: "nextDelivery" },
  completed: { who: "none", key: "nextCompleted" },
  expired: { who: "none", key: "nextExpired" },
  paused: { who: "platform", key: "nextPaused" },
  cancelled: { who: "none", key: "nextCancelled" },
};

// ---- Brief version snapshot -------------------------------------------------
// A stable fingerprint of everything an applicant relies on. Applications
// record the fingerprint they applied under, so a later brief edit can
// never silently change the terms someone applied to.
export type BriefSnapshot = Record<string, string>;

export function briefSnapshot(c: Campaign): BriefSnapshot {
  return {
    title: c.title, brand: c.brand, category: c.category,
    budget: String(c.budget), creatorsNeeded: String(c.creatorsNeeded),
    deadline: c.deadlineDate || c.deadline, platform: c.platform || "",
    funded: c.funded ? "funded" : "funding", desc: c.desc,
    rights: c.rights ? JSON.stringify(c.rights) : "",
  };
}

export function briefVersion(c: Campaign): string {
  const snap = briefSnapshot(c);
  const text = Object.keys(snap).sort().map((k) => `${k}=${snap[k]}`).join("|");
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < text.length; i++) {
    h1 = Math.imul(h1 ^ text.charCodeAt(i), 0x01000193) >>> 0;
    h2 = Math.imul(h2 + text.charCodeAt(i), 31) >>> 0;
  }
  return "v-" + h1.toString(36) + h2.toString(36).slice(0, 4);
}

export function briefChanges(prev: BriefSnapshot, next: BriefSnapshot): string[] {
  return Object.keys(next).filter((k) => (prev[k] ?? "") !== next[k]);
}

// ---- Order next-action ------------------------------------------------------
export type OrderNext = { who: "brand" | "creator" | "platform" | "none"; key: string; moneyKey: string };
export function orderNext(stage: string): OrderNext {
  const s = stage.toLowerCase();
  if (/dispute/.test(s)) return { who: "platform", key: "ordNextDispute", moneyKey: "moneyFrozen" };
  if (/approved|completed|paid|released/.test(s)) return { who: "none", key: "ordNextDone", moneyKey: "moneyReleased" };
  if (/proof/.test(s)) return { who: "brand", key: "ordNextProof", moneyKey: "moneyHeld" };
  if (/revision/.test(s)) return { who: "creator", key: "ordNextRevision", moneyKey: "moneyHeld" };
  if (/progress|funded|created|pending/.test(s)) return { who: "creator", key: "ordNextProgress", moneyKey: "moneyHeld" };
  return { who: "platform", key: "ordNextUnknown", moneyKey: "moneyHeld" };
}

// ---- Admin triage -----------------------------------------------------------
// Internal ordering only. Targets are working aims for the admin queue,
// never a promise shown to users as a service guarantee.
export type TriageItem = {
  ref: string; kind: "dispute" | "report" | "ticket" | "verification" | "campaign" | "admin-claim";
  title: string; status: string; priority: 1 | 2 | 3; targetKey: string;
};
const KIND_PRIORITY: Record<TriageItem["kind"], 1 | 2 | 3> = {
  dispute: 1, report: 1, ticket: 2, verification: 2, campaign: 3, "admin-claim": 3,
};
const KIND_TARGET: Record<TriageItem["kind"], string> = {
  dispute: "triageTargetDispute", report: "triageTargetReport", ticket: "triageTargetTicket",
  verification: "triageTargetVerify", campaign: "triageTargetCampaign", "admin-claim": "triageTargetClaim",
};
export function triageItem(kind: TriageItem["kind"], ref: string, title: string, status: string): TriageItem {
  return { ref, kind, title, status, priority: KIND_PRIORITY[kind], targetKey: KIND_TARGET[kind] };
}
export const sortTriage = (items: TriageItem[]) =>
  [...items].sort((a, b) => a.priority - b.priority || a.kind.localeCompare(b.kind));
