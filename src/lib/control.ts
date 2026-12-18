// Iteration 16: user control / exit / records depth.
// Application withdraw, brand asset pack, earnings statement CSV, and
// order cancellation-request preview. Pure logic; nothing here moves
// money, locks owner policy, or promises an outcome — cancellation and
// refunds follow the order terms + evidence review (route registry).

// ---- Application withdraw ----
// A creator can withdraw while the application is still open (applied /
// shortlisted). Once selected into an order, exit goes through the order
// room / dispute path instead — never a silent delete.
export const WITHDRAWABLE = ["applied", "submitted", "pending", "under review", "in review", "shortlisted"];
export function canWithdraw(status: string): boolean {
  return WITHDRAWABLE.includes(status.trim().toLowerCase());
}
export const WITHDRAW_NOTE =
  "Withdrawing ends this application — the brand sees it as withdrawn. " +
  "No money is involved at application stage. If you were already " +
  "selected into an order, use the order room instead.";

// ---- Brand asset pack ----
// Logo link + brand colour + tagline + don'ts, attached to the campaign
// so applicants see exactly what they would place. Optional fields;
// the logo file itself is still supplied in the order room after
// selection (no Storage/Blaze needed for a public https link).
export type AssetPack = { logoLink: string; colour: string; tagline: string; donts: string };
export const EMPTY_ASSET_PACK: AssetPack = { logoLink: "", colour: "", tagline: "", donts: "" };
export const ASSET_PACK_NOTE =
  "Optional, but applicants place your logo better when they can see it. " +
  "Use a public https link — the final logo file is still supplied in " +
  "the order room after selection.";

// i384 logo URL hardening: the stored link sits on a public-readable
// campaign doc and is loaded by admin + promoter browsers, so it must
// be a plain public https URL — no embedded credentials (password
// would be world-readable + sent as Basic auth), no private/reserved
// IP or local hostname (brand-supplied link must not probe the
// viewer's network), no whitespace/control/backslash smuggling (the
// raw string is stored, so what validates must be what renders).
// Hostname is parsed, not substring-matched: 10.evil.com is public,
// 172.16.0.5 / [::1] / 169.254.169.254 are not.
export function logoUrlOk384(raw: string): boolean {
  const v = String(raw || "").trim();
  if (!v || /[\s\u0000-\u001f\u007f\\]/.test(v)) return false;
  let u: URL;
  try { u = new URL(v); } catch { return false; }
  if (u.protocol !== "https:" || u.username || u.password) return false;
  const host = u.hostname.toLowerCase().replace(/\.$/, "");
  if (!host || host === "localhost" || host.endsWith(".localhost")
      || host.endsWith(".local") || host.endsWith(".internal")) return false;
  const v4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (v4) {
    const [a, b] = [Number(v4[1]), Number(v4[2])];
    if (a === 0 || a === 10 || a === 127 || a >= 240
        || (a === 100 && b >= 64 && b <= 127) // CGNAT 100.64/10
        || (a === 169 && b === 254) // link-local / cloud metadata
        || (a === 172 && b >= 16 && b <= 31) // 172.16/12
        || (a === 192 && b === 168)
        || (a === 198 && (b === 18 || b === 19))) return false; // benchmarking
    return true;
  }
  if (host.startsWith("[")) { // IPv6 literal (hostname keeps brackets)
    const h6 = host.slice(1, -1);
    if (h6 === "::1" || h6 === "::" || /^fe[89ab]/.test(h6) // loopback/unspec/link-local fe80::/10
        || /^f[cd]/.test(h6) // unique-local fc00::/7
        || h6.startsWith("::ffff:")) return false; // v4-mapped: judge the v4 form, never trust it
    return true;
  }
  return host.includes("."); // bare intranet name (https://router/logo.png) is not public
}

export function validateAssetPack(p: AssetPack): string[] {
  const errs: string[] = [];
  if (p.logoLink.trim() && !logoUrlOk384(p.logoLink)) errs.push("assetErrLink");
  if (p.colour.trim() && !/^#?[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$/.test(p.colour.trim())) errs.push("assetErrColour");
  if (p.tagline.trim().length > 80) errs.push("assetErrTagline");
  if (p.donts.trim().length > 200) errs.push("assetErrDonts");
  return errs;
}

export function normaliseAssetPack(raw: unknown): AssetPack | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const o = raw as Record<string, unknown>;
  const s = (k: string, max: number) => (typeof o[k] === "string" ? (o[k] as string).trim().slice(0, max) : "");
  const pack: AssetPack = { logoLink: s("logoLink", 300), colour: s("colour", 7), tagline: s("tagline", 80), donts: s("donts", 200) };
  if (validateAssetPack(pack).length) return undefined;
  if (!pack.logoLink && !pack.colour && !pack.tagline && !pack.donts) return undefined;
  return pack;
}

