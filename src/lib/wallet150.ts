// Iteration 150 shared money-destination rules (Round 2 adversarial fixes).
// One source of truth for Wallet + Earnings + Settings + Profile keys.
// uid-scoped storage: a signed-in account NEVER auto-claims the legacy
// unscoped keys (another user's numbers must not leak on a shared device).
// Demo (no uid) may keep/migrate its own legacy data.
export const PAY150 = ["bKash", "Nagad", "Binance"] as const;
export type Wallet150 = { nums: Record<string, string>; holders: Record<string, string>; updatedAt: Record<string, string>; def: string;
  // i177 account sync: removal tombstones + default-change time, so a
  // method removed on one device never resurrects from a stale copy.
  removedAt?: Record<string, string>; defAt?: string };
export const emptyWallet150 = (): Wallet150 => ({ nums: {}, holders: {}, updatedAt: {}, def: "", removedAt: {}, defAt: "" });

export const walletKey150 = (uid?: string | null) => `bhuiyan-wallet131:${uid || "demo"}`;
export const profileKey150 = (uid?: string | null) => `bhuiyan-profile:${uid || "demo"}`;
export const pctKey150 = (uid?: string | null) => `bhuiyan-profile-pct:${uid || "demo"}`;

// Bangla + Devanagari digits -> ASCII.
export const normDigits150 = (s: string) =>
  (s || "").replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d).toString())
           .replace(/[०-९]/g, (d) => "०१२३४५६७८९".indexOf(d).toString());

// BD mobile normalise: +880 / 880 / 00880 prefixes, spaces, dashes, parens.
export function normBD150(raw: string): string {
  let s = normDigits150(raw || "").replace(/[\s\-()]/g, "");
  if (s.startsWith("+880")) s = "0" + s.slice(4);
  else if (s.startsWith("00880")) s = "0" + s.slice(5);
  else if (s.startsWith("880")) s = "0" + s.slice(3);
  return s;
}
export const isBD150 = (v: string) => /^01[3-9]\d{8}$/.test(normBD150(v || ""));

