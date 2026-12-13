// Iteration 10 growth helpers: indicative multi-currency display, shortlist
// merge, saved-search digest preferences, availability holds.
// Money rule: BDT is the only settlement currency. INR/NPR figures are
// display-only conversions at a labelled indicative rate — never a quote.

export type Currency = "BDT" | "INR" | "NPR";
export const CURRENCIES: { code: Currency; symbol: string; label: string; perBdt: number }[] = [
  { code: "BDT", symbol: "৳", label: "৳ BDT", perBdt: 1 },
  // Indicative display rates only (rounded, not live FX, not a payment quote).
  { code: "INR", symbol: "₹", label: "₹ INR", perBdt: 0.72 },
  { code: "NPR", symbol: "रू", label: "रू NPR", perBdt: 1.15 },
];
export const FX_NOTE_DATE = "2026-12-14";

export function formatMoney(bdt: number, cur: Currency): string {
  const c = CURRENCIES.find((x) => x.code === cur) ?? CURRENCIES[0];
  const v = Math.round(bdt * c.perBdt);
  return `${c.symbol}${v.toLocaleString("en-IN")}${cur === "BDT" ? "" : " ≈"}`;
}

// Guest shortlist (device) merged into the account shortlist on login:
// union, account order first, no duplicates, capped.
export function mergeShortlist(account: string[], guest: string[], cap = 100): string[] {
  const seen = new Set<string>(); const out: string[] = [];
  for (const u of [...account, ...guest]) {
    const s = String(u || "").trim();
    if (s && !seen.has(s)) { seen.add(s); out.push(s); }
    if (out.length >= cap) break;
  }
  return out;
}

export type DigestPrefs = {
  enabled: boolean;
  frequency: "daily" | "weekly" | "off";
  channels: { inApp: boolean; email: boolean };
  quietHours: boolean;
};
export const defaultDigest: DigestPrefs = {
  enabled: true, frequency: "weekly",
  channels: { inApp: true, email: false }, quietHours: true,
};
export function normaliseDigest(raw: unknown): DigestPrefs {
  const r = (raw && typeof raw === "object" ? raw : {}) as Partial<DigestPrefs>;
  return {
    enabled: r.enabled !== false,
    frequency: r.frequency === "daily" || r.frequency === "off" ? r.frequency : "weekly",
    channels: { inApp: r.channels?.inApp !== false, email: r.channels?.email === true },
    quietHours: r.quietHours !== false,
  };
}

export type HoldRequest = {
  id: string; creatorUsername: string; creatorName: string;
  date: string; note: string; status: "requested" | "confirmed" | "declined" | "expired";
  createdAt: string;
};
// A hold is a request only: it reserves nothing and takes no money until the
// creator confirms inside an order. Holds lapse after 48 hours unconfirmed.
export const HOLD_TTL_HOURS = 48;
export function holdExpired(h: HoldRequest, now = Date.now()): boolean {
  return h.status === "requested" && now - Date.parse(h.createdAt) > HOLD_TTL_HOURS * 3600_000;
}
