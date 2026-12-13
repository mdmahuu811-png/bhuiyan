// Iteration 15: payout-method registry (masked), account security centre,
// applicant comparison maths, campaign clone-to-draft.
// Pure logic. No owner economics locked: payout methods are display/recording
// only until real payments are approved; nothing here moves money.

// ---- Payout methods ----
// Only a masked copy is stored (method + holder name + last 3 digits). The
// full account number is never stored in the registry — it is confirmed at
// payout time. This limits damage if an account is ever compromised.
export type PayoutMethod = {
  id: string; method: string; holder: string; masked: string; last3: string;
  isDefault: boolean; addedAt: string;
};

export const MAX_PAYOUT_METHODS = 5;
export const BD_MOBILE_METHODS = ["bKash", "Nagad", "Rocket", "Upay"];

export const PAYOUT_REGISTRY_NOTE =
  "Only a masked copy is stored here (method, account holder name and the " +
  "last 3 digits). The full account number is never stored in this list — " +
  "you confirm it when a payout is processed. Saving a method does not " +
  "move any money and does not promise a payout time.";

export function maskAccount(raw: string): string {
  const clean = raw.replace(/[\s-]/g, "");
  if (clean.length <= 3) return "•••";
  return clean.slice(0, 2) + "••• •••" + clean.slice(-3);
}

// Returns i18n error keys; empty = valid. BD mobile wallets need a real
// 01[3-9]xxxxxxxx number; other methods need a plausible account id.
export function validatePayoutMethod(method: string, holder: string, account: string): string[] {
  const errs: string[] = [];
  if (holder.trim().length < 3 || holder.trim().length > 60) errs.push("payErrHolder");
  const clean = account.replace(/[\s-]/g, "");
  if (BD_MOBILE_METHODS.includes(method)) {
    if (!/^01[3-9]\d{8}$/.test(clean)) errs.push("payErrMobile");
  } else if (clean.length < 4 || clean.length > 64) errs.push("payErrAccount");
  return errs;
}

export function makePayoutMethod(method: string, holder: string, account: string, isDefault: boolean): PayoutMethod {
  const clean = account.replace(/[\s-]/g, "");
  return {
    id: "pm" + Date.now().toString(36),
    method, holder: holder.trim().slice(0, 60),
    masked: maskAccount(clean), last3: clean.slice(-3),
    isDefault, addedAt: new Date().toISOString(),
  };
}

export function normalisePayoutMethods(raw: unknown): PayoutMethod[] {
  if (!Array.isArray(raw)) return [];
  const out: PayoutMethod[] = [];
  for (const r of raw) {
    if (!r || typeof r !== "object") continue;
    const o = r as Record<string, unknown>;
    const method = typeof o.method === "string" ? o.method : "";
    const holder = typeof o.holder === "string" ? o.holder.trim().slice(0, 60) : "";
    const masked = typeof o.masked === "string" ? o.masked.slice(0, 24) : "";
    const last3 = typeof o.last3 === "string" ? o.last3.slice(-3) : "";
    if (!method || !holder || !masked) continue;
    // Never resurrect a full number: a stored value without mask dots is dropped.
    if (!masked.includes("•")) continue;
    out.push({
      id: typeof o.id === "string" ? o.id : "pm" + out.length,
      method, holder, masked, last3,
      isDefault: o.isDefault === true,
      addedAt: typeof o.addedAt === "string" ? o.addedAt : "",
    });
    if (out.length >= MAX_PAYOUT_METHODS) break;
  }
  // Exactly one default when the list is non-empty.
  if (out.length && !out.some((m) => m.isDefault)) out[0].isDefault = true;
  let seenDefault = false;
  for (const m of out) { if (m.isDefault && seenDefault) m.isDefault = false; if (m.isDefault) seenDefault = true; }
  return out;
}

export function withDefault(list: PayoutMethod[], id: string): PayoutMethod[] {
  return list.map((m) => ({ ...m, isDefault: m.id === id }));
}

// ---- Account security centre ----
// Honest scope: password reset email and sign-out are real Firebase actions.
// "Sign out everywhere" and login history need a backend and are NOT claimed.
export const SECURITY_NOTE =
  "We will never ask for your bKash/Nagad PIN, OTP code or password — by " +
  "phone, message or email. Anyone who asks is not us. Password reset and " +
  "sign-out below are real account actions; signing out every device at " +
  "once needs a backend step that is not enabled yet, so it is not offered " +
  "as a button here.";

// ---- Applicant comparison ----
// Estimated cost per 1M views from the creator's own quote and stated
// expected views. Creator-stated numbers, labelled estimate — never a
// view promise and never a ranking the platform endorses.
export function estPerMillion(quote: number, expectedViews: number): number | null {
  if (!quote || quote <= 0 || !expectedViews || expectedViews <= 0) return null;
  return Math.round((quote / expectedViews) * 1_000_000);
}
export const COMPARE_NOTE =
  "Quotes and expected views are stated by each creator. The per-million " +
  "figure is simple maths on those stated numbers — an estimate for " +
  "comparison, not a promise of views or earnings.";

// ---- Campaign clone ----
// Duplicate a campaign brief into a fresh device draft for the create
// wizard. A clone is a new draft only: it copies no applications, orders or money,
// and no deadline, and publishes nothing by itself.
export const CLONE_NOTE =
  "Duplicating copies the brief into a new draft on this device. It copies " +
  "no applications, orders or money, and nothing is published until you " +
  "review and publish the new campaign yourself.";

export type CloneSource = {
  title: string; brand: string; category: string; platform?: string;
  budget: number; creatorsNeeded: number; desc: string;
};
export function cloneDraft(c: CloneSource): Record<string, unknown> {
  return {
    title: (c.title + " (copy)").slice(0, 120),
    brand: c.brand, category: c.category,
    platform: c.platform || "Facebook",
    budget: c.budget, creators: c.creatorsNeeded,
    days: 14, brief: c.desc, advance: 25,
  };
}