// Holder name: letters + combining marks (Bangla/Hindi/Nepali vowel signs),
// spaces, dot, hyphen, straight + curly apostrophe; at least 2 letters.
export function holderOk150(name: unknown): boolean {
  if (typeof name !== "string") return false;
  const s = name.trim();
  if (s.length < 2 || s.length > 60) return false;
  if (!/^[\p{L}\p{M} .'\u2019-]+$/u.test(s)) return false;
  return (s.match(/\p{L}/gu) || []).length >= 2;
}

// Binance destination classify: email (strict) / numeric UID 6-20 /
// BD phone (specific rejection) / bad. Never a password.
export function binanceClass150(raw: string): "email" | "uid" | "phone" | "bad" {
  const rawTrim = normDigits150((raw || "").trim()).replace(/\s/g, "");
  // i151: an email keeps its hyphen (a-b@x.com is a different inbox);
  // only a numeric UID / phone has separators stripped.
  if (rawTrim.includes("@")) return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(rawTrim) ? "email" : "bad";
  const s = rawTrim.replace(/[\-()]/g, "");
  if (!s) return "bad";
  if (isBD150(s)) return "phone";
  if (/^\d{6,20}$/.test(s)) return "uid";
  return "bad";
}
export const normDest150 = (m: string, v: string) => {
  if (m !== "Binance") return normBD150(v || "");
  const s = normDigits150((v || "").trim()).replace(/\s/g, "");
  return s.includes("@") ? s.toLowerCase() : s.replace(/[\-()]/g, ""); // i151 email hyphen kept
};
export function validDest150(m: string, v: string): boolean {
  if (typeof v !== "string" || !v) return false;
  return m === "Binance" ? ["email", "uid"].includes(binanceClass150(v)) : isBD150(v);
}
// ONE readiness predicate everywhere: valid destination + holder
// (Binance needs no holder name).
export const ready150 = (m: string, w: Wallet150) =>
  validDest150(m, w.nums[m] || "") && (m === "Binance" || holderOk150(w.holders[m]));

export const mask150 = (m: string, v: string) => {
  const s = normDest150(m, v || "");
  if (m !== "Binance" && /^01\d{9}$/.test(s)) return s.slice(0, 3) + "•••" + s.slice(-3); // 017•••678
  if (s.includes("@")) { const [a, d] = s.split("@"); return (a.slice(0, 1) || "•") + "•••@" + d; } // i151 a•••@gmail.com
  return "•••" + s.slice(-3);
};
export const group150 = (m: string, v: string) => {
  const s = normDest150(m, v || "");
  return m === "Binance" ? s : s.replace(/^(\d{5})(\d{6})$/, "$1-$2");
};

// Amount parse: round to cents, never floor (4.35 stays 4.35).
export function parseAmt150(v: string): number {
  const s = normDigits150((v || "").trim()).replace(/,/g, "");
  return /^(\d+(\.\d{0,2})?|\.\d{1,2})$/.test(s) ? Math.round(parseFloat(s) * 100) / 100 : 0; // i151 .5 and 10. accepted
}

function cleanWallet150(src: unknown): Wallet150 {
  const out = emptyWallet150();
  if (!src || typeof src !== "object") return out;
  const w = src as Record<string, unknown>;
  const nums = (w.nums && typeof w.nums === "object") ? w.nums as Record<string, unknown> : {};
  const holders = (w.holders && typeof w.holders === "object") ? w.holders as Record<string, unknown> : {};
  const upd = (w.updatedAt && typeof w.updatedAt === "object") ? w.updatedAt as Record<string, unknown> : {};
  const rem = (w.removedAt && typeof w.removedAt === "object") ? w.removedAt as Record<string, unknown> : {};
  out.removedAt = {};
  for (const m of PAY150) {
    if (typeof nums[m] === "string" && nums[m]) out.nums[m] = normDest150(m, nums[m] as string);
    if (typeof holders[m] === "string" && m !== "Binance") out.holders[m] = (holders[m] as string).trim();
    if (typeof upd[m] === "string") out.updatedAt[m] = upd[m] as string;
    if (typeof rem[m] === "string") out.removedAt[m] = rem[m] as string;
    // A tombstone at/after the last save wins inside one copy too.
    if (out.removedAt[m] && out.removedAt[m] >= (out.updatedAt[m] || "")) {
      delete out.nums[m]; delete out.holders[m]; delete out.updatedAt[m];
    } else if (out.nums[m]) delete out.removedAt[m];
  }
  if ((PAY150 as readonly string[]).includes(w.def as string)) out.def = w.def as string;
  out.defAt = typeof w.defAt === "string" ? w.defAt : "";
  if (!ready150(out.def, out)) out.def = PAY150.find((m) => ready150(m, out)) || "";
  return out;
}
export const sanitizeWallet177 = cleanWallet150;

// i177 merge local + account copies: per method the latest event
// (save vs removal tombstone) wins; default follows the newest defAt.
export function mergeWallet177(a: Wallet150, b: Wallet150): Wallet150 {
  const x = cleanWallet150(a), y = cleanWallet150(b);
  const out = emptyWallet150(); out.removedAt = {};
  for (const m of PAY150) {
    const ev = (w: Wallet150) => w.nums[m]
      ? { at: w.updatedAt[m] || "", num: w.nums[m], holder: w.holders[m] || "" }
      : w.removedAt?.[m] ? { at: w.removedAt[m], num: "", holder: "" } : null;
    const ex = ev(x), ey = ev(y);
    const win = !ex ? ey : !ey ? ex : ey.at > ex.at ? ey : ex;
    if (!win) continue;
    if (win.num) { out.nums[m] = win.num; if (win.holder) out.holders[m] = win.holder; if (win.at) out.updatedAt[m] = win.at; }
    else out.removedAt[m] = win.at;
  }
  const defSide = (y.defAt || "") > (x.defAt || "") ? y : x;
  out.def = defSide.def; out.defAt = defSide.defAt || "";
  if (!ready150(out.def, out)) out.def = PAY150.find((m) => ready150(m, out)) || "";
  return out;
}

// Load scoped wallet. Legacy unscoped wallet/profile payout numbers are
// imported ONLY for demo and ONLY when the scoped key is absent — so
// remove-all can never resurrect them, and a signed-in different user
// never sees or copies a previous user's numbers.
export function loadWallet150(uid?: string | null): Wallet150 {
  try {
    const scoped = localStorage.getItem(walletKey150(uid));
    if (scoped !== null) return cleanWallet150(JSON.parse(scoped));
    if (uid) return emptyWallet150(); // signed-in: no legacy claim, ever
    const legacy = localStorage.getItem("bhuiyan-wallet131");
    if (legacy !== null) {
      const w = cleanWallet150(JSON.parse(legacy));
      persistWallet150(uid, w); // demo migration, once
      return w;
    }
    const p = JSON.parse(localStorage.getItem("bhuiyan-profile") || "null");
    const out = emptyWallet150();
    if (p && typeof p === "object") {
      if (p.payoutNumbers100) for (const m of PAY150)
        if (typeof p.payoutNumbers100[m] === "string" && p.payoutNumbers100[m]) out.nums[m] = normDest150(m, p.payoutNumbers100[m]);
      if ((PAY150 as readonly string[]).includes(p.payoutMethod)) {
        out.def = p.payoutMethod;
        if (typeof p.payoutNumber === "string" && p.payoutNumber && !out.nums[p.payoutMethod])
          out.nums[p.payoutMethod] = normDest150(p.payoutMethod, p.payoutNumber);
      }
    }
    const cleaned = cleanWallet150(out);
    if (Object.keys(cleaned.nums).length) persistWallet150(uid, cleaned);
    return cleaned;
  } catch { return emptyWallet150(); }
}
export function persistWallet150(uid: string | null | undefined, w: Wallet150): boolean {
  try { localStorage.setItem(walletKey150(uid), JSON.stringify({ v: 3, ...w })); return true; }
  catch { return false; }
}

// Followers: 10000 / 10,000 / 10K / 1.5M / Bangla+Devanagari digits.
export function parseFollowers150(raw: string): number | null {
  const s = normDigits150((raw || "").trim()).replace(/[,\s]/g, "");
  if (!s) return null;
  const m = /^(\d+(?:\.\d+)?)([kKmMbB])?$/.exec(s);
  if (!m) return NaN;
  const mult = !m[2] ? 1 : "kK".includes(m[2]) ? 1e3 : "mM".includes(m[2]) ? 1e6 : 1e9;
  return Math.round(parseFloat(m[1]) * mult);
}
