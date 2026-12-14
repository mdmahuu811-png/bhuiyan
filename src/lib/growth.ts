// Iteration 76 owner lock: US dollar ($) is the ONLY currency shown
// anywhere on Bhuiyan — total earn, balance, budgets, rates, payouts
// and transfers are all in dollars. Payment method names (bKash,
// Nagad, Rocket, UPI, Binance, Bank account) stay; amounts are $.
export type Currency = "USD";
export const CURRENCIES: { code: Currency; symbol: string; label: string; perUsd: number }[] = [
  { code: "USD", symbol: "$", label: "$ USD", perUsd: 1 },
];
export const FX_NOTE_DATE = "2026-12-14";
export function formatMoney(usd: number, _cur: Currency = "USD"): string {
  return `$${Math.round(usd).toLocaleString("en-US")}`;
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