// ---- Earnings statement CSV ----
// Client-generated from rows already on screen. Demo rows are labelled
// DEMO in the file itself so a downloaded statement can never be
// mistaken for a real financial record.
export type StatementRow = { label: string; detail: string; amount: string };
const csvCell = (v: string) => `"${String(v).replace(/"/g, '""')}"`;
export function statementCsv(rows: StatementRow[], demo: boolean, date = new Date().toISOString().slice(0, 10)): string {
  const head = demo
    ? `# DEMO statement — sample data only, not a financial record (${date})`
    : `# Earnings statement exported ${date} — amounts as shown in Payment Overview; final settlement follows order terms`;
  return [head, "label,detail,amount", ...rows.map((r) => [csvCell(r.label), csvCell(r.detail), csvCell(r.amount)].join(","))].join("\n");
}
export const STATEMENT_NOTE =
  "Downloads a CSV of the activity and payout rows shown here. " +
  "Demo rows are labelled DEMO inside the file.";

// ---- Order cancellation request preview ----
// A request is not a cancellation: the other side / admin confirms, and
// held money follows the refund-by-stage terms in the route registry.
export type CancelPreview = { key: string; refundablePreview: boolean };
export function cancelPreview(status: string): CancelPreview {
  const s = status.toLowerCase();
  if (/dispute/.test(s)) return { key: "cancelStageDispute", refundablePreview: false };
  if (/approved|completed|released|paid/.test(s)) return { key: "cancelStageDone", refundablePreview: false };
  if (/proof|revision|delivered|live/.test(s)) return { key: "cancelStageProof", refundablePreview: false };
  return { key: "cancelStageBefore", refundablePreview: true };
}
export const CANCEL_NOTE =
  "A cancellation request is not a cancellation. The other side or an " +
  "admin confirms it, and any held money follows the refund-by-stage " +
  "terms — nothing is refunded automatically by this button.";

// ---- Qwen Cycle 2 Round 2 addendum ----
// (1) Split confidentiality: public calculators show only user-entered
// rate maths. The company/creator/platform split is agreed privately
// per campaign and is never shown as a public percentage slider.
export const SPLIT_PRIVACY_NOTE =
  "This calculator shows only your entered rate maths. How a campaign " +
  "amount is split is agreed privately per campaign and is not shown here.";

// (4)+(5) Verification states incl. brand verification, platform
// ownership, payout name-match, onboarding status + appeal.
// Internal review aim is a working target, never a user promise.
export type VerifState = "not_submitted" | "pending" | "approved" | "rejected" | "appeal_pending";
export function normaliseVerifState(raw: unknown, verified?: unknown): VerifState {
  if (verified === true) return "approved";
  const s = String(raw ?? "").toLowerCase();
  if (/appeal/.test(s)) return "appeal_pending";
  if (/pend|review|submitted/.test(s)) return "pending";
  if (/reject|declin|denied/.test(s)) return "rejected";
  if (/approv|verified/.test(s)) return "approved";
  return "not_submitted";
}
export const VERIF_NEXT_KEY: Record<VerifState, string> = {
  not_submitted: "verifNextSubmit", pending: "verifNextPending",
  approved: "verifNextApproved", rejected: "verifNextRejected",
  appeal_pending: "verifNextAppeal",
};
export const VERIF_SLA_NOTE =
  "Internal working aim only — not a promise. Reviews can take longer " +
  "when links do not match or evidence is missing.";
export function canAppeal(state: VerifState): boolean { return state === "rejected"; }

// Platform ownership: a pasted link is "linked", never "owned", until
// the verification check (e.g. code in bio / admin review) passes.
export type OwnershipState = "not_linked" | "linked_unchecked" | "ownership_checked";
export function ownershipState(link: string, checked: boolean): OwnershipState {
  if (!link.trim()) return "not_linked";
  return checked ? "ownership_checked" : "linked_unchecked";
}

// Payout name-match (KYC-lite): holder name vs account name, compared
// loosely; a mismatch is a flag for extra checks, not an accusation.
export type NameMatchState = "no_method" | "matched" | "needs_check";
export function payoutNameMatch(accountName: string, holderNames: string[]): NameMatchState {
  if (!holderNames.length) return "no_method";
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z\u0980-\u09ff ]/g, "").trim();
  const a = norm(accountName);
  if (!a) return "needs_check";
  return holderNames.some((h) => { const n = norm(h); return n && (n === a || n.includes(a) || a.includes(n)); })
    ? "matched" : "needs_check";
}

// (3) Demo sandbox: write actions that imply a real session are blocked
// in demo preview; navigation and device-only previews stay available.
export const DEMO_BLOCKED_ACTIONS = [
  "save profile", "submit for verification", "publish campaign",
  "request payout", "send ticket", "approve & release", "place order",
  "submit application", "open dispute", "submit review",
];
export function isDemoBlockedAction(label: string): boolean {
  const s = label.toLowerCase();
  return DEMO_BLOCKED_ACTIONS.some((a) => s.includes(a));
}
export const DEMO_SANDBOX_NOTE =
  "Sandbox demo — you are not signed in and nothing here is real. " +
  "Actions that would write to an account are blocked; log in to use them.";
