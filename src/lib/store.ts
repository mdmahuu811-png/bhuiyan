// Firestore wiring with graceful demo fallback (iteration 3).
// Reads: creators/campaigns collections when present; else labelled demo data.
// Writes throw on failure so UI can show honest demo/error states.
import { creators as demoCreators, campaigns as demoCampaigns, safeInternalHref311, type Creator, type Campaign } from "@/lib/data";
import { normalizeRights, type RightsMap, type ProofState } from "@/lib/proof";
import { mergeShortlist, normaliseDigest, type DigestPrefs, type HoldRequest } from "@/lib/growth";
import { normaliseNotifPrefs, type NotifPrefs } from "@/lib/ops";
import { normalisePortfolio, type PortfolioItem } from "@/lib/showcase";
import { normaliseAssetPack } from "@/lib/control";
import { normaliseRevisions, normaliseExtensions, normaliseRevisionsIncluded, type RevisionRequest, type ExtensionRequest } from "@/lib/delivery";

const timeout = <T,>(p: Promise<T>, ms = 6000) =>
  Promise.race([p, new Promise<never>((_, rej) => setTimeout(() => rej(new Error("firestore-timeout")), ms))]);
// i314 deadlines are Asia/Dhaka end-of-day (UI promise), not UTC today
export const todayDhaka314 = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());


// ---- i311 shared helpers ----
export const isoOf311 = (v: unknown): string => {
  const t = v as { toDate?: () => Date } | string | undefined;
  if (typeof t === "string") return t;
  try { return t?.toDate ? t.toDate().toISOString() : ""; } catch { return ""; }
};
// Firestore rejects undefined anywhere nested (channels.followersUpdatedAt
// broke profile save). Strip recursively; FieldValue sentinels are leaves.
export function stripUndefined311<T>(v: T): T {
  if (Array.isArray(v)) return v.map((x) => stripUndefined311(x)) as T;
  if (v && typeof v === "object") {
    const proto = Object.getPrototypeOf(v);
    if (proto !== Object.prototype && proto !== null) return v; // serverTimestamp etc.
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v as Record<string, unknown>))
      if (x !== undefined) out[k] = stripUndefined311(x);
    return out as T;
  }
  return v;
}
const hash311 = (text: string) => {
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < text.length; i++) {
    h1 = Math.imul(h1 ^ text.charCodeAt(i), 0x01000193) >>> 0;
    h2 = Math.imul(h2 + text.charCodeAt(i), 31) >>> 0;
  }
  return h1.toString(36) + h2.toString(36);
};
// i311 canonical brief version bv2-: terms a promoter applies under.
// funded/status deliberately excluded (funding flip is not a terms change).
export type BriefParts311 = { title: string; brand: string; category: string; desc: string;
  budgetCents: number; slots: number; rateCents: number; platform: string;
  deadlineDate: string; assetPack?: unknown; rights?: unknown };
export function briefVersion311(b: BriefParts311): string {
  const pack = normaliseAssetPack(b.assetPack as never);
  const rights = b.rights ? normalizeRights(b.rights) : null;
  const text = [b.title.trim(), b.brand.trim(), b.category.trim(), b.desc.trim(),
    Math.round(b.budgetCents) || 0, Math.floor(b.slots) || 0, Math.round(b.rateCents) || 0,
    b.platform.trim(), String(b.deadlineDate || "").slice(0, 10),
    pack ? JSON.stringify(pack) : "", rights ? JSON.stringify(rights) : ""].join("|");
  return "bv2-" + hash311(text);
}
export function briefVersionOfDoc311(d: Record<string, unknown>): string {
  const budgetCents = Number.isInteger(d.budgetCents) ? Number(d.budgetCents)
    : Math.round((Number.isFinite(Number(d.budget)) ? Number(d.budget) : 0) * 100);
  const rateCents = Number.isInteger(d.rateCents) ? Number(d.rateCents)
    : Number.isInteger(d.ratePerMillionCents) ? Number(d.ratePerMillionCents)
    : Math.round((Number.isFinite(Number(d.ratePerMillion)) ? Number(d.ratePerMillion) : 0) * 100);
  return briefVersion311({ title: String(d.title || ""), brand: String(d.brand || ""),
    category: String(d.category || ""), desc: String(d.desc || d.brief || ""),
    budgetCents, slots: Number.isFinite(Number(d.creatorsNeeded)) ? Number(d.creatorsNeeded) : 0,
    rateCents, platform: String(d.platform || ""), deadlineDate: String(d.deadlineDate || ""),
    assetPack: d.assetPack, rights: d.rights });
}
// i311 ONE money classifier (Earnings semantics) for earnings/wallet/admin:
// approved = pending (not withdrawable), pending payment/completed/paid =
// available gross, in-flight = checking, dispute/excluded/unknown separate.
export type OrderMoney311 = "checking" | "pending" | "available" | "disputed" | "excluded" | "unknown";
export function orderMoneyState311(status: string): OrderMoney311 {
  const v = String(status || "").trim().toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ");
  if (["cancelled", "canceled", "rejected", "declined", "expired", "withdrawn"].includes(v)) return "excluded";
  if (v.includes("disput")) return "disputed";
  if (["approved", "proof approved"].includes(v)) return "pending";
  if (["completed", "complete", "pending payment", "payment pending", "paid", "payment sent", "payout sent"].includes(v)) return "available";
  if (["", "open", "active", "in progress", "proof submitted", "submitted", "under review", "review", "revision", "revision requested", "counting", "selected", "working"].some((x) => v === x || v.includes("proof") || v.includes("revision"))) return "checking";
  return "unknown";
}
// i311 pure FIFO allocation of a payout over allocatable orders.
export function allocatePayout311(orders: { id: string; status: string; amountCents: number; paidCents311?: number; createdAt?: string }[],
  payoutCents: number): { alloc: { id: string; addCents: number; newPaidCents: number; fullyPaid: boolean }[]; totalRemaining: number } {
  const eligible = orders
    .filter((o) => ["pending payment", "payment pending", "completed", "complete"].includes(
      String(o.status || "").trim().toLowerCase().replace(/[_-]+/g, " ")))
    .map((o) => ({ ...o, remaining: Math.max(0, (o.amountCents || 0) - (o.paidCents311 || 0)) }))
    .filter((o) => o.remaining > 0)
    .sort((a, b) => String(a.createdAt || "").localeCompare(String(b.createdAt || "")) || a.id.localeCompare(b.id));
  const totalRemaining = eligible.reduce((sum, o) => sum + o.remaining, 0);
  const alloc: { id: string; addCents: number; newPaidCents: number; fullyPaid: boolean }[] = [];
  let left = payoutCents;
  for (const o of eligible) {
    if (left <= 0) break;
    const add = Math.min(o.remaining, left);
    alloc.push({ id: o.id, addCents: add, newPaidCents: (o.paidCents311 || 0) + add, fullyPaid: add >= o.remaining });
    left -= add;
  }
  return { alloc, totalRemaining };
}
export type Trunc311<T> = T[] & { truncated311?: boolean };
const trunc311 = <T,>(items: T[], fetched: number, limitN: number): Trunc311<T> =>
  Object.assign(items.slice(0, limitN), { truncated311: fetched > limitN });
const byCreatedAsc311 = <T extends { createdAt?: string; id?: string }>(a: T, b: T) =>
  String(a.createdAt || "9999").localeCompare(String(b.createdAt || "9999")) || String(a.id || "").localeCompare(String(b.id || ""));

function mapCreator(id: string, d: Record<string, unknown>): Creator {
  const s = (k: string, fb: string) => (typeof d[k] === "string" && d[k] ? (d[k] as string) : fb);
  const n = (k: string, fb: number) => (typeof d[k] === "number" ? (d[k] as number) : fb);
  return {
    id, username: s("username", id).replace(/^\/+/, "").replace(/^profile\//, "").split("/").filter(Boolean).pop() || id, name: s("name", "Creator"), category: s("category", "Comedy & Entertainment"), // i314 username never carries profile/ prefix into card hrefs
    location: s("location", "Dhaka"), followers: s("followers", "—"), reach: s("reach", "—"),
    fromPrice: n("fromPrice", 1000), rating: n("rating", 0), jobs: n("jobs", 0),
    platforms: Array.isArray(d.platforms) ? (d.platforms as string[]) : ["Facebook"],
    verified: d.verified === true, hue: n("hue", 261), tagline: s("tagline", s("bio", "Logo promotion creator.")),
    avgViews: n("avgViews", 0) || undefined, bio: s("bio", ""),
    packages: Array.isArray(d.packages) ? (d.packages as Creator["packages"]) : undefined,
    portfolio: normalisePortfolio(d.portfolio),
  };
}
function mapCampaign(id: string, d: Record<string, unknown>): Campaign {
  const s = (k: string, fb: string) => (typeof d[k] === "string" && d[k] ? (d[k] as string) : fb);
  const n = (k: string, fb: number) => (typeof d[k] === "number" && Number.isFinite(d[k] as number) ? Math.max(0, d[k] as number) : fb); // i309 NaN/Infinity/negative never poison KPIs/caps
  const budgetCents311 = Number.isInteger(d.budgetCents) ? Math.max(0, Number(d.budgetCents)) : Math.round(n("budget", 0) * 100); // i311 integer cents canonical
  const rateCents311 = Number.isInteger(d.rateCents) ? Math.max(0, Number(d.rateCents))
    : Number.isInteger(d.ratePerMillionCents) ? Math.max(0, Number(d.ratePerMillionCents))
    : typeof d.ratePerMillion === "number" && Number.isFinite(d.ratePerMillion) ? Math.round(d.ratePerMillion * 100) : 0;
  return {
    id, title: s("title", "Campaign"), brand: s("brand", "Brand"), category: s("category", "Comedy & Entertainment"),
    budget: budgetCents311 / 100, budgetCents: budgetCents311, rateCents: rateCents311,
    creatorsNeeded: Math.max(1, Math.floor(n("creatorsNeeded", 1))), applied: n("applied", 0),
    selected: Number.isInteger(d.selectedCount239) ? Math.max(0, Number(d.selectedCount239)) : n("selected", 0), // i308 selected slots were dropped in mapping
    ratePerMillion: rateCents311 > 0 ? rateCents311 / 100 : undefined, // i311 cents/100, no float drift
    deadline: s("deadline", "Open"), desc: s("desc", s("brief", "")), funded: d.funded === true,
    platform: s("platform", "Facebook"), status: s("status","live"), deadlineDate: s("deadlineDate",""), rights: d.rights ? normalizeRights(d.rights) : undefined, assetPack: normaliseAssetPack(d.assetPack),
    createdAt: isoOf311(d.createdAt) || undefined, briefVersion: briefVersionOfDoc311(d), // i311 canonical bv2, never stale stored string
  };
}

export async function fetchCreators(): Promise<{ items: Creator[]; live: boolean }> {
  try {
    const { db } = await import("@/lib/firebase");
    const { collection, getDocs, query, where, limit } = await import("firebase/firestore");
    const snap = await timeout(getDocs(query(collection(db, "creators"), where("publicVisible", "==", true), limit(100))));
    const items = snap.docs.map((x) => mapCreator(x.id, x.data()));
    return { items, live: true }; // i348 empty stays empty, no demo fallback
  } catch { return { items: [], live: false }; } // i348 error stays error/empty
}
export async function fetchCreator(username: string): Promise<{ item: Creator | null; live: boolean; error291?: boolean }> { // i291 failure distinct from unknown promoter
  const demo = demoCreators.find((c) => c.username === username || c.id === username) || null;
  try {
    const { db } = await import("@/lib/firebase");
    const { collection, getDocs, query, where, limit } = await import("firebase/firestore");
    const snap = await timeout(getDocs(query(collection(db, "creators"), where("username", "==", username), where("publicVisible", "==", true), limit(1)))); // i268 rules are not filters: unconstrained list is denied, public profile query must constrain publicVisible
    if (!snap.empty) return { item: mapCreator(snap.docs[0].id, snap.docs[0].data()), live: true };
    // i314 card may link by doc id when stored username was profile/<id>:
    // resolve the public doc directly instead of Page not found.
    const { doc, getDoc } = await import("firebase/firestore");
    const byId314 = await timeout(getDoc(doc(db, "creators", username)));
    if (byId314.exists() && byId314.data().publicVisible === true) return { item: mapCreator(byId314.id, byId314.data()), live: true };
  } catch { return { item: demo, live: false, error291: !demo }; } // i291 query failure/timeout is unavailable, never proof of not-found
  return { item: demo, live: false };
}
export async function fetchCampaigns(): Promise<{ items: Campaign[]; live: boolean; error270?: boolean }> { // i270 failure vs empty-live distinct, never claim none exist on error
  try {
    const { db } = await import("@/lib/firebase");
    const { collection, getDocs, query, where, limit } = await import("firebase/firestore");
    // i315 rules are not filters: public read covers only these statuses,
    // so the query itself must constrain status or one draft/hidden/
    // cancelled doc denies the whole list. Legacy docs with NO status
    // field cannot match an `in` query and drop out of the public list
    // (admin create always writes status; admin list stays unconstrained).
    const snap = await timeout(getDocs(query(collection(db, "campaigns"),
      where("status", "in", ["live", "paused", "completed", "closed", "expired"]), limit(100))));
    const items = snap.docs.map((x) => mapCampaign(x.id, x.data())).filter((c) => !["draft","paused","hidden","cancelled","canceled","closed","completed","expired"].includes(String(c.status||"live").toLowerCase())) // i309 closed/completed never public/applicable; // i251 draft containment, never public list
    if (items.length) return { items, live: true }; // i232 demo never mixed into live totals
    return { items: demoCampaigns, live: false }; // live list empty: samples labelled, funded view says no funded live (known empty)
  } catch { return { items: demoCampaigns, live: false, error270: true }; } // i270 unknown, not empty
}
export async function fetchCampaign(id: string): Promise<{ item: Campaign | null; live: boolean }> {
  const demo = demoCampaigns.find((c) => c.id === id) || null;
  if (demo) return { item: demo, live: false };
  try {
    const { db } = await import("@/lib/firebase");
    const { doc, getDoc } = await import("firebase/firestore");
    const snap = await timeout(getDoc(doc(db, "campaigns", id)));
    if (snap.exists()) { const item252 = mapCampaign(snap.id, snap.data()); if (["draft","hidden","paused","cancelled","canceled"].includes(String(item252.status||"live").toLowerCase())) return { item: null, live: false }; return { item: item252, live: true }; } // i314 closed/completed/expired detail shows closed state, never Campaign not found for a listed card; i252 draft containment stays
  } catch { /* i315 draft/hidden/cancelled get is permission-denied for non-admins under new rules: same graceful not-found, never a crash; i320 finished campaigns stay readable per rules so detail shows closed state */ }
  return { item: null, live: false };
}

async function addDocTo(col: string, data: Record<string, unknown>): Promise<string> {
  const { db } = await import("@/lib/firebase");
  const { collection, addDoc, serverTimestamp } = await import("firebase/firestore");
  const ref = await timeout(addDoc(collection(db, col), { ...data, createdAt: serverTimestamp() }), 8000);
  return ref.id;
}
// i232 promoter-only: campaigns are posted by Iftopia admin, never clients.
export const createCampaignDoc = (_uid: string, _f: Record<string, unknown>): Promise<string> =>
  Promise.reject(new Error("promoter-only: campaigns are posted by Iftopia"));
// i226 duplicate prevention: deterministic doc id + transaction, so two
// tabs/devices cannot create two live applications for one campaign.
export async function submitApplicationDoc(uid: string, f: Record<string, unknown>): Promise<string> {
  const campaignId = String(f.campaignId || "");
  if (!campaignId || campaignId.startsWith("demo-") || campaignId.startsWith("sample-")) throw new Error("sample-or-missing-campaign"); // i314 sample-* never applicable
  const { db } = await import("@/lib/firebase");
  const { doc, runTransaction, serverTimestamp } = await import("firebase/firestore");
  const id = `app-${uid}-${campaignId}`.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 140);
  const ref = doc(db, "applications", id);
  await timeout(runTransaction(db, async (tx) => {
    const campSnap309 = await tx.get(doc(db, "campaigns", campaignId)); // i309 apply only to a live, in-deadline campaign
    if (!campSnap309.exists()) throw new Error("campaign-not-found");
    const camp309 = campSnap309.data();
    if (String(camp309.status || "live").toLowerCase() !== "live") throw new Error("campaign-not-open");
    const dl309 = typeof camp309.deadlineDate === "string" ? camp309.deadlineDate : "";
    if (dl309 && dl309 < todayDhaka314()) throw new Error("campaign-deadline-passed");
    const me315 = await tx.get(doc(db, "users", uid)); // i315 suspended promoters cannot apply (rules enforce too; this gives a friendly error under both rule sets)
    if (me315.exists() && me315.data().suspended === true) throw new Error("account-suspended315");
    const kill324 = await tx.get(doc(db, "siteConfig", "killSwitch324")); // i324 (2.3) fresh kill-switch read
    if (kill324.exists() && normaliseKillSwitch324(kill324.data()).applies)
      throw new Error("kill-switch-applies324"); // owner paused new applications
    const snap = await tx.get(ref);
    if (snap.exists() && !/withdraw|reject|declin/i.test(String(snap.data().status || "")))
      throw new Error("duplicate-application");
    // i236 allowlist producer: legacy brandUid/caller extras never stored
    tx.set(ref, { campaignId, campaignTitle: String(f.campaignTitle || "Campaign").slice(0,160),
      pitch: String(f.pitch || "").slice(0,2000), price: 0, // i248 rate is Iftopia-set per million counted views; promoter never declares a price
      platformLink: String(f.platformLink || "").slice(0,300), // i273 required form link actually stored, capped
      expectedViews: typeof f.expectedViews === "number" ? f.expectedViews : 0,
      deliveryDate: String(f.deliveryDate || "").slice(0,40), briefVersion: briefVersionOfDoc311(camp309), // i311 computed from campaign snapshot in tx, client string ignored
      creatorUid: uid, status: "applied",
      createdAt: snap.exists() ? snap.data().createdAt : serverTimestamp(), updatedAt: serverTimestamp() });
  }), 8000);
  return id;
}
export const createOrderDoc = (_uid: string, _f: Record<string, unknown>): Promise<string> =>
  Promise.reject(new Error("promoter-only: orders are created by Iftopia ops")); // i232
export const saveSearchDoc = (uid: string, f: Record<string, unknown>) =>
  addDocTo("savedSearches", { ...f, ownerUid: uid });

export async function sendMessageDoc(uid: string, threadKey: string, threadName: string, text: string) {
  const clean239 = text.trim().slice(0, 4000);
  if (!clean239) throw new Error("empty-message");
  const { db } = await import("@/lib/firebase");
  const { doc, collection, runTransaction, serverTimestamp } = await import("firebase/firestore");
  const threadId = `${uid}_${threadKey}`.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 140);
  const ref239 = doc(db, "threads", threadId);
  const msgRef239 = doc(collection(db, "threads", threadId, "messages"));
  await timeout(runTransaction(db, async (tx) => { // i239 participants immutable, message+metadata atomic
    const snap = await tx.get(ref239);
    if (!snap.exists()) tx.set(ref239, { ownerUid: uid, participants: [uid], name: threadName.slice(0,160), lastMessage: clean239, updatedAt: serverTimestamp() });
    else {
      const parts = snap.data().participants;
      if (!Array.isArray(parts) || !parts.includes(uid)) throw new Error("thread-not-participant");
      tx.update(ref239, { name: threadName.slice(0,160), lastMessage: clean239, updatedAt: serverTimestamp() });
    }
    tx.set(msgRef239, { senderUid: uid, text: clean239, createdAt: serverTimestamp() });
  }), 8000);
  return threadId;
}
export async function fetchMyThreads(uid: string): Promise<{ id: string; name: string; last: string }[]> {
  try {
    const { db } = await import("@/lib/firebase");
    const { collection, getDocs, query, where, limit } = await import("firebase/firestore");
    const snap = await timeout(getDocs(query(collection(db, "threads"), where("participants", "array-contains", uid), limit(50))));
    return snap.docs.map((x) => ({ id: x.id, name: String(x.data().name || "Thread"), last: String(x.data().lastMessage || "") }));
  } catch { return []; }
}
export async function fetchThreadMessages(threadId: string, uid = ""): Promise<{ me: boolean; text: string }[]> {
  try {
    const { db } = await import("@/lib/firebase");
    const { collection, getDocs, query, orderBy, limit } = await import("firebase/firestore");
    const snap = await timeout(getDocs(query(collection(db, "threads", threadId, "messages"), orderBy("createdAt", "asc"), limit(100))));
    return snap.docs.map((x) => ({ me: uid !== "" && x.data().senderUid === uid, text: String(x.data().text || "") })).filter((m) => m.text);
  } catch { return []; }
}
// ---- i315 username registry + trust-field compatibility ----
// New rules: usernames/{username} = {uid, createdAt} must exist (getAfter)
// whenever a profile username is non-empty; creators trust fields are
// owner-blocked; users.suspended blocks applying / re-publishing and the
// owner cannot clear it. Until those rules deploy, the usernames
// collection is denied by the old catch-all, so every registry claim is
// best-effort: on permission-denied the same write retries WITHOUT the
// registry part (profile save never breaks in the deploy gap; the next
// save after deploy claims). A registry doc owned by someone else is
// NOT best-effort — that blocks with username-taken315.
export const normUsername315 = (v: unknown): string =>
  typeof v === "string" ? v.toLowerCase().replace(/[^a-z0-9_]/g, "") : "";
const validUsername315 = (u: string) => /^[a-z0-9_]{3,30}$/.test(u);
// Top-level creators fields only the platform may set. channels.*.followers
// is the promoter's self-reported per-channel count and is NOT stripped.
const TRUST_FIELDS315 = ["rating", "jobs", "followers", "reach", "avgViews",
  "reviewCount", "reviewsCount", "subscribers"] as const;
function stripTrust315<T extends Record<string, unknown>>(o: T): T {
  const out = { ...o };
  for (const k of TRUST_FIELDS315) delete out[k];
  return out;
}
const isPermissionDenied315 = (e: unknown) =>
  String((e as { code?: string })?.code || "").includes("permission-denied");
// Registry owner uid, null = no registry doc, undefined = could not read
// (old rules deny the collection; caller falls back to creators query).
export async function usernameRegistryOwner315(username: string): Promise<string | null | undefined> {
  const un315 = normUsername315(username);
  if (!validUsername315(un315)) return undefined;
  try {
    const { db } = await import("@/lib/firebase");
    const { doc, getDoc } = await import("firebase/firestore");
    const snap = await timeout(getDoc(doc(db, "usernames", un315)), 4000); // i315 public get
    return snap.exists() ? String(snap.data().uid || "") : null;
  } catch { return undefined; }
}
export async function usernameTaken(username: string): Promise<boolean | null> {
  const un315 = normUsername315(username);
  const owner315 = await usernameRegistryOwner315(un315); // i315 registry first
  if (owner315) return true;
  try { // legacy holder without a registry doc yet
    const { db } = await import("@/lib/firebase");
    const { collection, getDocs, query, where, limit } = await import("firebase/firestore");
    const snap = await timeout(getDocs(query(collection(db, "creators"), where("username", "==", un315), limit(1))), 4000);
    return !snap.empty;
  } catch { return owner315 === null ? false : null; } // registry read OK + absent = free; both unreadable = unknown
}

// Iteration 98: username availability must not claim "free" from the
// reserved list alone — check Firestore, ignoring the owner's own doc.
export async function usernameTakenByOther98(username: string, uid?: string): Promise<boolean | null> {
  const un315 = normUsername315(username);
  const owner315 = await usernameRegistryOwner315(un315); // i315 registry first
  if (owner315) return owner315 !== uid;
  try { // legacy holder without a registry doc yet
    const { db } = await import("@/lib/firebase");
    const { collection, getDocs, query, where, limit } = await import("firebase/firestore");
    const snap = await timeout(getDocs(query(collection(db, "creators"), where("username", "==", un315), limit(5))), 4000);
    return snap.docs.some((x) => x.id !== uid);
  } catch { return owner315 === null ? false : null; }
}

type Fs315 = typeof import("firebase/firestore");
export type OwnerWriteCtx315 = { prevUsername: string; effectiveUsername: string; suspended: boolean;
  userData324: Record<string, unknown> }; // i324 fresh users doc inside the tx (wallet stamp)
// i315 one owner write path for creators/users: claims/releases the
// username registry in the SAME transaction as the profile write, so
// getAfter in the new rules sees it. opts.username undefined = keep the
// existing username (legacy claim); "" = clear + release. strictTaken
// (profile save) throws username-taken315; other writes skip a foreign
// claim and let the rules decide. Registry permission-denied (old rules
// before deploy) retries the write without the registry part.
async function ownerWrite315(uid: string,
  opts: { username?: string; strictTaken?: boolean },
  write: (tx: import("firebase/firestore").Transaction, fs: Fs315,
    db: import("firebase/firestore").Firestore, ctx: OwnerWriteCtx315) => void) {
  const { db } = await import("@/lib/firebase");
  const fs = await import("firebase/firestore");
  const attempt315 = (withRegistry: boolean) => timeout(fs.runTransaction(db, async (tx) => {
    const cSnap = await tx.get(fs.doc(db, "creators", uid));
    const uSnap = await tx.get(fs.doc(db, "users", uid));
    const cData = cSnap.exists() ? cSnap.data() : {};
    const uData = uSnap.exists() ? uSnap.data() : {};
    const prevUsername = normUsername315(cData.username)
      || normUsername315(uData.username)
      || normUsername315((uData.profile as Record<string, unknown> | undefined)?.username);
    const effectiveUsername = opts.username !== undefined
      ? normUsername315(opts.username) : prevUsername;
    // All transaction reads first (Firestore forbids read-after-write).
    const reg315 = withRegistry && validUsername315(effectiveUsername)
      ? await tx.get(fs.doc(db, "usernames", effectiveUsername)) : null;
    const old315 = withRegistry && prevUsername && prevUsername !== effectiveUsername
      && validUsername315(prevUsername)
      ? await tx.get(fs.doc(db, "usernames", prevUsername)) : null;
    if (reg315?.exists() && String(reg315.data().uid || "") !== uid
      && opts.strictTaken) throw new Error("username-taken315");
    if (reg315 && !reg315.exists())
      tx.set(fs.doc(db, "usernames", effectiveUsername),
        { uid, createdAt: fs.serverTimestamp() }); // already mine: createdAt untouched
    if (old315?.exists() && String(old315.data().uid || "") === uid)
      tx.delete(fs.doc(db, "usernames", prevUsername)); // i315 release on rename/clear
    write(tx, fs, db, { prevUsername, effectiveUsername,
      suspended: uData.suspended === true, userData324: uData }); // i324
  }), 8000);
  try { await attempt315(true); }
  catch (e) {
    if ((e as Error)?.message === "username-taken315") throw e; // i315 taken always blocks
    if (!isPermissionDenied315(e)) throw e;
    // Old rules deny usernames/* (pre-deploy gap): re-check taken via the
    // creators fallback, then save without the registry claim.
    if (opts.strictTaken && opts.username) {
      const taken315 = await usernameTakenByOther98(opts.username, uid).catch(() => null);
      if (taken315) throw new Error("username-taken315");
    }
    await attempt315(false);
  }
}

// ---- Iteration 4: profile/packages persistence, pipeline, orders, admin ----
export type ProfileForm = { name: string; username?: string; category: string; district?: string; bio: string; facebook: string; tiktok: string; youtube: string; instagram?: string; portfolio?: PortfolioItem[]; tagline?: string; dob?: string; gender?: string; x?: string; payoutMethod?: string; payoutNumber?: string; [k: string]: unknown };
export type PkgForm = { name: string; price: number; days: number; desc: string; rights?: RightsMap; revisions?: number };

export async function saveCreatorProfile(uid: string, f: ProfileForm, visible: boolean | null, pct: number) {
  const { serverTimestamp } = await import("firebase/firestore");
  // i150 no-wipe: keys the caller did not pass are OMITTED, never written
  // as "" — username/district/instagram/tagline/portfolio survive a save.
  const platforms = [["Facebook", f.facebook], ["TikTok", f.tiktok], ["YouTube", f.youtube], ["Instagram", f.instagram || ""]]
    .filter(([, v]) => v.trim()).map(([k]) => k);
  const socials: Record<string, string> = { facebook: f.facebook, tiktok: f.tiktok, youtube: f.youtube };
  if (f.instagram !== undefined) socials.instagram = f.instagram;
  if (f.x !== undefined) socials.x = f.x;
  const creatorDoc: Record<string, unknown> = {
    name: f.name, category: f.category, bio: f.bio,
    platforms, // i152 no fake Facebook claim when no channel added
    socials, profileComplete: pct, ownerUid: uid, updatedAt: serverTimestamp(), // i150 publicVisible omitted when unknown (fetch failure)
    avatarUrl: typeof (f as Record<string, unknown>).avatarUrl === "string" ? (f as Record<string, unknown>).avatarUrl : "", // i149 removal persists
    categories: Array.isArray((f as Record<string, unknown>).categories) ? (f as Record<string, unknown>).categories : [],
    contentLanguages: Array.isArray((f as Record<string, unknown>).contentLanguages) ? (f as Record<string, unknown>).contentLanguages : [],
    primaryPlatform: typeof (f as Record<string, unknown>).primaryPlatform === "string" ? (f as Record<string, unknown>).primaryPlatform : "",
    channels: (f as Record<string, unknown>).channels && typeof (f as Record<string, unknown>).channels === "object" ? (f as Record<string, unknown>).channels : {},
  };
  if (f.username !== undefined) { const un268 = f.username.toLowerCase().replace(/[^a-z0-9_]/g, "");
    if (un268 && !/^[a-z0-9_]{3,30}$/.test(un268)) throw new Error("invalid-username268");
    const { isReservedUsername } = await import("@/lib/ops18");
    if (un268 && isReservedUsername(un268)) throw new Error("reserved-username268"); // i268 producer never claims reserved handle
    creatorDoc.username = un268; }
  if (f.district !== undefined) creatorDoc.location = f.district;
  if (f.tagline !== undefined) creatorDoc.tagline = f.tagline;
  if (f.portfolio !== undefined) creatorDoc.portfolio = normalisePortfolio(f.portfolio);
  if (visible !== null) creatorDoc.publicVisible = visible;
  // i315 trust fields never written by the owner (rules block them too);
  // the nested users.profile copy is stripped the same way.
  const cleanCreator315 = stripTrust315(creatorDoc);
  const profileCopy315 = stripTrust315({ ...(f as Record<string, unknown>) });
  if (f.username !== undefined) profileCopy315.username = normUsername315(f.username);
  const userDoc: Record<string, unknown> = { profile: profileCopy315, profileComplete: pct };
  if (f.username !== undefined) userDoc.username = normUsername315(f.username); // i315 users copy never goes stale on rename
  if (visible !== null) userDoc.publicVisible = visible;
  // i315 atomic creators+users+username-registry in one transaction.
  // Username not passed (current profile UI has no username field):
  // the existing handle is claimed for legacy accounts. Passed empty:
  // cleared + registry released. Taken by another uid: username-taken315.
  await ownerWrite315(uid, { username: f.username, strictTaken: true },
    (tx, fs, db, ctx) => {
      if (f.username === undefined && ctx.effectiveUsername)
        cleanCreator315.username = ctx.effectiveUsername; // align stored handle with registry id
      if (ctx.suspended) { // i315 suspended can never re-publish via a stale tab; save still succeeds, stays hidden
        cleanCreator315.publicVisible = false;
        userDoc.publicVisible = false;
      }
      tx.set(fs.doc(db, "creators", uid), stripUndefined311(cleanCreator315), { merge: true }); // i311 undefined never reaches Firestore
      tx.set(fs.doc(db, "users", uid), stripUndefined311(userDoc), { merge: true });
    });
}
export async function fetchMyCreator(uid: string): Promise<Record<string, unknown> | null> {
  try {
    const { db } = await import("@/lib/firebase");
    const { doc, getDoc } = await import("firebase/firestore");
    const snap = await timeout(getDoc(doc(db, "creators", uid)));
    if (snap.exists()) return snap.data();
    const u = await timeout(getDoc(doc(db, "users", uid)));
    return u.exists() ? u.data() : null;
  } catch { return null; }
}
export async function requestVerification(uid: string) {
  // i315 ownerWrite315: legacy username registry claimed in the same tx,
  // so this creators write is not denied by the getAfter rule.
  await ownerWrite315(uid, {}, (tx, fs, db) => {
    tx.set(fs.doc(db, "users", uid), { verificationStatus: "pending", verificationRequestedAt: fs.serverTimestamp() }, { merge: true });
    tx.set(fs.doc(db, "creators", uid), { verificationStatus: "pending" }, { merge: true });
  });
}
export async function savePackages(uid: string, rawPkgs: PkgForm[]) {
  const pkgs = rawPkgs.map((p) => ({ ...p, revisions: normaliseRevisionsIncluded(p.revisions) }));
  const fromPrice = pkgs.length ? Math.min(...pkgs.map((p) => p.price || 0)) : 0;
  await ownerWrite315(uid, {}, (tx, fs, db) => { // i315 registry claim rides along, atomic packages
    tx.set(fs.doc(db, "creators", uid), { packages: pkgs, fromPrice, updatedAt: fs.serverTimestamp() }, { merge: true });
    tx.set(fs.doc(db, "users", uid), { packages: pkgs }, { merge: true });
  });
}

// i236 duplicate audit guard: legacy duplicate docs for one campaign
// collapse to deterministic/live record in UI (server id already unique).
export function dedupeApps236(items: AppDoc[]): AppDoc[] {
  const by = new Map<string, AppDoc>();
  for (const a of items) { const k = a.campaignId || a.id, old = by.get(k);
    const score = (x: AppDoc) => (x.id.startsWith("app-") ? 2 : 0) + (/withdraw|reject|declin/i.test(x.status) ? 0 : 1);
    if (!old || score(a) > score(old)) by.set(k, a); }
  return [...by.values()];
}
export type AppDoc = { id: string; campaignId: string; campaignTitle: string; creatorUid: string; creatorName: string; status: string; quote: number; expectedViews: string; reason?: string; pitch?: string; orderId?: string; platformLink?: string; deliveryDate?: string; shortlisted308?: boolean; briefVersion?: string; createdAt?: string };
function mapApp(id: string, d: Record<string, unknown>): AppDoc {
  const s = (k: string, fb = "") => (typeof d[k] === "string" ? (d[k] as string) : fb);
  return { id, campaignId: s("campaignId"), campaignTitle: s("campaignTitle", "Campaign"), creatorUid: s("creatorUid"), creatorName: s("creatorName", "Creator"), status: s("status", "applied"), quote: typeof d.quote === "number" ? d.quote : typeof d.price === "number" ? d.price : 0, expectedViews: String(d.expectedViews ?? ""), reason: s("reason") || s("rejectionReason"), pitch: s("pitch"), orderId: s("orderId"), platformLink: s("platformLink"), deliveryDate: s("deliveryDate"), shortlisted308: d.shortlisted308 === true, briefVersion: s("briefVersion") || undefined, createdAt: isoOf311(d.createdAt) || undefined };
}
async function queryApps(field: string, uid: string): Promise<AppDoc[]> {
  try {
    const { db } = await import("@/lib/firebase");
    const { collection, getDocs, query, where, limit } = await import("firebase/firestore");
    const snap = await timeout(getDocs(query(collection(db, "applications"), where(field, "==", uid), limit(100))));
    return dedupeApps236(snap.docs.map((x) => mapApp(x.id, x.data())));
  } catch { return []; }
}
export const fetchMyApplications = (uid: string) => queryApps("creatorUid", uid);
export async function updateApplicationStatus(id: string, status: string) {
  if (status !== "withdrawn") throw new Error("promoter-can-only-withdraw"); // i226 selection is private ops/admin
  const { db } = await import("@/lib/firebase");
  const { doc, runTransaction, serverTimestamp } = await import("firebase/firestore");
  await timeout(runTransaction(db, async (tx) => { // i311 selected withdraw would orphan slot+order
    const snap = await tx.get(doc(db, "applications", id));
    if (!snap.exists()) throw new Error("application-not-found");
    const cur311 = String(snap.data().status || "").toLowerCase();
    if (cur311 === "selected") throw new Error("application-selected-cannot-withdraw311");
    if (!["applied", "shortlisted", "pending"].includes(cur311)) // i315 exactly the rules' withdrawable set; shortlist flag never revives rejected
      throw new Error("application-not-withdrawable311");
    tx.update(doc(db, "applications", id), { status, updatedAt: serverTimestamp() });
  }), 8000);
}

// i239 admin selection: slot reservation + selected + exactly one order +
// two-way application/order link + audit in ONE transaction. Applying
// never consumes a slot; concurrent selections serialize on campaign doc.
export async function selectApplication239(adminUid: string, applicationId: string,
  opts311?: { overrideBrief311?: boolean; unfundedOverrideReason334?: string }): Promise<string> {
  const { db } = await import("@/lib/firebase");
  const { doc, runTransaction, serverTimestamp } = await import("firebase/firestore");
  const appRef = doc(db, "applications", applicationId);
  const baseOrderId314 = `ord-${applicationId}`.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 130);
  let orderId = baseOrderId314; // i314 may gain -rN suffix if a cancelled order exists
  await timeout(runTransaction(db, async (tx) => {
    const appSnap = await tx.get(appRef);
    if (!appSnap.exists()) throw new Error("application-not-found");
    const app = appSnap.data();
    if (app.status === "selected" && typeof app.orderId === "string" && app.orderId) return; // idempotent retry
    if (app.status !== "applied") throw new Error("application-not-selectable");
    const campRef = doc(db, "campaigns", String(app.campaignId || ""));
    const campSnap = await tx.get(campRef);
    if (!campSnap.exists()) throw new Error("campaign-not-found");
    const camp = campSnap.data();
    if (["closed","expired","paused","completed","cancelled","canceled","draft","hidden"].includes(String(camp.status || "live"))) // i252 draft/hidden not selectable
      throw new Error("campaign-not-open");
    if (typeof camp.deadlineDate === "string" && camp.deadlineDate && camp.deadlineDate < todayDhaka314())
      throw new Error("campaign-deadline-passed"); // i309
    // i334 (1.1) unfunded/partial selection = warn + override with an
    // audited reason (owner default: brand may pay late, never silent).
    // The public funded flag is record-synced, so flag!=true here means
    // not fully funded by recorded money; UI also prompts for legacy.
    const unfundedReason334 = String(opts311?.unfundedOverrideReason334 || "").trim();
    if (camp.funded !== true && unfundedReason334.length < 3)
      throw new Error("unfunded-override-required334");
    const appBv311 = String(app.briefVersion || "");
    if (appBv311.startsWith("bv2-") && appBv311 !== briefVersionOfDoc311(camp) && !opts311?.overrideBrief311)
      throw new Error("brief-changed-since-application"); // i311 terms changed after apply; admin confirms override
    const capacity = Number.isFinite(Number(camp.creatorsNeeded)) ? Math.floor(Number(camp.creatorsNeeded)) : 0;
    const selected = Number.isInteger(camp.selectedCount239) ? Number(camp.selectedCount239)
      : Number.isFinite(Number(camp.selected)) ? Math.floor(Number(camp.selected)) : 0; // i309 legacy selected counts too
    if (capacity <= 0 || selected >= capacity) throw new Error("campaign-full");
    // i314 a cancelled order (cancel approved / dispute closed) must not
    // block reselection forever: supersede it with a fresh order id.
    for (let r314 = 1; ; r314++) {
      const cand314 = r314 === 1 ? baseOrderId314 : `${baseOrderId314}-r${r314}`;
      const candSnap314 = await tx.get(doc(db, "orders", cand314));
      if (!candSnap314.exists()) { orderId = cand314; break; }
      const candStatus314 = String(candSnap314.data().status || "").toLowerCase();
      if (!["cancelled", "canceled", "rejected", "declined", "expired", "withdrawn"].includes(candStatus314) || r314 >= 6)
        throw new Error("order-already-exists");
    }
    const orderRef = doc(db, "orders", orderId);
    const userSnap314 = await tx.get(doc(db, "users", String(app.creatorUid || "")));
    // i319 (0.6) suspended promoter can never be selected, even if they
    // applied before suspension; rules mirror this cross-doc check.
    if (userSnap314.exists() && userSnap314.data().suspended === true)
      throw new Error("promoter-suspended-select319");
    const promoterName314 = String(userSnap314.data()?.name || app.creatorName || "Promoter");
    const promoterUsername314 = String(userSnap314.data()?.username || "");
    tx.update(campRef, { selectedCount239: selected + 1, updatedAt: serverTimestamp() });
    tx.update(appRef, { status: "selected", orderId, selectedAt: serverTimestamp(), updatedAt: serverTimestamp() });
    tx.set(orderRef, { applicationId, campaignId: String(app.campaignId), campaignTitle: String(app.campaignTitle || camp.title || "Campaign"),
      title: String(camp.title || app.campaignTitle || "Logo promotion order"), creatorUid: String(app.creatorUid),
      creatorName: promoterName314, creatorUsername: promoterUsername314, status: "selected", amountCents: 0,
      deadlineDate314: String(camp.deadlineDate || ""), deliveryDate: String(app.deliveryDate || camp.deadlineDate || ""),
      desc314: String(camp.desc || camp.brief || "").slice(0, 4000),
      ...(camp.assetPack ? { assetPack314: camp.assetPack } : {}),
      ...(camp.rights ? { rights: normalizeRights(camp.rights) } : {}), // i314 snapshot terms/logo so pause/close never strands promoter
      ratePerMillionCents239: Number.isInteger(camp.rateCents) && Number(camp.rateCents) > 0 ? Number(camp.rateCents) : Number.isInteger(camp.ratePerMillionCents) && Number(camp.ratePerMillionCents) > 0 ? Number(camp.ratePerMillionCents) : Number.isFinite(Number(camp.ratePerMillion)) ? Math.round(Number(camp.ratePerMillion) * 100) : 0, // i309 legacy decimal rate
      countedViews: 0, proofLink: "", brand311: String(camp.brand || ""), platform311: String(camp.platform || ""),
      // i338 (1.3) promoter's own expected views snapshot for the >3x
      // verdict warning; additive, absent on legacy orders.
      ...(typeof app.expectedViews === "number" && app.expectedViews > 0
        ? { expectedViews338: Math.floor(app.expectedViews) } : {}),
      briefVersion311: briefVersionOfDoc311(camp), paidCents311: 0,
      capCents309: capacity > 0 ? Math.floor((Number.isInteger(camp.budgetCents) ? Number(camp.budgetCents) : Math.round(Number(camp.budget || 0) * 100)) / capacity) : 0, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }); // i311 snapshots + per-slot cap from integer cents
    // i319 audit id keyed by ORDER, not application: reselection after a
    // cancelled order (-rN) previously collided with the first selection's
    // audit doc, and auditLogs update is rules-denied, killing the whole tx.
    tx.set(doc(db, "auditLogs", `audit-select-${hash311(orderId)}`),
      { actorUid: adminUid, actor: "admin", action: "application.select239", target: applicationId,
        detail: `order ${orderId} slot ${selected + 1}/${capacity}`
          + (unfundedReason334 ? ` unfunded-override334: ${unfundedReason334.slice(0, 300)}` : ""),
        createdAt: serverTimestamp() }); // i334 override reason audited in-tx
  }), 8000);
  return orderId;
}
export type OrderDoc = { id: string; title: string; withName: string; status: string; amount: number; creatorUid: string; proofLink: string; creatorUsername: string; rights?: RightsMap; rightsFrozenAt?: string; proof?: ProofState; deliveryDate?: string; ratePerMillion?: number; countedViews?: number; campaignId?: string; applicationId?: string; amountCents?: number; revisionsIncluded: number; revisions: RevisionRequest[]; extensions: ExtensionRequest[]; campaignTitle?: string; adminNote?: string; adminFlag?: string; viewLedger308?: { date: string; views: number; note: string }[]; cancelRequestStatus?: string; capCents309?: number; paidCents311?: number; lastPayoutId311?: string; brand311?: string; platform311?: string; createdAt?: string; proofVersions324?: ProofVersion324[]; expectedViews338?: number; logoLink338?: string; recount341?: { status: string; note: string; at: string } }; // i324 (0.2) version history; i338 (1.3) expected-views snapshot + logo thumbnail
// i319 (0.8) adminNote/adminFlag are admin-only surface: promoter-facing
// reads never carry them in the mapped object (internal notes now live in
// the admin-only adminNotes collection; legacy order.adminNote values are
// promoter-visible outcome/revision text only — see resolveDispute308).
function mapOrder(id: string, d: Record<string, unknown>, admin319 = false): OrderDoc {
  const s = (k: string, fb = "") => (typeof d[k] === "string" ? (d[k] as string) : fb);
  return { id, title: s("packageName", s("title", "Logo promotion order")), withName: s("creatorName", "Creator"), status: s("status", "demo-pending-payment"), amount: Number.isInteger(d.amountCents) ? Number(d.amountCents) / 100 : typeof d.amount === "number" ? d.amount : 0, amountCents: Number.isInteger(d.amountCents) ? Number(d.amountCents) : undefined, applicationId: s("applicationId") || undefined, creatorUid: s("creatorUid"), proofLink: s("proofLink"), creatorUsername: s("creatorUsername"), rights: d.rights ? normalizeRights(d.rights) : undefined, rightsFrozenAt: s("rightsFrozenAt"), proof: (d.proof as ProofState) || undefined, deliveryDate: s("deliveryDate") || undefined, ratePerMillion: typeof d.ratePerMillion === "number" && Number.isFinite(d.ratePerMillion) && d.ratePerMillion > 0 ? d.ratePerMillion
      : Number.isInteger(d.ratePerMillionCents239) && Number(d.ratePerMillionCents239) > 0 ? Number(d.ratePerMillionCents239) / 100 : undefined, // i308 order stores cents239
      countedViews: typeof d.countedViews === "number" && Number.isFinite(d.countedViews) ? Math.max(0, d.countedViews) : undefined, campaignId: s("campaignId") || undefined, revisionsIncluded: normaliseRevisionsIncluded(d.revisionsIncluded), revisions: normaliseRevisions(d.revisionRequests), extensions: normaliseExtensions(d.extensionRequests), campaignTitle: s("campaignTitle") || undefined,
    adminNote: admin319 ? s("adminNote") || undefined : undefined,
    adminFlag: admin319 ? s("adminFlag") || undefined : undefined, // i319
    cancelRequestStatus: s("cancelRequestStatus") || undefined,
    capCents309: Number.isInteger(d.capCents309) ? Math.max(0, Number(d.capCents309)) : undefined,
    paidCents311: Number.isInteger(d.paidCents311) ? Math.max(0, Number(d.paidCents311)) : 0,
    lastPayoutId311: s("lastPayoutId311") || undefined, brand311: s("brand311") || undefined,
    platform311: s("platform311") || undefined, createdAt: isoOf311(d.createdAt) || undefined,
    proofVersions324: mapProofVersions324(d.proofVersions324), // i324 tolerant
    expectedViews338: typeof d.expectedViews338 === "number" && d.expectedViews338 > 0
      ? Math.floor(d.expectedViews338) : undefined, // i338 (1.3)
    logoLink338: normaliseAssetPack(d.assetPack314)?.logoLink || undefined, // i338 logo snapshot thumb
    recount341: (d.recount341 && typeof d.recount341 === "object") ? { status: String((d.recount341 as Record<string, unknown>).status || ""), note: String((d.recount341 as Record<string, unknown>).note || ""), at: String((d.recount341 as Record<string, unknown>).at || "") } : undefined,
    viewLedger308: Array.isArray(d.viewLedger308) ? (d.viewLedger308 as Record<string, unknown>[])
      .filter((l) => l && typeof l === "object")
      .map((l) => ({ date: String(l.date || ""), views: Number.isFinite(Number(l.views)) ? Math.max(0, Math.floor(Number(l.views))) : 0, note: String(l.note || "") })) : undefined }; // i309 malformed ledger never crashes render
}
export async function fetchMyOrders(uid: string): Promise<OrderDoc[]> {
  try { // i236 creatorUid only; legacy brandUid never grants access
    const { db } = await import("@/lib/firebase");
    const { collection, getDocs, query, where, limit } = await import("firebase/firestore");
    const snap = await timeout(getDocs(query(collection(db, "orders"), where("creatorUid", "==", uid), limit(100))));
    return snap.docs.map((x) => mapOrder(x.id, x.data()));
  } catch { return []; }
}
export async function fetchOrder(id: string): Promise<OrderDoc | null> {
  try {
    const { db } = await import("@/lib/firebase");
    const { doc, getDoc } = await import("firebase/firestore");
    const snap = await timeout(getDoc(doc(db, "orders", id)));
    return snap.exists() ? mapOrder(snap.id, snap.data()) : null;
  } catch { return null; }
}
export async function updateOrder(id: string, patch: Record<string, unknown>) {
  // i226 promoter-scoped transitions only: proof/revision/dispute/requests.
  // Amount, counted views, approval and paid state are admin/ops-only.
  const allowed = new Set(["status","proofLink","proof","disputeId","extensionRequests","revisionRequests","cancelRequestedAt","cancelRequestStatus","rights","rightsFrozenAt"]);
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(patch)) if (allowed.has(k)) clean[k] = v;
  if ("status" in clean && !["Proof submitted","proof_submitted","Dispute open"].includes(String(clean.status))) // i371 Revision requested is admin-only, never a promoter freeze escape
    throw new Error("order-status-not-promoter-settable");
  if (!Object.keys(clean).length) throw new Error("order-patch-not-allowed");
  const { auth, db } = await import("@/lib/firebase"); // i324 version author = signed-in uid
  const { doc, runTransaction, serverTimestamp } = await import("firebase/firestore");
  await timeout(runTransaction(db, async (tx) => { // i311 proof/rights lock store-side, fresh status
    const snap = await tx.get(doc(db, "orders", id));
    if (!snap.exists()) throw new Error("order-not-found");
    const cur311 = String(snap.data().status || "").trim().toLowerCase().replace(/[_-]+/g, " ");
    // i319 (0.7) terminal order cannot be flipped back to Dispute open
    // through the promoter patch path either (createDisputeDoc is the gate).
    if (String(clean.status || "") === "Dispute open"
        && ["paid", "payment sent", "payout sent", "cancelled", "canceled",
            "rejected", "declined", "expired", "withdrawn", "refunded"].includes(cur311))
      throw new Error("dispute-order-terminal319");
    // i324 (0.2) proof freeze: approved/pending-payment/paid/completed
    // AND dispute-open are frozen for the promoter (proofFrozen324);
    // only opening a dispute (status+disputeId) stays allowed.
    const locked311 = proofFrozen324(cur311)
      || (["proof submitted", "submitted", "under review"].includes(cur311)
          && ["proofLink", "proof"].some((k) => k in clean)); // i371 under-review proof cannot be swapped, no status escape
    const proofTouch311 = ["proofLink", "proof", "rights", "rightsFrozenAt"].some((k) => k in clean)
      || ("status" in clean && String(clean.status) !== "Dispute open"); // i311 pass2: no status escape from locked states
    if (locked311 && proofTouch311) throw new Error("order-proof-locked311"); // i324 frozen proof, friendly bn/en in UI
    // i324 (0.2) every proof submission appends a version (link,
    // screenshot, at, by) in the SAME transaction — history can never
    // be silently swapped; identical resubmit adds no duplicate.
    const proofPatch324 = (clean.proof && typeof clean.proof === "object")
      ? clean.proof as Record<string, unknown> : null;
    const nextLink324 = typeof clean.proofLink === "string" ? clean.proofLink
      : proofPatch324 ? String(proofPatch324.liveLink || "") : null;
    const nextShot324 = proofPatch324 ? String(proofPatch324.screenshotLink || "") : null;
    const versions324 = (nextLink324 !== null || nextShot324 !== null)
      ? appendProofVersion324(snap.data().proofVersions324, {
          link: nextLink324 || String(snap.data().proofLink || ""),
          screenshot: nextShot324 ?? String((snap.data().proof as Record<string, unknown> | undefined)?.screenshotLink || ""),
          at: new Date().toISOString(), by: auth.currentUser?.uid || "promoter" })
      : null;
    tx.update(doc(db, "orders", id), { ...stripUndefined311(clean),
      ...(versions324 ? { proofVersions324: versions324 } : {}),
      updatedAt: serverTimestamp() });
  }), 8000);
}

export type PendingUser = { uid: string; name: string; username: string; category: string; location: string; status: string; createdAt?: string; appeal314?: string };
function mapPending329(id: string, d: Record<string, unknown>): PendingUser {
  return { uid: id, name: String(d.name || "Creator"), username: String(d.username || ""),
    category: String(d.category || ""), location: String(d.location || ""),
    status: d.verificationStatus === "appeal_pending" ? "Appeal pending" : "Pending review",
    appeal314: String(d.verificationAppeal || d.appealReason || "").slice(0, 500) || undefined, // i314 admin sees why
    createdAt: isoOf311(d.createdAt) || undefined };
}
// i329 (0.9) verification queue: ordered, 50/page, cursor.
export async function fetchPendingUsers(cursor329?: AdminCursor329 | null,
  totalHint329?: number | null): Promise<AdminPage329<PendingUser>> {
  return adminPage329({ col: "creators", totalHint: totalHint329,
    baseWhere: [["verificationStatus", "in", ["pending", "appeal_pending"]]], // i308 appeals join the queue
    map: mapPending329, key: (u) => u.uid,
    sort: (a, b) => byCreatedAsc311({ ...a, id: a.uid }, { ...b, id: b.uid }) }, cursor329); // i311 FIFO
}
export async function setVerification(uid: string, approved: boolean) {
  const { db } = await import("@/lib/firebase");
  const { doc, setDoc, serverTimestamp } = await import("firebase/firestore");
  // i268 rejection/revocation also unpublishes: a rejected promoter must
  // not stay publicVisible from an earlier approval. Approval alone does
  // not auto-publish (visibility stays a separate state).
  const patch = { verified: approved, verificationStatus: approved ? "approved" : "rejected", verificationReviewedAt: serverTimestamp(),
    ...(approved ? {} : { publicVisible: false }) };
  const { writeBatch } = await import("firebase/firestore"); const b232 = writeBatch(db); // i232 atomic, never half-verified
  b232.set(doc(db, "creators", uid), patch, { merge: true });
  b232.set(doc(db, "users", uid), patch, { merge: true });
  await timeout(b232.commit(), 8000);
}
export type AdminCampaign = { id: string; title: string; brand: string; budget: number; status: string; category?: string; desc?: string; creatorsNeeded?: number; selected?: number; applied?: number; ratePerMillion?: number; platform?: string; deadlineDate?: string; funded?: boolean; assetPack?: import("@/lib/control").AssetPack; rights?: RightsMap; briefVersion?: string; createdAt?: string; budgetCents?: number; rateCents?: number;
  funding334?: FundedRecord334 | null; fundingKnown334?: boolean; killFeePct342?: number }; // i360 kill-fee mapped, never lost on edit // i334 admin-only brand money record (campaignFunding/{id})
// i334 brand money record lives in admin-only campaignFunding/{id},
// NEVER on the public-readable campaign doc (method/reference would
// leak to promoters). Reads = records that exist (documentId-in);
// failure (rules not yet published) => known=false, chip says unknown,
// never a fake Unfunded.
async function attachFunding334(camps: AdminCampaign[]): Promise<AdminCampaign[]> {
  if (!camps.length) return camps;
  try {
    const docs = await fetchDocsByIds329("campaignFunding", camps.map((c) => c.id), 50);
    return camps.map((c) => { const d = docs.get(c.id);
      return { ...c, fundingKnown334: true, funding334: d ? {
        amountCents: Number.isInteger(d.amountCents) ? Math.max(0, Number(d.amountCents)) : 0,
        receivedDate: String(d.receivedDate || "").slice(0, 10),
        method: String(d.method || "").slice(0, 60),
        reference: String(d.reference || "").slice(0, 120) } : null }; });
  } catch { return camps.map((c) => ({ ...c, fundingKnown334: false, funding334: null })); }
}
function mapAdminCampaign329(id: string, d: Record<string, unknown>): AdminCampaign {
  const m = mapCampaign(id, d);
  return { id, title: m.title, brand: m.brand, budget: m.budget,
    status: String(d.status || "draft"), category: m.category, desc: m.desc,
    creatorsNeeded: m.creatorsNeeded, selected: m.selected, applied: m.applied,
    ratePerMillion: m.ratePerMillion, platform: m.platform,
    deadlineDate: m.deadlineDate, funded: m.funded, assetPack: m.assetPack,
    rights: m.rights, briefVersion: m.briefVersion, createdAt: m.createdAt,
    budgetCents: m.budgetCents, rateCents: m.rateCents,
    killFeePct342: Number.isFinite(Number(d.killFeePct342)) ? Math.min(100, Math.max(0, Number(d.killFeePct342))) : 0 }; // i360
}
// i329 (0.9) campaigns: draft/paused (needs a decision) segment first,
// then the rest oldest-first; 50/page cursor.
export async function fetchAdminCampaigns(cursor329?: AdminCursor329 | null):
  Promise<AdminPage329<AdminCampaign>> {
  const page = await adminPage329({ col: "campaigns",
    actionable: { field: "status", values: ["draft", "paused"] },
    map: mapAdminCampaign329, key: (c) => c.id,
    sort: (a, b) => (a.status === "live" ? 0 : 1) - (b.status === "live" ? 0 : 1)
      || String(a.deadlineDate || "9999").localeCompare(String(b.deadlineDate || "9999"))
      || byCreatedAsc311(a, b) }, cursor329); // i311 live first within page, deadline asc
  return { ...page, items: await attachFunding334(page.items) }; // i334 funded truth per card
}
// i360 targeted campaign lookups for a queue page (cap 50, chunked).
export async function fetchAdminCampaignsByIds329(ids: string[]): Promise<AdminCampaign[]> {
  const docs = await fetchDocsByIds329("campaigns", ids, 50);
  return attachFunding334([...docs.entries()].map(([id, d]) => mapAdminCampaign329(id, d)));
}
// i360 legal campaign transitions; completed is final, closed/
// cancelled reopen as draft only (never straight back to live).
export const CAMPAIGN_TRANSITIONS360: Record<string, string[]> = {
  draft: ["live", "paused", "closed", "cancelled"],
  live: ["paused", "closed", "completed", "cancelled"],
  paused: ["live", "closed", "completed", "cancelled"],
  closed: ["draft"], completed: [], cancelled: ["draft"] };
export async function setCampaignStatus(id: string, status: string) {
  if (!["draft", "live", "paused", "closed", "completed", "cancelled"].includes(status))
    throw new Error("campaign-status-invalid313"); // i313 closed enum
  const { db } = await import("@/lib/firebase");
  const { doc, runTransaction, serverTimestamp } = await import("firebase/firestore");
  await timeout(runTransaction(db, async (tx) => { // i313 Go-live cannot bypass live validation
    const snap = await tx.get(doc(db, "campaigns", id));
    if (!snap.exists()) throw new Error("campaign-not-found");
    const curStatus360 = String(snap.data().status || "draft");
    if (curStatus360 !== status
        && !(CAMPAIGN_TRANSITIONS360[curStatus360] || []).includes(status))
      throw new Error("campaign-transition-invalid360"); // i360 fresh-state guard
    if (status === "live") {
      const d = snap.data();
      const budgetCents = Number.isInteger(d.budgetCents) ? Number(d.budgetCents) : Math.round(Number(d.budget || 0) * 100);
      const rateCents = Number.isInteger(d.rateCents) ? Number(d.rateCents)
        : Number.isInteger(d.ratePerMillionCents) ? Number(d.ratePerMillionCents) : Math.round(Number(d.ratePerMillion || 0) * 100);
      if (!String(d.title || "").trim() || !String(d.brand || "").trim()) throw new Error("campaign-title-brand-required");
      if (budgetCents <= 0 || !Number.isInteger(d.creatorsNeeded) || Number(d.creatorsNeeded) < 1 || rateCents < 1)
        throw new Error("campaign-numbers-required");
      if (!String(d.desc || d.brief || "").trim()) throw new Error("campaign-brief-required-live");
      const dl = String(d.deadlineDate || "").slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dl) || dl < todayDhaka314())
        throw new Error("campaign-deadline-required-live");
      const pack = normaliseAssetPack(d.assetPack);
      if (!pack?.logoLink?.trim()) throw new Error("campaign-logo-required-live");
    }
    tx.update(doc(db, "campaigns", id), { status, updatedAt: serverTimestamp() });
  }), 8000);
}

// ---- Iteration 5: notifications, saved-search matching, tickets, reviews,
// disputes, payout requests. All reads fall back to [] (labelled demo in UI);
// writes throw so UI can show honest sync-failed states. Rules NOT deployed yet.
export type NotifDoc = { id: string; icon: string; text: string; href: string; read: boolean; when: string };
export async function fetchNotifications(uid: string): Promise<NotifDoc[]> {
  try {
    const { db } = await import("@/lib/firebase");
    const { collection, getDocs, query, where, limit } = await import("firebase/firestore");
    const snap = await timeout(getDocs(query(collection(db, "notifications"), where("ownerUid", "==", uid), limit(100))));
    return snap.docs.map((x) => { const d = x.data(); return {
      id: x.id, icon: String(d.icon || "🔔"), text: String(d.text || "Update"),
      href: safeInternalHref311(d.href), // i311 reject // and /\
      read: d.read === true,
      when: d.createdAt?.toDate ? d.createdAt.toDate().toLocaleDateString("en-GB") : "",
    }; });
  } catch { return []; }
}
// i238 query failure is not empty: callers can show error + retry.
export async function fetchNotifications238(uid: string): Promise<{ items: NotifDoc[]; ok: boolean; truncated: boolean }> {
  try {
    const { db } = await import("@/lib/firebase");
    const { collection, getDocs, query, where, limit } = await import("firebase/firestore");
    const snap = await timeout(getDocs(query(collection(db, "notifications"), where("ownerUid", "==", uid), limit(101))));
    const items = snap.docs.slice(0, 100).map((x) => { const d = x.data(); return {
      id: x.id, icon: String(d.icon || "🔔"), text: String(d.text || "Update"),
      href: safeInternalHref311(d.href), // i311 reject // and /\
      read: d.read === true,
      when: d.createdAt?.toDate ? d.createdAt.toDate().toLocaleDateString("en-GB") : "",
    }; });
    return { items, ok: true, truncated: snap.docs.length > 100 };
  } catch { return { items: [], ok: false, truncated: false }; }
}
export async function markNotificationRead(id: string) {
  const { db } = await import("@/lib/firebase");
  const { doc, updateDoc } = await import("firebase/firestore");
  await timeout(updateDoc(doc(db, "notifications", id), { read: true }), 8000);
}
export async function markAllNotificationsRead(ids: string[]) {
  // i232 one writeBatch per 400 (Firestore cap 500), not N sequential writes
  const { db } = await import("@/lib/firebase");
  const { doc, writeBatch } = await import("firebase/firestore");
  for (let i = 0; i < ids.length; i += 400) {
    const b = writeBatch(db);
    ids.slice(i, i + 400).forEach((id) => b.update(doc(db, "notifications", id), { read: true }));
    await timeout(b.commit(), 8000);
  }
}

export type SavedSearch = { id: string; kind: string; q: string; cats: string[]; plats: string[]; locs: string[]; maxBudget: number; minFollowers: number; minViews: number };
export async function fetchSavedSearches(uid: string): Promise<SavedSearch[]> {
  try {
    const { db } = await import("@/lib/firebase");
    const { collection, getDocs, query, where, limit } = await import("firebase/firestore");
    const snap = await timeout(getDocs(query(collection(db, "savedSearches"), where("ownerUid", "==", uid), limit(50))));
    return snap.docs.map((x) => { const d = x.data(); const a = (k: string) => Array.isArray(d[k]) ? (d[k] as string[]) : [];
      return { id: x.id, kind: String(d.kind || "creators"), q: String(d.q || ""), cats: a("cats"), plats: a("plats"), locs: a("locs"),
        maxBudget: typeof d.maxBudget === "number" ? d.maxBudget : 0,
        minFollowers: typeof d.minFollowers === "number" ? d.minFollowers : 0,
        minViews: typeof d.minViews === "number" ? d.minViews : 0 }; });
  } catch { return []; }
}
export async function deleteSavedSearch(id: string) {
  const { db } = await import("@/lib/firebase");
  const { doc, deleteDoc } = await import("firebase/firestore");
  await timeout(deleteDoc(doc(db, "savedSearches", id)), 8000);
}
// Client-side alert matching (honest label in UI): counts current creators /
// campaigns that fit a saved search. No server push until rules+functions deploy.
export function matchSavedSearch(s: SavedSearch, creatorList: Creator[], campaignList: Campaign[]) {
  const parseN = (v: string) => { const m = v.match(/([\d.]+)\s*([KM])?/i); return m ? parseFloat(m[1]) * (m[2]?.toUpperCase() === "M" ? 1e6 : m[2] ? 1e3 : 1) : 0; };
  const creatorsMatched = creatorList.filter((c) =>
    (!s.q || `${c.name} ${c.category} ${c.location}`.toLowerCase().includes(s.q.toLowerCase())) &&
    (!s.cats.length || s.cats.includes(c.category)) &&
    (!s.plats.length || s.plats.some((p) => c.platforms.includes(p))) &&
    (!s.locs.length || s.locs.includes(c.location)) &&
    (!s.maxBudget || c.fromPrice <= s.maxBudget) &&
    (!s.minFollowers || parseN(c.followers) >= s.minFollowers) &&
    (!s.minViews || (c.avgViews ?? 0) >= s.minViews));
  const campaignsMatched = campaignList.filter((c) =>
    (!s.q || `${c.title} ${c.category} ${c.brand}`.toLowerCase().includes(s.q.toLowerCase())) &&
    (!s.cats.length || s.cats.includes(c.category)) &&
    (!s.plats.length || !c.platform || s.plats.includes(c.platform)));
  return { creators: creatorsMatched, campaigns: campaignsMatched };
}

export type TicketDoc = { id: string; subject: string; category: string; status: string; body: string; ownerUid: string; replies: { from: string; text: string }[]; createdAt?: string };
function mapTicket(id: string, d: Record<string, unknown>): TicketDoc {
  const s = (k: string, fb = "") => (typeof d[k] === "string" ? (d[k] as string) : fb);
  return { id, subject: s("subject", "Support ticket"), category: s("category", "General"), status: s("status", "open"),
    body: s("body"), ownerUid: s("ownerUid"),
    replies: Array.isArray(d.replies) ? (d.replies as { from: string; text: string }[]) : [],
    createdAt: isoOf311(d.createdAt) || undefined };
}
export async function createTicketDoc(uid: string, f: Record<string, unknown>): Promise<string> {
  // i234 allowlist only: caller can never set status/replies/owner.
  // i267 empty subject/body rejected here and in rules, never saved blank.
  const subject = String(f.subject || "").trim().slice(0, 160), body = String(f.body || "").trim().slice(0, 4000);
  if (!subject || !body) throw new Error("empty-ticket");
  return addDocTo("tickets", { subject, category: String(f.category || "General").slice(0, 60),
    body, ownerUid: uid, status: "open", replies: [] });
}
async function queryTickets(field: string | null, uid: string, throwOnError309 = false): Promise<TicketDoc[]> {
  try {
    const { db } = await import("@/lib/firebase");
    const { collection, getDocs, query, where, limit } = await import("firebase/firestore");
    const q = field ? query(collection(db, "tickets"), where(field, "==", uid), limit(101))
      : query(collection(db, "tickets"), limit(101)); // i311 limit+1, no orderBy (legacy docs)
    const snap = await timeout(getDocs(q));
    return trunc311(snap.docs.map((x) => mapTicket(x.id, x.data()))
      .sort((a, b) => (a.status === "open" ? 0 : 1) - (b.status === "open" ? 0 : 1) || byCreatedAsc311(a, b)), snap.docs.length, 100);
  } catch (e) { if (throwOnError309) throw e; return []; } // i309 admin queue failure is not empty
}
export const fetchMyTickets = (uid: string) => queryTickets("ownerUid", uid);
export async function fetchMyTickets98(uid: string): Promise<{ items: TicketDoc[]; ok: boolean }> {
  try {
    const { db } = await import("@/lib/firebase");
    const { collection, getDocs, query, where, limit } = await import("firebase/firestore");
    const snap = await timeout(getDocs(query(collection(db, "tickets"), where("ownerUid", "==", uid), limit(100))));
    return { items: snap.docs.map((x) => mapTicket(x.id, x.data())), ok: true };
  } catch { return { items: [], ok: false }; } // i232 load error is not empty
}
// i329 (0.9) admin tickets: open segment first, ordered, 50/page.
export async function fetchAdminTickets(cursor329?: AdminCursor329 | null):
  Promise<AdminPage329<TicketDoc>> {
  return adminPage329({ col: "tickets",
    actionable: { field: "status", values: ["open"] },
    map: (id, d) => mapTicket(id, d), key: (t) => t.id,
    sort: (a, b) => (a.status === "open" ? 0 : 1) - (b.status === "open" ? 0 : 1)
      || byCreatedAsc311(a, b) }, cursor329); // i311 open FIFO; failure throws, never fake-empty
}
// i319 (0.8) sole admin identity for support replies: verified owner
// Gmail only (mirrors auth.tsx OWNER_ADMIN_EMAIL304 + rules isAdmin email
// arm). Caller-supplied status/from can never mint a Support reply.
export const OWNER_ADMIN_EMAIL319 = "mdmahuu811@gmail.com";
export async function replyTicket(id: string, _from: string, text: string, status313?: string) {
  // i234 sender identity is derived from Firebase Auth, never caller text.
  // i319 previously `from` keyed off caller-passed status313, so any
  // promoter passing "answered" forged a Support reply in the client.
  if (status313 && !["open", "answered", "closed"].includes(status313))
    throw new Error("ticket-status-invalid313");
  const { auth, db } = await import("@/lib/firebase");
  const me = auth.currentUser; if (!me) throw new Error("not-signed-in");
  const isSupport319 = me.emailVerified === true
    && (me.email || "").trim().toLowerCase() === OWNER_ADMIN_EMAIL319;
  if (!isSupport319 && status313 && status313 !== "open")
    throw new Error("ticket-status-admin-only319"); // i319 answered/closed are admin transitions
  const clean239 = text.trim().slice(0, 4000);
  if (!clean239) throw new Error("empty-reply");
  // i319 a display name like "Support"/"Admin"/"Iftopia" is not identity.
  const rawName319 = (me.displayName || "").trim().slice(0, 80);
  const from319 = isSupport319 ? "Support"
    : (!rawName319 || /(support|admin|iftopia|official|staff|moderator)/i.test(rawName319) // i319 contains-based, mirrors rules
      ? "Promoter" : rawName319);
  const { doc, runTransaction, serverTimestamp } = await import("firebase/firestore");
  const ref239 = doc(db, "tickets", id);
  await timeout(runTransaction(db, async (tx) => { // i239 append exactly one, duplicate text still appends
    const snap = await tx.get(ref239); if (!snap.exists()) throw new Error("ticket-not-found");
    if (!isSupport319 && String(snap.data().ownerUid || "") !== me.uid)
      throw new Error("ticket-not-yours319"); // i319 friendly mirror of rules owner check
    const replies = Array.isArray(snap.data().replies) ? snap.data().replies : [];
    // i315 owner reply reopens a closed/answered ticket to "open" in the
    // same update (replies preserved); admin reply keeps its status313.
    const cur315 = String(snap.data().status || "open").toLowerCase();
    const next315 = isSupport319 && status313 ? status313
      : (["closed", "answered"].includes(cur315) ? "open" : cur315);
    tx.update(ref239, { replies: [...replies, { from: from319, fromUid: me.uid, // i314 never expose admin email to promoters
      text: clean239, at: new Date().toISOString() }],
      status: next315, updatedAt: serverTimestamp() }); // i313 reply+status atomic, retry never duplicates
  }), 8000);
}
export async function setTicketStatus(id: string, status: string) {
  if (!["open", "answered", "closed"].includes(status)) throw new Error("ticket-status-invalid313");
  const { auth, db } = await import("@/lib/firebase");
  const me319 = auth.currentUser; // i319 answered/closed are admin-only transitions
  if (status !== "open" && !(me319?.emailVerified === true
      && (me319.email || "").trim().toLowerCase() === OWNER_ADMIN_EMAIL319))
    throw new Error("ticket-status-admin-only319");
  const { doc, updateDoc, serverTimestamp } = await import("firebase/firestore");
  await timeout(updateDoc(doc(db, "tickets", id), { status, updatedAt: serverTimestamp() }), 8000);
}

export type ReviewDoc = { id: string; name: string; stars: number; text: string; when: string; createdAt?: string };
export const createReviewDoc = (_uid: string, _f: Record<string, unknown>): Promise<string> =>
  Promise.reject(new Error("promoter-only: reviews are admin/ops only")); // i236 no brand reviews
export async function fetchReviewsForCreator(username: string): Promise<ReviewDoc[]> {
  try {
    const { db } = await import("@/lib/firebase");
    const { collection, getDocs, query, where, limit } = await import("firebase/firestore");
    const snap = await timeout(getDocs(query(collection(db, "reviews"), where("creatorUsername", "==", username), limit(50))));
    return snap.docs.map((x) => { const d = x.data(); return {
      id: x.id, name: String(d.brandName || "Brand"), stars: typeof d.stars === "number" ? d.stars : 5,
      text: String(d.text || ""),
      when: d.createdAt?.toDate ? d.createdAt.toDate().toLocaleDateString("en-GB") : "recently",
    }; }).filter((r) => r.text);
  } catch { return []; }
}

export type DisputeDoc = { id: string; orderId: string; reason: string; detail: string; evidenceLink: string; status: string; raisedBy: string; createdAt?: string;
  resolutionReason319?: string; resolvedAmountCents319?: number }; // i319 outcome discipline record
export async function createDisputeDoc(uid: string, f: Record<string, unknown>): Promise<string> {
  const orderId = String(f.orderId || ""), reason = String(f.reason || "").trim().slice(0, 160),
    detail = String(f.detail || "").trim().slice(0, 4000);
  if (!orderId || !reason || !detail) throw new Error("invalid-dispute");
  const { db } = await import("@/lib/firebase");
  const { doc, runTransaction, serverTimestamp } = await import("firebase/firestore");
  const id = `disp-${uid}-${orderId}`.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 140); // i239 one open dispute per promoter+order
  const ref = doc(db, "disputes", id);
  await timeout(runTransaction(db, async (tx) => { // i314 dispute + money freeze atomic, never half-applied
    const snap = await tx.get(ref);
    if (snap.exists() && String(snap.data().status || "open") === "open") return; // idempotent retry
    if (snap.exists()) throw new Error("dispute-already-decided");
    const oRef314 = doc(db, "orders", orderId);
    const oSnap314 = await tx.get(oRef314);
    if (!oSnap314.exists() || String(oSnap314.data().creatorUid || "") !== uid) throw new Error("dispute-order-not-yours314");
    // i319 (0.7) terminal orders cannot re-enter dispute: paid money is
    // already out, cancelled/closed orders already freed their slot.
    // (completed/pending-payment = unpaid available money, still disputable.)
    const oStatus319 = normStatus98(String(oSnap314.data().status || ""));
    if (["paid", "payment sent", "payout sent", "cancelled", "canceled",
         "rejected", "declined", "expired", "withdrawn", "refunded"].includes(oStatus319))
      throw new Error("dispute-order-terminal319");
    tx.set(ref, { orderId, reason, detail, evidenceLink: String(f.evidenceLink || "").slice(0, 500),
      raisedBy: uid, status: "open", createdAt: serverTimestamp() });
    tx.update(oRef314, { status: "Dispute open", disputeId: id, updatedAt: serverTimestamp() });
  }), 8000);
  return id;
}
function mapDispute329(id: string, d: Record<string, unknown>): DisputeDoc {
  const str = (k: string) => String(d[k] || "");
  return { id, orderId: str("orderId"), reason: str("reason"), detail: str("detail"),
    evidenceLink: str("evidenceLink"), status: str("status") || "open",
    raisedBy: str("raisedBy"),
    resolutionReason319: str("resolutionReason319") || undefined, // i319
    resolvedAmountCents319: Number.isInteger(d.resolvedAmountCents319)
      ? Number(d.resolvedAmountCents319) : undefined,
    createdAt: isoOf311(d.createdAt) || undefined };
}
// i329 (0.9) disputes: open segment first, ordered, 50/page.
export async function fetchAdminDisputes(cursor329?: AdminCursor329 | null):
  Promise<AdminPage329<DisputeDoc>> {
  return adminPage329({ col: "disputes",
    actionable: { field: "status", values: ["open"] },
    map: mapDispute329, key: (d) => d.id,
    sort: (a, b) => (a.status === "open" ? 0 : 1) - (b.status === "open" ? 0 : 1)
      || byCreatedAsc311(a, b) }, cursor329); // i311 open FIFO
}
// i319 (0.7) bare status setter removed: it bypassed every resolve guard
// (open-only, money checks, slot-free, reason). resolveDispute308 is the
// only dispute-outcome path. Export kept so stale imports fail loudly.
export async function setDisputeStatus(_id: string, _status: string): Promise<never> {
  throw new Error("dispute-use-resolve319");
}

// i250 shared ledger cents: integer amountCents is canonical; legacy
// decimal amount converts ONCE here, never re-rounded per page.
export const centsOf250 = (d: { amountCents?: unknown; amount?: unknown }): number =>
  Number.isInteger(d.amountCents) ? Math.max(0, Number(d.amountCents))
  : Math.round(Math.max(0, Number.isFinite(Number(d.amount)) ? Number(d.amount) : 0) * 100);
export type PayoutReceipt322 = { trxId: string; paidAt: string; bdtPaisa: number; fxRate: number;
  method: string; usdCents: number; nameMatch: boolean; accountLast3: string }; // i322 (0.3) one sent payment
export type PayoutDoc = { id: string; amount: number; amountCents?: number; method: string; account: string; status: string; createdAt?: string; reference?: string; holderName?: string; ownerUid?: string;
  paidCents322?: number; receipts322?: PayoutReceipt322[]; grossCents234?: number }; // i324 declared snapshot (recomputed at create); i152 no fee field: gross is the amount; i322 paid-so-far + receipts
// Iteration 98 strict status enums (AI Studio/Duck brainstorm): exact
// normalised tokens only — "unpaid" is not paid, "incomplete" is not
// completed, "not selected" is not selected. One money definition:
// approved/pending-payment/completed = available, in-flight = held,
// paid = already paid out (NOT available again), cancelled/rejected
// excluded from lifetime. Unknown stays held so money is never lost.
export const normStatus98 = (s: string) => s.trim().toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ");
export type OrderMoney98 = "available" | "held" | "paid" | "excluded";
export function orderMoneyState98(status: string): OrderMoney98 {
  const v = normStatus98(status);
  if (["paid", "payment sent", "payout sent"].includes(v)) return "paid";
  if (["pending payment", "payment pending", "completed", "complete"].includes(v)) return "available"; // i311 approved=pending/held, Earnings semantics
  if (["cancelled", "canceled", "rejected", "declined", "expired", "withdrawn"].includes(v)) return "excluded";
  return "held";
}
export const isHeldOrder98 = (status: string) => orderMoneyState98(status) === "held";
export type PayoutState98 = "paid" | "pending" | "failed" | "unknown";
export function payoutStatus98(status: string): PayoutState98 {
  const v = normStatus98(status).replace(/\(demo\)/g, "").trim();
  if (["paid", "completed", "complete", "success", "successful", "sent"].includes(v)) return "paid";
  if (["requested", "pending", "processing", "scheduled", "in progress", "approved"].includes(v)) return "pending";
  if (["failed", "failure", "returned", "rejected", "declined", "cancelled", "canceled"].includes(v)) return "failed";
  return "unknown";
}
// i322-pure-start (0.3+0.4 receipt + partial-pay; selftest extracts this block)
// Legacy tolerant: no paidCents322 field = paid status means full gross
// was sent (pre-receipt era), anything else means nothing sent yet.
export function payoutPaidCents322(p: { status?: unknown; amountCents?: unknown; amount?: unknown; paidCents322?: unknown }): number {
  const gross = centsOf250(p);
  if (Number.isInteger(p.paidCents322)) return Math.min(gross, Math.max(0, Number(p.paidCents322)));
  return payoutStatus98(String(p.status || "")) === "paid" ? gross : 0;
}
export const payoutRemainingCents322 = (p: Parameters<typeof payoutPaidCents322>[0]): number =>
  Math.max(0, centsOf250(p) - payoutPaidCents322(p));
// Money that must stay out of "available": pending/unknown hold the full
// request, paid holds full gross, failed holds ONLY the part already
// sent (0.4: failed partial refunds only the unpaid remainder).
export function payoutHeldCents322(p: Parameters<typeof payoutPaidCents322>[0]): number {
  const st = payoutStatus98(String(p.status || ""));
  if (st === "failed") return payoutPaidCents322(p);
  return centsOf250(p); // pending / unknown / paid: full request held
}
export const failedRefundCents322 = (grossCents: number, paidCents: number): number =>
  Math.max(0, grossCents - Math.max(0, paidCents)); // i322 remainder only
export function planPartialPay322(grossCents: number, alreadyPaidCents: number, payCents: number):
  { newPaidCents: number; remainingCents: number; completes: boolean } {
  if (!Number.isInteger(grossCents) || grossCents <= 0 || !Number.isInteger(alreadyPaidCents)
      || alreadyPaidCents < 0 || alreadyPaidCents >= grossCents)
    throw new Error("payout-not-payable322");
  if (!Number.isInteger(payCents) || payCents <= 0) throw new Error("payout-amount-invalid322");
  if (payCents > grossCents - alreadyPaidCents) throw new Error("payout-overpay322"); // never mark-full-after-partial / overpay
  const newPaidCents = alreadyPaidCents + payCents;
  return { newPaidCents, remainingCents: grossCents - newPaidCents, completes: newPaidCents === grossCents };
}
// TrxID format: warn-not-block (owner default). bKash/Nagad alphanumeric
// 8-12, Binance free-text (tx hash / UID) at least 8.
// i371 one canonical TrxID: spaces/hyphens stripped, bKash/Nagad
// uppercased — "abc-1234 5678" and "ABC12345678" are the SAME TrxID
// for duplicate + registry checks, never two payments.
export const normalizeTrx371 = (method: string, trxId: string): string => {
  const s = String(trxId || "").trim().replace(/[\s-]+/g, "");
  return method === "Binance" ? s : s.toUpperCase();
};
export const trxWarn322 = (method: string, trxId: string): boolean => {
  const t = normalizeTrx371(method, trxId);
  return method === "Binance" ? t.length < 8 : !/^[A-Z0-9]{8,12}$/.test(t);
};
export type ReceiptInput322 = { trxId: string; paidAt: string; bdtPaisa: number; fxRate: number;
  method: string; usdCents: number; nameMatch: boolean; accountLast3: string };
export function validateReceipt322(r: ReceiptInput322, ctx: { method: string; account: string }): string[] {
  const errs: string[] = []; // error codes, UI maps to bn/en
  if (!["bKash", "Nagad", "Binance"].includes(r.method)) errs.push("receipt-method322");
  else if (r.method !== ctx.method) errs.push("receipt-method-mismatch322"); // paid rail must be the requested rail
  if (normalizeTrx371(r.method, r.trxId).length < 8 || normalizeTrx371(r.method, r.trxId).length > 80) errs.push("receipt-trxid322"); // i371 normalized
  const at = Date.parse(r.paidAt);
  if (!r.paidAt || Number.isNaN(at) || at > Date.now() + 24 * 3600 * 1000) errs.push("receipt-paidat322");
  if (!Number.isInteger(r.bdtPaisa) || r.bdtPaisa <= 0) errs.push("receipt-bdt322");
  if (!Number.isFinite(r.fxRate) || r.fxRate <= 0 || r.fxRate >= 100000) errs.push("receipt-fx322");
  if (!Number.isInteger(r.usdCents) || r.usdCents <= 0) errs.push("payout-amount-invalid322");
  if (r.nameMatch !== true) errs.push("receipt-namematch322");
  const tail = ctx.account.replace(/\s+/g, "").slice(-3);
  if (!tail || r.accountLast3.trim() !== tail) errs.push("receipt-last3-322");
  return errs;
}
// ৳ echo with lakh grouping (en-IN): ৳1,23,456.50 — display only.
export const bdtEcho322 = (paisa: number): string =>
  "৳" + (Math.max(0, paisa) / 100).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
// Account grouped for reading aloud / copy-check: BD wallet 01XXX-XXX-XXX,
// other digit strings in 4s, email/UID left as-is.
export function groupAccount322(account: string): string {
  const a = account.replace(/\s+/g, "");
  if (/^01[3-9]\d{8}$/.test(a)) return `${a.slice(0, 5)}-${a.slice(5, 8)}-${a.slice(8)}`;
  if (/^\d{7,}$/.test(a)) return a.replace(/(\d{4})(?=\d)/g, "$1-");
  return a;
}
export function maskAccount322(account: string): string { // i322 CSV/history masking
  const a = account.replace(/\s+/g, "");
  if (a.includes("@")) { const [u, d] = a.split("@"); return `${(u || "").slice(0, 1)}•••@${d || ""}`; }
  return a.length <= 3 ? "•••" : `•••${a.slice(-3)}`;
}
export const maskTrx322 = (trxId: string): string =>
  trxId.trim().length <= 4 ? "••••" : `••••${trxId.trim().slice(-4)}`;
// i322-pure-end
// i338-pure-start (1.3 proof verdict + 1.4 payout run; selftest extracts
// centsOf250..i338-pure-end). Pure only: parse/canonicalise/group/CSV.
// Money figures are never invented here — views/amounts/FX stay
// admin-entered; these helpers only read, echo and guard them.
// Counted-views input the owner actually types on a phone: Bangla digits
// (১.৫ লাখ), lakh/crore/hajar words, comma grouping (1,500,000 and
// 15,00,000), M/K suffixes (1.5M). Returns a whole view count or null —
// null is "cannot read this", never silently 0.
export function parseViews338(input: unknown): number | null {
  if (typeof input === "number")
    return Number.isInteger(input) && input >= 0 && input <= 1e12 ? input : null;
  if (typeof input !== "string") return null;
  let s = input.trim()
    .replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d))) // Bangla digits
    .replace(/।/g, ".") // Bangla danda typed as decimal point
    .toLowerCase();
  if (!s) return null;
  s = s.replace(/\s*(views?|ভিউ)\s*$/, "").trim(); // trailing unit word
  const units338: [RegExp, number][] = [
    [/\s*(কোটি|crores?|cr)$/, 1e7],
    [/\s*(লাখ|lakhs?|lacs?)$/, 1e5],
    [/\s*(মিলিয়ন|millions?|m)$/, 1e6],
    [/\s*(হাজার|hajars?|thousands?|k)$/, 1e3],
    [/\s*(বিলিয়ন|billions?|b)$/, 1e9],
  ];
  let mult338 = 1;
  for (const [re, m] of units338) if (re.test(s)) { mult338 = m; s = s.replace(re, "").trim(); break; }
  if (!s || /[^\d.,]/.test(s)) return null; // signs/letters/junk never parse
  if ((s.match(/\./g) || []).length > 1) return null;
  if (s.includes(",")) { // comma grouping must be well-formed, either style
    const [intPart, ...fracParts] = s.split(".");
    if (fracParts.length > 1 || (fracParts[0] !== undefined && !/^\d+$/.test(fracParts[0]))) return null;
    if (!/^\d{1,3}(,\d{2,3})+$/.test(intPart)) return null; // 1,500,000 / 15,00,000 ok; 1,,5 / ,5 / 5, not
    s = intPart.replace(/,/g, "") + (fracParts[0] ? "." + fracParts[0] : "");
  }
  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  const n338 = Number(s) * mult338;
  if (!Number.isFinite(n338) || n338 < 0 || n338 > 1e12) return null;
  const rounded338 = Math.round(n338);
  // 1.5 with no unit is not a view count; 1.5 lakh / 1500000.0 are exact.
  return Math.abs(n338 - rounded338) < 1e-6 ? rounded338 : null;
}
// One-glance echo: 1,500,000 (15 লাখ · 1.5M) — display only.
export function viewsEcho338(views: number): string {
  const v = Math.max(0, Math.floor(Number.isFinite(views) ? views : 0));
  const trim338 = (x: number) => String(Math.round(x * 100) / 100);
  const parts338 = v >= 1e7 ? [`${trim338(v / 1e7)} কোটি`, `${trim338(v / 1e6)}M`]
    : v >= 1e5 ? [`${trim338(v / 1e5)} লাখ`, `${trim338(v / 1e6)}M`]
    : v >= 1e3 ? [`${trim338(v / 1e3)} হাজার`] : [];
  return v.toLocaleString("en-US") + (parts338.length ? ` (${parts338.join(" · ")})` : "");
}
// >3x the promoter's own expected views = stop and re-check the proof
// (warn + confirm in UI, never auto-block: a post can genuinely blow up).
export const viewsOverExpected338 = (views: number, expected: number): boolean =>
  Number.isFinite(views) && Number.isFinite(expected) && expected > 0 && views > expected * 3;
// Canonical proof link for duplicate detection: same post pasted with
// tracking params / www / m. / youtu.be-vs-watch / trailing slash must
// compare equal. Unparseable or non-http(s) links canonicalise to ""
// (never flagged as duplicates of each other).
export function canonicalProofUrl338(raw: unknown): string {
  const s = String(raw || "").trim();
  if (!s) return "";
  let u: URL;
  try { u = new URL(s); } catch { return ""; }
  if (!/^https?:$/.test(u.protocol)) return "";
  let host = u.hostname.toLowerCase().replace(/^(www|m|mobile)\./, "");
  let path = u.pathname.replace(/\/+$/, "") || "/";
  try { path = decodeURIComponent(path); } catch { /* keep raw path */ }
  const params = new URLSearchParams(u.search);
  // YouTube: youtu.be/ID, /watch?v=ID, /shorts/ID, /live/ID, /embed/ID are one post.
  const yt338 = host === "youtu.be" ? path.slice(1).split("/")[0]
    : (host === "youtube.com" || host === "youtube-nocookie.com")
      ? (path === "/watch" ? params.get("v") || ""
        : (path.match(/^\/(?:shorts|live|embed|v)\/([^/]+)/) || [])[1] || "")
      : "";
  if (yt338) return `youtube.com/watch?v=${yt338}`;
  if (host === "youtu.be") host = "youtube.com";
  const drop338 = /^(utm_\w+|fbclid|igsh|igshid|si|feature|ref|ref_src|ref_url|share_id|s|t|_r|_t|checksum|mibextid|rdid|wtsid)$/i;
  const kept338 = [...params.entries()].filter(([k]) => !drop338.test(k))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`).join("&");
  return host + path + (kept338 ? "?" + kept338 : "");
}
// orderId -> other orderIds sharing its canonical proof link (loaded set).
export function duplicateProof338(
  orders: { id: string; proofLink?: string; liveLink?: string }[]):
  Map<string, string[]> {
  const byCanon338 = new Map<string, string[]>();
  for (const o of orders) {
    const c = canonicalProofUrl338(o.liveLink || o.proofLink || "");
    if (!c) continue;
    byCanon338.set(c, [...(byCanon338.get(c) || []), o.id]);
  }
  const out338 = new Map<string, string[]>();
  for (const ids of byCanon338.values())
    if (ids.length > 1) for (const id of ids)
      out338.set(id, ids.filter((x) => x !== id));
  return out338;
}
// 1.4 payout run: pending only, grouped bKash -> Nagad -> Binance (owner
// does one app at a time), oldest first inside a group. Unknown legacy
// methods go last, labelled as-is, never silently dropped.
export const PAYOUT_RUN_ORDER338 = ["bKash", "Nagad", "Binance"];
export type PayoutRunRow338 = { id: string; method: string; status: string;
  createdAt?: string; amountCents?: unknown; amount?: unknown; paidCents322?: unknown };
export function payoutRunGroups338<T extends PayoutRunRow338>(payouts: T[]):
  { method: string; items: T[]; remainingCents: number }[] {
  const pending338 = payouts.filter((p) => payoutStatus98(p.status) === "pending")
    .sort((a, b) => String(a.createdAt || "").localeCompare(String(b.createdAt || ""))
      || a.id.localeCompare(b.id));
  const groups338 = new Map<string, T[]>();
  for (const p of pending338) {
    const m = PAYOUT_RUN_ORDER338.includes(p.method) ? p.method : (p.method || "Unknown");
    groups338.set(m, [...(groups338.get(m) || []), p]);
  }
  const rank338 = (m: string) => { const i = PAYOUT_RUN_ORDER338.indexOf(m); return i < 0 ? 99 : i; };
  return [...groups338.entries()].sort(([a], [b]) => rank338(a) - rank338(b) || a.localeCompare(b))
    .map(([method, items]) => ({ method, items,
      remainingCents: items.reduce((sum, p) => sum + payoutRemainingCents322(p), 0) }));
}
// Spreadsheet formula-injection-safe cell: a holder named "=2+5" or
// " @SUM(...)" must open as text, never execute. Quotes/newlines escaped.
export const csvCell338 = (v: unknown): string => {
  const s = String(v ?? "");
  const guarded338 = /^\s*[=+\-@\t\r|%]/.test(s) ? "'" + s : s;
  return `"${guarded338.replace(/"/g, '""')}"`;
};
export type PayoutCsvRow338 = PayoutRunRow338 & { ownerUid?: string; account: string;
  holderName?: string; receipts322?: { trxId: string; bdtPaisa: number; paidAt: string }[] };
// Masked, filtered payout CSV (1.4): account + TrxID never leave in full,
// filter is status (all|pending|paid|failed) x method (all|bKash|Nagad|
// Binance). Returns the CSV text and how many data rows it carries.
export function payoutCsv338(rows: PayoutCsvRow338[],
  filter: { status?: string; method?: string } = {}): { csv: string; count: number } {
  const kept338 = rows.filter((p) =>
    (!filter.status || filter.status === "all" || payoutStatus98(p.status) === filter.status)
    && (!filter.method || filter.method === "all" || p.method === filter.method));
  const head338 = ["id", "promoterUid", "method", "accountMasked", "holder", "amountUSD",
    "paidUSD", "remainingUSD", "status", "createdAt", "receiptsTrxMasked", "bdtTotal", "lastPaidAt"];
  const body338 = kept338.map((p) => [p.id, p.ownerUid || "", p.method,
    maskAccount322(p.account || ""), p.holderName || "",
    (centsOf250(p) / 100).toFixed(2), (payoutPaidCents322(p) / 100).toFixed(2),
    (payoutRemainingCents322(p) / 100).toFixed(2), p.status, p.createdAt || "",
    (p.receipts322 || []).map((r) => maskTrx322(r.trxId)).join(" "),
    ((p.receipts322 || []).reduce((sum, r) => sum + (r.bdtPaisa || 0), 0) / 100).toFixed(2),
    (p.receipts322 || []).length ? p.receipts322![p.receipts322!.length - 1].paidAt : ""]);
  return { csv: "\uFEFF" + [head338, ...body338].map((r) => r.map(csvCell338).join(",")).join("\n"),
    count: kept338.length }; // BOM: Bengali names open correctly in Excel
}
// Masked run summary for share/copy (1.4): counts + remaining per method,
// no account numbers at all. Figures come from the loaded requests only.
export function payoutRunSummary338(payouts: PayoutRunRow338[],
  doneCount: number, totalCount: number): string {
  const groups338 = payoutRunGroups338(payouts);
  const usd338 = (c: number) => "$" + (c / 100).toFixed(2);
  const lines338 = groups338.map((g) =>
    `${g.method}: ${g.items.length} waiting · ${usd338(g.remainingCents)} remaining`);
  const total338 = groups338.reduce((s, g) => s + g.remainingCents, 0);
  return [`Iftopia payout run — ${doneCount}/${totalCount} done`,
    ...(lines338.length ? lines338 : ["Nothing waiting."]),
    `Total remaining: ${usd338(total338)}`].join("\n");
}
// i338-pure-end
// i339-pure-start (1.2 needs-me-now triage + queue age/SLA + safe bulk;
// selftest extracts centsOf250..i339-pure-end). Pure only. SLA hours are
// an INTERNAL working aim for the owner queue, never a promise shown to
// promoters. Age comes from the record's createdAt; an undated legacy
// record says "age unknown" — an age is never guessed or invented.
export type TriageKind339 = "payout" | "proof" | "application" | "dispute"
  | "ticket" | "verification" | "report" | "contact";
export const TRIAGE_SLA_HOURS339: Record<TriageKind339, number> = {
  dispute: 24, ticket: 24, report: 24, payout: 48, proof: 48,
  contact: 48, application: 72, verification: 72 };
const TRIAGE_WEIGHT339: Record<TriageKind339, number> = {
  dispute: 3, payout: 3, proof: 2, report: 2, ticket: 1.5,
  contact: 1.25, application: 1, verification: 1 };
export type AgeBand339 = "fresh" | "waiting" | "overdue" | "critical" | "unknown";
// Band vs the kind's SLA aim: <½ SLA fresh, <SLA waiting, <2×SLA
// overdue, ≥2×SLA critical. A future stamp (clock skew) is age 0.
export function queueAge339(kind: TriageKind339, createdAt: string | undefined,
  nowMs: number): { ageMs: number | null; band: AgeBand339; slaHours: number } {
  const slaHours = TRIAGE_SLA_HOURS339[kind];
  const at = createdAt ? Date.parse(createdAt) : NaN;
  if (!Number.isFinite(at)) return { ageMs: null, band: "unknown", slaHours };
  const ageMs = Math.max(0, nowMs - at);
  const slaMs = slaHours * 3600e3;
  const band: AgeBand339 = ageMs < slaMs / 2 ? "fresh"
    : ageMs < slaMs ? "waiting" : ageMs < slaMs * 2 ? "overdue" : "critical";
  return { ageMs, band, slaHours };
}
// Compact age: 12m / 5h / 3d 4h / 9d. Unknown stays unknown.
export function ageText339(ageMs: number | null): string {
  if (ageMs === null || !Number.isFinite(ageMs)) return "unknown";
  const mins = Math.floor(Math.max(0, ageMs) / 60e3);
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24), restH = hours % 24;
  return restH ? `${days}d ${restH}h` : `${days}d`;
}
export type TriageRow339 = { kind: TriageKind339; id: string; tab: string;
  title: string; detail: string; status: string; createdAt?: string;
  moneyCents: number | null }; // null = no recorded money figure, never invented
// Age × money score: kind weight × (1 + age hours + money-as-age),
// where recorded money adds 12h per 10× dollars ($9→+12h, $99→+24h,
// $999→+36h). An old small item, a fresh big payout and a $0 ticket
// all surface in a sane order; nothing is buried forever. Undated
// rows score as exactly at their SLA aim: visible, never top.
export function triageScore339(row: TriageRow339, nowMs: number): number {
  const { ageMs, slaHours } = queueAge339(row.kind, row.createdAt, nowMs);
  const ageHours = ageMs === null ? slaHours : ageMs / 3600e3;
  const moneyHours = 12 * Math.log10(1 + Math.max(0, row.moneyCents || 0) / 100);
  return TRIAGE_WEIGHT339[row.kind] * (1 + ageHours + moneyHours);
}
// Deterministic: score desc, then oldest first (undated last), kind, id.
// Non-mutating — the caller's array order is never changed.
export function sortTriage339(rows: TriageRow339[], nowMs: number): TriageRow339[] {
  return [...rows].sort((a, b) => triageScore339(b, nowMs) - triageScore339(a, nowMs)
    || String(a.createdAt || "9999").localeCompare(String(b.createdAt || "9999"))
    || a.kind.localeCompare(b.kind) || a.id.localeCompare(b.id));
}
// Safe bulk allowlist (owner default): verify / shortlist / processing
// ONLY. NEVER bulk mark-paid or record-payment, select, approve-proof,
// reject, mark-failed, suspend, dispute outcome or close — those stay
// one-by-one with their own confirm/reason/receipt sheet.
export const BULK_SAFE339 = ["verify", "shortlist", "processing"] as const;
export type BulkAction339 = (typeof BULK_SAFE339)[number];
export const bulkSafe339 = (action: unknown): action is BulkAction339 =>
  (BULK_SAFE339 as readonly unknown[]).includes(action);
export const BULK_CAP339 = 25; // one bulk run never touches more than this
// Oldest-first display order; undated legacy records go last (their age
// is unknown, not zero), id breaks ties. Non-mutating.
export function oldestFirst339<T extends { createdAt?: string; id?: string }>(items: T[]): T[] {
  return [...items].sort((a, b) =>
    String(a.createdAt || "9999").localeCompare(String(b.createdAt || "9999"))
    || String(a.id || "").localeCompare(String(b.id || "")));
}
// i339-pure-end
// i322 tolerant receipt read: malformed/legacy entries dropped, never crash.



// i345 completeness: every amount/count admin needs, aggregate reads.
export type AdminMoney345 = Record<string, number | null>;
export async function fetchAdminMoney345(): Promise<AdminMoney345> {
  const { db } = await import("@/lib/firebase");
  const fs = await import("firebase/firestore");
  const agg = async (col: string, field: string | null, statuses: string[] | null,
    sumField?: string, extra?: [string, string]): Promise<number | null> => {
    try {
      const cons = [...(field && statuses ? [fs.where(field, "in", statuses)] : []),
        ...(extra ? [fs.where(extra[0], "==", extra[1])] : [])]; // i355 method+status
      const spec: Record<string, unknown> = { n: fs.count() };
      if (sumField) spec.s = fs.sum(sumField);
      const snap = await timeout(fs.getAggregateFromServer(
        fs.query(fs.collection(db, col), ...(cons as never[])) as never, spec as never));
      const d = snap.data() as Record<string, number>;
      return Math.round(sumField ? (d.s || 0) : (d.n || 0)); // i371 no clamp, negative truth shown
    } catch { return null; }
  };
  const pend = ["requested", "processing", "pending", "approved", "scheduled", "in progress", "Requested", "Processing", "Pending", "Approved", "Scheduled", "In progress"]; // i371 variants
  const avail = ["pending payment", "payment pending", "completed", "complete"];
  const entries: [string, Promise<number | null>][] = [
    ["budgetAll", agg("campaigns", null, null, "budgetCents")],
    ["budgetLive", agg("campaigns", "status", ["live"], "budgetCents")],
    ["budgetPaused", agg("campaigns", "status", ["paused"], "budgetCents")],
    ["budgetDraft", agg("campaigns", "status", ["draft"], "budgetCents")],
    ["budgetClosed", agg("campaigns", "status", ["closed", "completed", "cancelled"], "budgetCents")],
    ["campsAll", agg("campaigns", null, null)], ["campsLive", agg("campaigns", "status", ["live"])],
    ["campsDraft", agg("campaigns", "status", ["draft"])], ["campsPaused", agg("campaigns", "status", ["paused"])],
    ["campsClosed", agg("campaigns", "status", ["closed", "completed", "cancelled"])],
    ["funded", agg("campaignFunding", null, null, "amountCents")],
    ["ordersAll", agg("orders", null, null)],
    ["ordersAmount", agg("orders", null, null, "amountCents")],
    ["ordersPaid", agg("orders", null, null, "paidCents311")],
    ["ordersViews", agg("orders", null, null, "countedViews")],
    ["availAmount", agg("orders", "status", avail, "amountCents")],
    ["pendAmount360", agg("orders", "status", ["approved", "proof approved"], "amountCents")],
    ["pendPaid360", agg("orders", "status", ["approved", "proof approved"], "paidCents311")],
    ["availPaid", agg("orders", "status", avail, "paidCents311")],
    ["proofWaiting", agg("orders", "status", ["proof_submitted", "Proof submitted", "submitted", "under review"])],
    ["selectedApps", agg("applications", "status", ["selected"])],
    ["appliedApps", agg("applications", "status", ["applied"])],
    ["rejectedApps", agg("applications", "status", ["rejected"])],
    ["payoutGross", agg("payoutRequests", null, null, "amountCents")],
    ["payoutPaid", agg("payoutRequests", null, null, "paidCents322")],
    ["payoutPendingGross", agg("payoutRequests", "status", pend, "amountCents")],
    ["payoutPendingPaid", agg("payoutRequests", "status", pend, "paidCents322")],
    ["payoutFailed", agg("payoutRequests", "status", ["failed", "returned", "rejected", "cancelled", "canceled", "failure", "declined", "Failed", "Returned", "Rejected", "Cancelled", "Canceled"])],
    ["payoutFailedGross", agg("payoutRequests", "status", ["failed", "returned", "rejected", "cancelled", "canceled", "failure", "declined", "Failed", "Returned", "Rejected", "Cancelled", "Canceled"], "amountCents")],
    ["payoutFailedPaid", agg("payoutRequests", "status", ["failed", "returned", "rejected", "cancelled", "canceled", "failure", "declined", "Failed", "Returned", "Rejected", "Cancelled", "Canceled"], "paidCents322")], // i368 sent part of failed
    ["bkashPaid", agg("payoutRequests", "method", ["bKash"], "paidCents322")], // i368 method paid USD
    ["nagadPaid", agg("payoutRequests", "method", ["Nagad"], "paidCents322")],
    ["binancePaid", agg("payoutRequests", "method", ["Binance"], "paidCents322")],
    ["payoutPaidCount", agg("payoutRequests", "status", ["paid"])],
    ["bkashPendingGross", agg("payoutRequests", "status", pend, "amountCents", ["method", "bKash"])],
    ["bkashPendingPaid", agg("payoutRequests", "status", pend, "paidCents322", ["method", "bKash"])],
    ["bkashGross", agg("payoutRequests", "method", ["bKash"], "amountCents")],
    ["nagadPendingGross", agg("payoutRequests", "status", pend, "amountCents", ["method", "Nagad"])],
    ["nagadPendingPaid", agg("payoutRequests", "status", pend, "paidCents322", ["method", "Nagad"])],
    ["nagadGross", agg("payoutRequests", "method", ["Nagad"], "amountCents")],
    ["binancePendingGross", agg("payoutRequests", "status", pend, "amountCents", ["method", "Binance"])],
    ["binancePendingPaid", agg("payoutRequests", "status", pend, "paidCents322", ["method", "Binance"])],
    ["binanceGross", agg("payoutRequests", "method", ["Binance"], "amountCents")],
    ["verified", agg("creators", "verified", [true] as never)],
    ["publicVisible", agg("creators", "publicVisible", [true] as never)],
    ["suspended", agg("users", "suspended", [true] as never)],
  ];
  const vals = await Promise.all(entries.map(([, v]) => v));
  const out: AdminMoney345 = {};
  entries.forEach(([k], i) => { out[k] = vals[i]; });
  const sub = (a: string, b: string) => out[a] !== null && out[b] !== null ? out[a]! - out[b]! : null; // i371 no clamp
  out.available = sub("availAmount", "availPaid"); // gross, INCL. reserved slice
  out.pendingApproved = sub("pendAmount360", "pendPaid360"); // i360 approved, not available
  out.owedTotal = out.available !== null && out.pendingApproved !== null
    ? out.available + out.pendingApproved : null; // i360 = liability Σ owed
  out.reserved = sub("payoutPendingGross", "payoutPendingPaid");
  out.availableUnrequested = out.available !== null && out.reserved !== null
    ? out.available - out.reserved : null; // i360 negative = over-reserved, shown
  out.ordersRemaining = sub("ordersAmount", "ordersPaid");
  out.payoutRemaining = sub("payoutPendingGross", "payoutPendingPaid"); // i355 failed/paid never counted remaining
  out.payoutFailedReturned = sub("payoutFailedGross", "payoutFailedPaid"); // i368 remainder returned to balance
  out.bkashPending = sub("bkashPendingGross", "bkashPendingPaid");
  out.nagadPending = sub("nagadPendingGross", "nagadPendingPaid");
  out.binancePending = sub("binancePendingGross", "binancePendingPaid");
  out.coverage = out.funded !== null && out.owedTotal !== null && out.payoutPaid !== null
    ? out.funded - out.payoutPaid - out.owedTotal : null; // i371 coverage = funded - already paid - owed
  return out;
}

// i343 (2.2) backup: bounded 500/collection, admin-read only rules.
// i368: every admin-relevant collection is included (contact, reviews,
// notifications, siteConfig, ledger, TrxID registry, admin notes, mail
// queue); one collection failing (e.g. rules not yet published) never
// kills the whole backup — it is named in `failed`, counts per
// collection ride along, truncation stays explicit.
export async function exportAdminBackup343(): Promise<{ at: string; truncated: string[];
  failed: string[]; counts: Record<string, number>; data: Record<string, unknown[]> }> {
  const { db } = await import("@/lib/firebase");
  const fs = await import("firebase/firestore");
  const cols = ["campaigns", "applications", "orders", "payoutRequests", "creators", "users",
    "tickets", "disputes", "reports", "auditLogs", "campaignFunding", "promoterAdmin341",
    "contactMessages", "reviews", "notifications", "siteConfig", "payoutLedger353",
    "payoutTrxIds353", "adminNotes", "mailQueue343"]; // i368 missing collections added
  const data: Record<string, unknown[]> = {}; const truncated: string[] = [];
  const failed: string[] = []; const counts: Record<string, number> = {};
  for (const col of cols) {
    try {
      const snap = await timeout(fs.getDocs(fs.query(fs.collection(db, col), fs.limit(501))));
      if (snap.size > 500) truncated.push(col);
      data[col] = snap.docs.slice(0, 500).map((d) => ({ id: d.id, ...d.data() }));
      counts[col] = data[col].length;
    } catch { failed.push(col); data[col] = []; counts[col] = 0; } // i368 named, never silent
  }
  return { at: new Date().toISOString(), truncated, failed, counts, data };
}
// i343 (2.2) reconciliation over loaded rows: paid vs paidCents vs held.
export function reconcile343(payouts: { status?: unknown; amountCents?: unknown; amount?: unknown; paidCents322?: unknown }[],
  orders: { status: string; amountCents?: number; paidCents311?: number }[]) {
  const gross = payouts.reduce((a, p) => a + centsOf250(p), 0);
  const paid = payouts.reduce((a, p) => a + payoutPaidCents322(p), 0);
  const held = payouts.reduce((a, p) => a + payoutHeldCents322(p), 0);
  const orderPaid = orders.reduce((a, o) => a + (o.paidCents311 || 0), 0);
  return { gross, paid, held, orderPaid, drift: paid - orderPaid };
}
// i368 audit CSV: header row + csvCell338 escaping/formula guard on
// every cell (detail text with commas/quotes/newlines can never break
// columns or execute as a spreadsheet formula).
export function auditCsv368(rows: { when?: string; actor?: string; action: string;
  target: string; detail?: string }[]): string {
  const head368 = ["when", "actor", "action", "target", "detail"];
  const body368 = rows.map((e) => [e.when || "", e.actor || "", e.action, e.target, e.detail || ""]);
  return "\uFEFF" + [head368, ...body368].map((r) => r.map(csvCell338).join(",")).join("\n");
}
// i368 announcement target probe: is this signed-in promoter verified?
// One creators read, only when a verified-only banner is live.
export async function fetchMyVerified368(uid: string): Promise<boolean> {
  try {
    const { db } = await import("@/lib/firebase");
    const { doc, getDoc } = await import("firebase/firestore");
    const snap = await timeout(getDoc(doc(db, "creators", uid)), 4000);
    return snap.exists() && snap.data().verified === true;
  } catch { return false; } // unknown = not shown, never guessed verified
}
// i343 (2.7) money-moment email hook: queue only, sending OFF until
// owner provider/domain exists. Never blocks a money action.
export async function queueMoneyEmail343(kind: string, uid: string, detail: string) {
  const { db } = await import("@/lib/firebase");
  const { collection, addDoc, serverTimestamp } = await import("firebase/firestore");
  await timeout(addDoc(collection(db, "mailQueue343"),
    { kind: kind.slice(0, 40), uid, detail: detail.slice(0, 500), status: "queued-off343",
      createdAt: serverTimestamp() }), 8000);
}

// i342 (1.8) support macros (labels only in UI) + contact->ticket.
export const SUPPORT_MACROS342 = [
  "ধন্যবাদ! আমরা দেখছি, শীঘ্রই জানাচ্ছি। / Thanks, checking now.",
  "Proof link-টা আবার পাঠান। / Please resend the proof link.",
  "Payout queue-তে আছে। / Your payout is in the queue.",
  "Payment method নম্বরটা মিলিয়ে জানান। / Please confirm your wallet number.",
] as const;
export async function contactToTicket342(m: { id: string; topic: string; message: string; senderUid: string }) {
  // i371 guest contact has no account: a ticket owned by "guest" is an
  // orphan nobody can read/reply to — block it, email reply only.
  if (!m.senderUid || m.senderUid === "guest") throw new Error("contact-guest371");
  const subject = (m.topic || "Contact").trim().slice(0, 119) || "Contact";
  const body = m.message.trim().slice(0, 4000);
  if (!body) throw new Error("empty-ticket");
  const { db } = await import("@/lib/firebase");
  const { doc, getDoc, setDoc, serverTimestamp } = await import("firebase/firestore");
  const id = `ct-${m.id}`.slice(0, 200); // i371 deterministic: retry never duplicates
  const ref = doc(db, "tickets", id);
  const existing = await timeout(getDoc(ref));
  if (!existing.exists())
    await timeout(setDoc(ref, { subject, category: "contact", body,
      ownerUid: m.senderUid, status: "open", replies: [],
      createdAt: serverTimestamp(), updatedAt: serverTimestamp() }));
  await setContactStatus308(m.id, "closed");
  return id;
}
// i341 (1.5) Promoter 360 duplicate signals: warn-only, never
// auto-suspend. Canonical channel/wallet identity across loaded users.
export const canonicalChannel341 = (raw: unknown): string => {
  const t = String(raw || "").trim().toLowerCase()
    .replace(/^https?:\/\//, "").replace(/^www\./, "")
    .replace(/[?#].*$/, "").replace(/\/+$/, "");
  return t.length >= 4 ? t : "";
};
export function duplicateFlags341(users: { uid: string; socials?: Record<string, string>;
  walletNums324?: Record<string, string> }[]): Map<string, string[]> {
  const seen = new Map<string, string[]>(); const out = new Map<string, string[]>();
  const push = (key: string, uid: string, label: string) => {
    const prev = seen.get(key) || [];
    if (prev.length && !prev.includes(uid)) {
      for (const other of [...prev, uid]) {
        const cur = out.get(other) || [];
        if (!cur.includes(label)) out.set(other, [...cur, label]);
      }
    }
    if (!prev.includes(uid)) seen.set(key, [...prev, uid]);
  };
  for (const u of users) {
    for (const [k, v] of Object.entries(u.socials || {})) {
      const c = canonicalChannel341(v);
      if (c) push("ch:" + c, u.uid, `⚠️ Same channel (${k})`);
    }
    for (const [k, v] of Object.entries(u.walletNums324 || {})) {
      const n = String(v || "").replace(/[^0-9a-z]/gi, "").toLowerCase();
      if (n.length >= 6) push("wal:" + k + ":" + n, u.uid, `⚠️ Same ${k} destination`);
    }
  }
  return out;
}
export type Promoter360_341 = { applications: { id: string; status: string; campaignId: string; createdAt?: string }[];
  orders: { id: string; status: string; amountCents: number; countedViews: number; createdAt?: string; paidCents311: number }[]; // i368
  payouts: { id: string; status: string; amountCents: number; method: string; createdAt?: string;
    paidCents322: number; bdtPaisa: number }[]; // i368 paid-so-far + BDT receipts
  disputes: { id: string; status: string; createdAt?: string }[];
  tickets: { id: string; status: string; subject: string; createdAt?: string }[];
  admin: { ownershipCode341: string; ownershipVerified341: boolean; strikes341: number;
    lastWarning341: string; suspendReason341: string; payoutHold343: boolean; reservePct343: number } | null };
// i341 (1.5) bounded 360: 20 newest per collection, admin-only doc.
export async function fetchPromoter360_341(uid: string): Promise<Promoter360_341> {
  const { db } = await import("@/lib/firebase");
  const fs = await import("firebase/firestore");
  const q = async (col: string, field: string) => {
    // i371 newest 20 by createdAt desc (composite indexes in repo);
    // until indexes publish, fall back to unordered + client sort.
    try {
      const snap = await timeout(fs.getDocs(fs.query(fs.collection(db, col),
        fs.where(field, "==", uid), fs.orderBy("createdAt", "desc"), fs.limit(20))));
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) } as Record<string, unknown> & { id: string }));
    } catch {
      const snap = await timeout(fs.getDocs(fs.query(fs.collection(db, col),
        fs.where(field, "==", uid), fs.limit(20))));
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) } as Record<string, unknown> & { id: string }));
    }
  };
  const [apps, orders, payouts, disputes, tickets, adm] = await Promise.all([
    q("applications", "creatorUid"), q("orders", "creatorUid"),
    q("payoutRequests", "ownerUid"), q("disputes", "raisedBy"),
    q("tickets", "ownerUid"),
    timeout(fs.getDoc(fs.doc(db, "promoterAdmin341", uid))).catch(() => null),
  ]);
  const byNew = <T extends { createdAt?: string }>(x: T[]) =>
    x.sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
  const ad = adm && adm.exists() ? adm.data() : null;
  return {
    applications: byNew(apps.map((d) => ({ id: d.id, status: String(d.status || ""),
      campaignId: String(d.campaignId || ""), createdAt: isoOf311(d.createdAt) || undefined }))),
    orders: byNew(orders.map((d) => ({ id: d.id, status: String(d.status || ""),
      amountCents: centsOf250(d as { amountCents?: unknown; amount?: unknown }), countedViews: Number(d.countedViews) || 0,
      paidCents311: Number.isInteger(d.paidCents311) ? Math.max(0, Number(d.paidCents311)) : 0, // i368
      createdAt: isoOf311(d.createdAt) || undefined }))),
    payouts: byNew(payouts.map((d) => ({ id: d.id, status: String(d.status || ""),
      amountCents: centsOf250(d as { amountCents?: unknown; amount?: unknown }), method: String(d.method || ""),
      paidCents322: payoutPaidCents322(d as never), // i368 partials count as paid-so-far
      bdtPaisa: mapReceipts322(d.receipts322).reduce((a, r) => a + r.bdtPaisa, 0), // i368
      createdAt: isoOf311(d.createdAt) || undefined }))),
    disputes: byNew(disputes.map((d) => ({ id: d.id, status: String(d.status || ""),
      createdAt: isoOf311(d.createdAt) || undefined }))),
    tickets: byNew(tickets.map((d) => ({ id: d.id, status: String(d.status || ""),
      subject: String(d.subject || ""), createdAt: isoOf311(d.createdAt) || undefined }))),
    admin: ad ? { ownershipCode341: String(ad.ownershipCode341 || ""),
      ownershipVerified341: ad.ownershipVerified341 === true,
      strikes341: Number.isInteger(ad.strikes341) ? Number(ad.strikes341) : 0,
      lastWarning341: String(ad.lastWarning341 || ""),
      suspendReason341: String(ad.suspendReason341 || ""), payoutHold343: ad.payoutHold343 === true, reservePct343: Number(ad.reservePct343) || 0 } : null,
  };
}
export async function setPromoterAdmin341(uid: string, patch: Record<string, unknown>) {
  const { db } = await import("@/lib/firebase");
  const { doc, setDoc, serverTimestamp } = await import("firebase/firestore");
  await timeout(setDoc(doc(db, "promoterAdmin341", uid),
    { uid, ...patch, updatedAt: serverTimestamp() }, { merge: true }), 8000);
}
// i353 admin syncs the payout ledger anchor from recomputed truth.
export async function syncPayoutLedger353(uid: string) {
  const { db } = await import("@/lib/firebase");
  const fs = await import("firebase/firestore");
  const [oSnap, pSnap] = await Promise.all([
    timeout(fs.getDocs(fs.query(fs.collection(db, "orders"), fs.where("creatorUid", "==", uid), fs.limit(1000)))),
    timeout(fs.getDocs(fs.query(fs.collection(db, "payoutRequests"), fs.where("ownerUid", "==", uid), fs.limit(1000))))]);
  if (oSnap.size >= 1000 || pSnap.size >= 1000) throw new Error("payout-integrity-unverifiable324");
  const integ = payoutIntegrity324({ orders: oSnap.docs.map((x) => x.data()),
    payouts: pSnap.docs.map((x) => x.data()) });
  await timeout(fs.setDoc(fs.doc(db, "payoutLedger353", uid), { uid,
    grossCents353: integ.recomputedGrossCents, heldCents353: integ.heldCents,
    updatedAt: fs.serverTimestamp() }, { merge: true }), 8000);
  return integ;
}
export const newOwnershipCode341 = (): string =>
  "IFT-" + Math.random().toString(36).slice(2, 8).toUpperCase();
// i341 (1.6) recount case: separate from dispute, never freezes money.
// Stored on order (admin-write path); graduated fake-view outcome label.
export const RECOUNT_OUTCOMES341 = ["recount-ok", "views-adjusted", "fake-views-warning", "fake-views-strike"] as const;
export async function setRecount341(orderId: string, status: string, note: string) {
  if (!["open", ...RECOUNT_OUTCOMES341].includes(status)) throw new Error("recount-status-invalid341");
  const { db } = await import("@/lib/firebase");
  const { doc, updateDoc, serverTimestamp } = await import("firebase/firestore");
  await timeout(updateDoc(doc(db, "orders", orderId),
    { recount341: { status, note: note.slice(0, 500), at: new Date().toISOString() },
      updatedAt: serverTimestamp() }), 8000);
}

export const mapReceipts322 = (v: unknown): PayoutReceipt322[] =>
  (Array.isArray(v) ? v : []).filter((r): r is Record<string, unknown> => !!r && typeof r === "object")
    .map((r) => ({ trxId: String(r.trxId || ""), paidAt: String(r.paidAt || ""),
      bdtPaisa: Number.isInteger(r.bdtPaisa) ? Number(r.bdtPaisa) : 0,
      fxRate: Number.isFinite(Number(r.fxRate)) ? Number(r.fxRate) : 0,
      method: String(r.method || ""), usdCents: Number.isInteger(r.usdCents) ? Number(r.usdCents) : 0,
      nameMatch: r.nameMatch === true, accountLast3: String(r.accountLast3 || "") }))
    .filter((r) => r.trxId && r.usdCents > 0);
// i324-pure-start (0.1 integrity + 0.2 proof freeze + 0.5 wallet cooling
// + 2.3 owner-only admin + kill switch; selftest extracts this block).
// Client-declared gross is DEAD: gross/held/available are always
// recomputed from the promoter's own orders + payout docs. A declared
// snapshot above the recomputed gross, a reservation counter that does
// not equal recomputed held, or a remainder above recomputed available
// is a hard mismatch — Mark Paid blocks, NO override (owner default).
export const WALLET_COOLING_MS324 = 48 * 3600 * 1000; // i324 (0.5) 48h
export type KillSwitch324 = { applies: boolean; withdraws: boolean; payouts: boolean };
export const normaliseKillSwitch324 = (v: unknown): KillSwitch324 => {
  const d = (v && typeof v === "object") ? v as Record<string, unknown> : {};
  return { applies: d.applies === true, withdraws: d.withdraws === true, payouts: d.payouts === true };
};
// i324 (2.3) sole admin identity: verified owner Gmail ONLY. A
// Firestore role="admin" field grants nothing anywhere any more.
export const isOwnerAdmin324 = (email: unknown, verified: unknown): boolean =>
  verified === true && String(email || "").trim().toLowerCase() === "mdmahuu811@gmail.com";
export function walletCooling324(input: { changedAtMs?: number | null; firstAtMs?: number | null;
  changeCount?: number | null; nowMs: number }):
  { cooling: boolean; firstWallet: boolean; ageMs: number | null; remainingMs: number } {
  const changed = typeof input.changedAtMs === "number" && Number.isFinite(input.changedAtMs)
    ? input.changedAtMs : null;
  if (changed === null) return { cooling: false, firstWallet: false, ageMs: null, remainingMs: 0 };
  // First-ever wallet is exempt (owner default): change #1, or the
  // first stamp is the change stamp (legacy docs without a counter).
  const firstWallet = typeof input.changeCount === "number" && Number.isFinite(input.changeCount)
    ? input.changeCount <= 1
    : typeof input.firstAtMs === "number" && Number.isFinite(input.firstAtMs)
      && changed <= input.firstAtMs + 1000;
  const ageMs = Math.max(0, input.nowMs - changed); // future stamp = age 0, still cooling
  const cooling = !firstWallet && ageMs < WALLET_COOLING_MS324;
  return { cooling, firstWallet, ageMs, remainingMs: cooling ? WALLET_COOLING_MS324 - ageMs : 0 };
}
// i324 (0.2) proof freezes once money is decided: approved onward,
// dispute included (evidence). Revision-requested reopens it.
export function proofFrozen324(status: string): boolean {
  const v = String(status || "").trim().toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ");
  return ["approved", "proof approved", "pending payment", "payment pending", "paid",
    "payment sent", "payout sent", "completed", "complete"].includes(v) || v.includes("disput");
}
export type ProofVersion324 = { link: string; screenshot: string; at: string; by: string };
export const mapProofVersions324 = (v: unknown): ProofVersion324[] =>
  (Array.isArray(v) ? v : []).filter((x): x is Record<string, unknown> => !!x && typeof x === "object")
    .map((x) => ({ link: String(x.link || "").slice(0, 500), screenshot: String(x.screenshot || "").slice(0, 500),
      at: String(x.at || "").slice(0, 40), by: String(x.by || "").slice(0, 80) }))
    .filter((x) => x.link || x.screenshot).slice(-20); // i324 tolerant read, capped
export function appendProofVersion324(prev: unknown, v: ProofVersion324): ProofVersion324[] {
  const list = mapProofVersions324(prev);
  const clean: ProofVersion324 = { link: v.link.trim().slice(0, 500),
    screenshot: v.screenshot.trim().slice(0, 500), at: v.at.slice(0, 40), by: v.by.slice(0, 80) };
  if (!clean.link && !clean.screenshot) return list;
  const last = list[list.length - 1];
  if (last && last.link === clean.link && last.screenshot === clean.screenshot) return list; // resubmit same = no new version
  return [...list, clean].slice(-20);
}
// i324 wallet identity compare: any destination/holder change counts.
export function walletRecordChanged324(prev: Record<string, string>, next: Record<string, string>): boolean {
  const keys = new Set([...Object.keys(prev), ...Object.keys(next)]);
  for (const k of keys) if ((prev[k] || "") !== (next[k] || "")) return true;
  return false;
}
export type PayoutIntegrity324 = { declaredGrossCents: number | null; recomputedGrossCents: number;
  heldCents: number; availableCents: number; counterCents: number | null;
  counterDriftCents: number | null; mismatch: boolean; reasons: string[] };
export function payoutIntegrity324(input: { declaredGrossCents?: unknown; counterCents?: unknown;
  orders: { status?: unknown; amountCents?: unknown; amount?: unknown }[];
  payouts: { status?: unknown; amountCents?: unknown; amount?: unknown; paidCents322?: unknown }[];
  thisRemainingCents?: number }): PayoutIntegrity324 {
  // Available gross mirrors orderMoneyState311 "available" exactly.
  const availStatus324 = ["completed", "complete", "pending payment", "payment pending",
    "paid", "payment sent", "payout sent"];
  const recomputedGrossCents = input.orders
    .filter((o) => availStatus324.includes(String(o.status || "").trim().toLowerCase()
      .replace(/[_-]+/g, " ").replace(/\s+/g, " ")))
    .reduce((s, o) => s + centsOf250(o as never), 0);
  const heldCents = input.payouts.reduce((s, p) => s + payoutHeldCents322(p as never), 0);
  const thisRemaining = Number.isInteger(input.thisRemainingCents)
    ? Math.max(0, Number(input.thisRemainingCents)) : 0;
  const availableCents = Math.max(0, recomputedGrossCents - heldCents + thisRemaining);
  const declaredGrossCents = Number.isInteger(input.declaredGrossCents)
    ? Math.max(0, Number(input.declaredGrossCents)) : null;
  const counterCents = Number.isInteger(input.counterCents)
    ? Math.max(0, Number(input.counterCents)) : null;
  const reasons: string[] = [];
  if (declaredGrossCents !== null && declaredGrossCents > recomputedGrossCents)
    reasons.push("declared-gross324"); // snapshot claims more gross than orders prove
  if (counterCents !== null && counterCents !== heldCents)
    reasons.push("counter-drift324"); // reservation counter inflated/deflated vs payout docs
  if (thisRemaining > availableCents) reasons.push("remaining-exceeds-available324");
  return { declaredGrossCents, recomputedGrossCents, heldCents, availableCents, counterCents,
    counterDriftCents: counterCents === null ? null : counterCents - heldCents,
    mismatch: reasons.length > 0, reasons };
}
// i324-pure-end
// i329-pure-start (0.9 ordered paginated queues + read budget, 0.10
// money-UX safety; selftest extracts this block). Pure only: badge
// truth, webview detect, URL tab/item parse, page merge, read model.
export const ADMIN_PAGE_SIZE329 = 50; // i329 (0.9) 50/page, cursor
// i329 (0.10) status colour truth: exact tokens, never substring traps
// ("unpaid" is NOT paid-green, dispute is NOT grey, failed/suspended
// are red). Icon + text always together (colour-blind safe).
export type AdminBadge329 = { cls: "green" | "amber" | "red" | "blue" | "gray"; icon: string };
export function adminStatusBadge329(status: string): AdminBadge329 {
  const v = String(status || "").trim().toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ");
  if (v.includes("disput")) return { cls: "red", icon: "⚖️" };
  if (["failed", "failure", "suspended", "rejected", "declined", "cancelled", "canceled",
       "expired", "withdrawn", "returned", "refunded", "blocked"].includes(v))
    return { cls: "red", icon: "⛔" };
  if (["paid", "payment sent", "payout sent", "approved", "proof approved", "verified",
       "selected", "completed", "complete", "live", "funded", "public", "resolved promoter",
       "action taken", "answered"].includes(v)) return { cls: "green", icon: "✔" };
  if (["proof submitted", "submitted", "under review", "review", "shortlisted"].includes(v))
    return { cls: "blue", icon: "🔎" };
  if (["unpaid", "pending payment", "payment pending", "pending", "pending review",
       "appeal pending", "requested", "processing", "scheduled", "in progress", "applied",
       "open", "revision requested", "revision", "not funded", "appeal"].includes(v))
    return { cls: "amber", icon: "⏳" };
  if (["draft", "paused", "closed", "hidden", "dismissed", "resolved closed"].includes(v))
    return { cls: "gray", icon: "🗄" };
  return { cls: "gray", icon: "•" };
}
// i329 (0.10) in-app webviews (Facebook/Instagram/Line/TikTok/Android
// WebView) break Google sign-in + downloads: banner says open in Chrome.
export function isWebviewUa329(ua: string): boolean {
  const s = String(ua || "");
  return /FBAN|FBAV|FB_IAB|Instagram|Line\/|MicroMessenger|TikTok|musical_ly|Snapchat|Twitter|; wv\)|WebView/i.test(s);
}
// i329 (0.10) ?tab=&item= deep link parse: unknown tab falls back to
// overview, item is a bounded doc-id-ish token only.
export function adminUrlState329(search: string, tabs: readonly string[]):
  { tab: string; item: string } {
  const p = new URLSearchParams(String(search || "").replace(/^\?/, ""));
  const tab = p.get("tab") || "";
  const item = (p.get("item") || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 140);
  return { tab: tabs.includes(tab) ? tab : "overview", item };
}
// i329 (0.9) append a page without duplicates (status can change
// between pages; the same doc must never render twice / double-pay UI).
export function mergeAdminPage329<T>(existing: T[], next: T[], key: (x: T) => string): T[] {
  const seen = new Set(existing.map(key));
  return [...existing, ...next.filter((x) => !seen.has(key(x)))];
}
// i329 (0.9) read-budget model: worst-case document reads for one
// refresh of a tab (page = 50; hasMore from the count query, no probe
// doc; supporting lookups capped, counts = 1 aggregation read each).
// Target: every tab ≤150,
// overview (counts only) ≤30. Today before i329: ~2,618 (all queues).
export const ADMIN_READ_MODEL329: Record<string, number> = {
  overview: 15 + 3 + 1 + 1 + 6, // counts + health + announcement + kill + i334 liability aggregates
  payouts: 50 + 30 + 50 + 2, // +1 count query per queue // page + promoter lookups (cap) + orders page for integrity display
  orders: 50 + 50 + 20 + 1, // page + adminNotes for page + campaign lookups (cap)
  applications: 50 + 30 + 20 + 1, // page + promoter lookups + campaign lookups (caps)
  campaigns: 50 + 50 + 2, // page + applications page; i334 funding lookup reads only records that exist
  promoters: 50 + 50 + 50, // verification + promoters + users merge; totals from counts, no extra count query
  support: 50 + 50 + 2, // tickets page + contact page
  more: 50 + 50 + 2, // disputes + reports first; reviews/audit/deletions lazy on open
};
export const ADMIN_READ_BUDGET329 = 150;
// i329-pure-end
// i334-pure-start (Phase 1.1 liability board + brand money record;
// selftest extracts this block). Pure only: funded truth derived from
// the recorded brand money vs budget (never the bare boolean alone),
// record validation, and liability sums with NO double counting:
// reserved (payout requested, unpaid remainder) is a slice of the
// available gross, so available-unrequested = gross - reserved.
export type FundedRecord334 = { amountCents: number; receivedDate: string;
  method: string; reference: string };
export type FundedState334 = "unfunded" | "partial" | "funded" | "legacy" | "unknown";
export function fundedTruth334(input: { budgetCents?: unknown; fundedFlag?: unknown;
  record?: FundedRecord334 | null; recordKnown?: boolean }):
  { state: FundedState334; recordedCents: number; budgetCents: number;
    shortfallCents: number; pct: number | null } {
  const budgetCents = Number.isInteger(input.budgetCents)
    ? Math.max(0, Number(input.budgetCents)) : 0;
  if (input.recordKnown === false) // funding doc unreadable (rules pending)
    return { state: "unknown", recordedCents: 0, budgetCents,
      shortfallCents: budgetCents, pct: null };
  const recordedCents = input.record && Number.isInteger(input.record.amountCents)
    ? Math.max(0, input.record.amountCents) : 0;
  if (recordedCents > 0) {
    const state: FundedState334 = budgetCents > 0 && recordedCents < budgetCents
      ? "partial" : "funded";
    return { state, recordedCents, budgetCents,
      shortfallCents: Math.max(0, budgetCents - recordedCents),
      pct: budgetCents > 0 ? Math.min(999, Math.round(recordedCents * 1000 / budgetCents) / 10) : null };
  }
  // No money record: a bare legacy funded=true is labelled legacy,
  // never presented as recorded brand money.
  return { state: input.fundedFlag === true ? "legacy" : "unfunded",
    recordedCents: 0, budgetCents, shortfallCents: budgetCents,
    pct: budgetCents > 0 ? 0 : null };
}
// Record validation (client mirror of firestore.rules campaignFunding).
// amount 0 + all-empty = clear the record. amount > 0 needs a real
// received date (not future, Asia/Dhaka today passed in) + method.
export function validateFundedRecord334(r: { amountCents: number;
  receivedDate: string; method: string; reference: string }, todayDhaka: string): string[] {
  const errs: string[] = [];
  const date = String(r.receivedDate || "").slice(0, 10);
  const method = String(r.method || "").trim(), reference = String(r.reference || "").trim();
  if (!Number.isInteger(r.amountCents) || r.amountCents < 0 || r.amountCents > 1000000000)
    errs.push("funded-amount334");
  if (r.amountCents === 0 && (date || method || reference)) errs.push("funded-amount334");
  if (r.amountCents > 0) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)
        || new Date(date + "T00:00:00Z").toISOString().slice(0, 10) !== date
        || date > todayDhaka) errs.push("funded-date334");
    if (method.length < 2) errs.push("funded-method334");
  }
  if (method.length > 60) errs.push("funded-method334");
  if (reference.length > 120) errs.push("funded-reference334");
  return [...new Set(errs)];
}
export type Liability334 = { availableCents: number; pendingCents: number;
  reservedCents: number; disputedCents: number | null; totalOwedCents: number;
  overReservedCents: number };
export function liability334(input: { availableGrossCents: number;
  pendingCents: number; reservedCents: number; disputedCents?: number | null }): Liability334 {
  // i371 NO clamp: negative remainder = corrupt/over-paid data, shown
  // as-is (money308 renders -$), never silently floored to $0.
  const gross = Math.round(input.availableGrossCents) || 0;
  const pendingCents = Math.round(input.pendingCents) || 0;
  const reservedCents = Math.round(input.reservedCents) || 0;
  const disputedCents = input.disputedCents === null || input.disputedCents === undefined
    ? null : Math.round(input.disputedCents) || 0; // i371 unknown stays null, never fake $0
  const availableCents = gross - reservedCents; // unrequested slice (negative = over-reserved)
  return { availableCents, pendingCents, reservedCents, disputedCents,
    // disputed is money at stake, NOT owed yet: excluded from the total.
    totalOwedCents: availableCents + pendingCents + reservedCents,
    overReservedCents: Math.max(0, reservedCents - gross) }; // data inconsistency, shown not hidden
}
// Same sums from loaded admin docs (orders + payouts). Available =
// pending-payment/completed remainder (amount - paidCents311); pending
// = approved-not-available remainder; reserved = pending/unknown
// payout requests' unpaid remainder; paid/failed/excluded never owed.
export function liabilityFromDocs334(
  orders: { status?: unknown; amountCents?: unknown; amount?: unknown; paidCents311?: unknown }[],
  payouts: { status?: unknown; amountCents?: unknown; amount?: unknown; paidCents322?: unknown }[]):
  Liability334 & { counts: { available: number; pending: number; reserved: number; disputed: number } } {
  let gross = 0, pending = 0, disputed = 0;
  const counts = { available: 0, pending: 0, reserved: 0, disputed: 0 };
  for (const o of orders) {
    const st = orderMoneyState311(String(o.status || ""));
    const paid311 = Number.isInteger(o.paidCents311) ? Math.max(0, Number(o.paidCents311)) : 0;
    const rest = Math.max(0, centsOf250(o as never) - paid311);
    if (orderMoneyState98(String(o.status || "")) === "available") { gross += rest; counts.available++; }
    else if (st === "pending") { pending += rest; counts.pending++; }
    else if (st === "disputed") { disputed += rest; counts.disputed++; }
  }
  let reserved = 0;
  for (const p of payouts) {
    const st = payoutStatus98(String(p.status || ""));
    if (st === "pending" || st === "unknown") { reserved += payoutRemainingCents322(p as never); counts.reserved++; }
  }
  return { ...liability334({ availableGrossCents: gross, pendingCents: pending,
    reservedCents: reserved, disputedCents: disputed }), counts };
}
// i334-pure-end
// i329 (0.9) ordered cursor pagination engine for every admin queue:
// orderBy createdAt (oldest first = FIFO), 50/page, actionable segment
// first where statuses are canonical (a pending payout can never hide
// past the cap behind paid history), count-query total for
// "showing n of total", hasMore without a probe doc when total known.
// Fallbacks stay honest and hide nothing: composite index not yet
// published -> unordered cursor page + indexPending329 flag; legacy
// docs without createdAt (total > ordered total) -> unordered cursor
// page + legacy329 flag. Load more always reaches every doc.
export type AdminCursor329 = { seg: number; snap: unknown; seen: string[];
  mode: "ordered" | "unordered"; total: number | null;
  indexPending329?: boolean; legacy329?: boolean };
export type AdminPage329<T> = { items: T[]; cursor: AdminCursor329 | null;
  hasMore: boolean; total: number | null; indexPending329?: boolean;
  legacy329?: boolean; truncated311?: boolean };
type AdminQueueCfg329<T> = { col: string; totalHint?: number | null;
  baseWhere?: [string, string, unknown][];
  actionable?: { field: string; values: string[] };
  dir?: "asc" | "desc";
  map: (id: string, d: Record<string, unknown>) => T;
  key: (x: T) => string; sort?: (a: T, b: T) => number };
async function adminPage329<T>(cfg: AdminQueueCfg329<T>,
  cursorIn?: AdminCursor329 | null): Promise<AdminPage329<T>> {
  const { db } = await import("@/lib/firebase");
  const fs = await import("firebase/firestore");
  const dir = cfg.dir || "asc";
  const baseCons = () => (cfg.baseWhere || []).map(([f, op, v]) =>
    fs.where(f, op as never, v as never));
  const countOf = async (cons: unknown[]): Promise<number | null> => {
    try { const s = await timeout(fs.getCountFromServer(
      fs.query(fs.collection(db, cfg.col), ...(cons as never[]))));
      return s.data().count; } catch { return null; } };
  let total = cursorIn ? cursorIn.total
    : cfg.totalHint !== undefined ? cfg.totalHint : await countOf(baseCons());
  let mode: "ordered" | "unordered" = cursorIn?.mode || "ordered";
  let legacy329 = !!cursorIn?.legacy329;
  let indexPending329 = !!cursorIn?.indexPending329;
  const seen = new Set(cursorIn?.seen || []);
  let seg = cursorIn?.seg ?? (cfg.actionable ? 0 : 1);
  let snap: unknown = cursorIn?.snap ?? null;
  const items: T[] = [];
  let exhausted = false, probeMore = false;
  const fetchSeg = async (want: number) => {
    const cons: unknown[] = [...baseCons()];
    if (mode === "ordered") {
      if (cfg.actionable && seg === 0)
        cons.push(fs.where(cfg.actionable.field, "in", cfg.actionable.values));
      if (cfg.actionable && seg === 1) { // not-in is an inequality:
        cons.push(fs.where(cfg.actionable.field, "not-in", cfg.actionable.values));
        cons.push(fs.orderBy(cfg.actionable.field)); // first orderBy = inequality field
      }
      cons.push(fs.orderBy("createdAt", dir));
    }
    if (snap) cons.push(fs.startAfter(snap as never));
    cons.push(fs.limit(want + (total === null ? 1 : 0))); // probe only if total unknown
    const s = await timeout(fs.getDocs(
      fs.query(fs.collection(db, cfg.col), ...(cons as never[]))));
    return s.docs;
  };
  for (let round = 0; round < 8 && items.length < ADMIN_PAGE_SIZE329 && !exhausted; round++) {
    const want = ADMIN_PAGE_SIZE329 - items.length;
    let docs;
    try { docs = await fetchSeg(want); }
    catch (e) {
      const code = String((e as { code?: string })?.code || (e as Error)?.message || "");
      if (mode === "ordered" && /failed-precondition|index/i.test(code)) {
        // Composite index not published yet: unordered cursor page,
        // nothing hidden, UI flags it. Restart scan; dedupe vs seen.
        mode = "unordered"; indexPending329 = true; seg = 9; snap = null; continue;
      }
      throw e;
    }
    const fetched = docs.length;
    if (total === null && fetched > want) { probeMore = true; docs = docs.slice(0, want); }
    for (const d of docs) {
      const item = cfg.map(d.id, d.data() as Record<string, unknown>);
      if (!seen.has(cfg.key(item))) { seen.add(cfg.key(item)); items.push(item); }
    }
    if (docs.length) snap = docs[docs.length - 1];
    const segDone = fetched < want + (total === null ? 1 : 0);
    if (segDone) {
      if (mode === "ordered" && cfg.actionable && seg === 0) { seg = 1; snap = null; }
      else if (mode === "ordered" && total !== null && seen.size < total) {
        // Legacy docs without createdAt/status are invisible to the
        // ordered segments: rescan unordered (dedupe vs seen) so
        // nothing hides. Flagged honestly in the UI.
        mode = "unordered"; legacy329 = true; seg = 9; snap = null;
      } else exhausted = true;
    }
  }
  if (cfg.sort) items.sort(cfg.sort);
  const loadedCount = seen.size;
  if (exhausted && total !== null && loadedCount < total) legacy329 = true; // status/date-less legacy docs exist
  const hasMore = probeMore || !exhausted;
  return { items, total, hasMore, indexPending329, legacy329,
    truncated311: hasMore, // i313 compat: truncated queues never hard-block
    cursor: hasMore ? { seg, snap, seen: [...seen], mode, total,
      indexPending329, legacy329 } : null };
}
// i329 (0.9) KPI + tab-badge counts via aggregation queries (1 read
// each), never by loading queues. Money sums are recorded-figure sums
// (amountCents / paidCents322); a failed query is null -> UI shows
// "—", never a fake zero.
export type AdminCounts329 = { promoters: number | null; liveCamps: number | null;
  draftCamps: number | null; pendingApps: number | null; pendingProofs: number | null;
  pendingPayouts: number | null; pendingPayoutCents: number | null;
  paidCents: number | null; openTickets: number | null; openContact: number | null;
  openDisputes: number | null; openReports: number | null;
  pendingVerify: number | null; deletions: number | null };
export async function fetchAdminCounts329(): Promise<AdminCounts329> {
  const { db } = await import("@/lib/firebase");
  const fs = await import("firebase/firestore");
  const cnt = async (col: string, cons: unknown[] = []): Promise<number | null> => {
    try { const s = await timeout(fs.getCountFromServer(
      fs.query(fs.collection(db, col), ...(cons as never[]))));
      return s.data().count; } catch { return null; } };
  const pendingStatus329 = ["requested", "processing", "pending", "approved", "scheduled", "in progress", "Requested", "Processing", "Pending", "Approved", "Scheduled", "In progress"]; // i371
  const agg = async (): Promise<{ pending: number | null; paid: number | null }> => {
    try {
      const [p, paid] = await Promise.all([
        timeout(fs.getAggregateFromServer(fs.query(fs.collection(db, "payoutRequests"),
          fs.where("status", "in", pendingStatus329)),
          { amt: fs.sum("amountCents"), paidPart: fs.sum("paidCents322") })),
        timeout(fs.getAggregateFromServer(fs.collection(db, "payoutRequests"),
          { paidPart: fs.sum("paidCents322") })),
      ]);
      return { pending: (p.data().amt || 0) - (p.data().paidPart || 0), // i371 no clamp
        paid: paid.data().paidPart || 0 };
    } catch { return { pending: null, paid: null }; } };
  const [promoters, liveCamps, draftCamps, pendingApps, pendingProofs,
    pendingPayouts, openTickets, openContact, openDisputes, openReports,
    pendingVerify, deletions, sums] = await Promise.all([
    cnt("creators"), cnt("campaigns", [fs.where("status", "==", "live")]),
    cnt("campaigns", [fs.where("status", "==", "draft")]),
    cnt("applications", [fs.where("status", "==", "applied")]),
    cnt("orders", [fs.where("status", "in",
      ["proof_submitted", "Proof submitted", "submitted", "under review"])]),
    cnt("payoutRequests", [fs.where("status", "in", pendingStatus329)]),
    cnt("tickets", [fs.where("status", "==", "open")]),
    cnt("contactMessages", [fs.where("status", "==", "open")]),
    cnt("disputes", [fs.where("status", "==", "open")]),
    cnt("reports", [fs.where("status", "in", ["open", "under-review"])]),
    cnt("creators", [fs.where("verificationStatus", "in", ["pending", "appeal_pending"])]),
    cnt("users", [fs.where("deletionRequest.status", "==", "requested")]),
    agg(),
  ]);
  return { promoters, liveCamps, draftCamps, pendingApps, pendingProofs,
    pendingPayouts, pendingPayoutCents: sums.pending, paidCents: sums.paid,
    openTickets, openContact, openDisputes, openReports, pendingVerify, deletions };
}
// i339 (1.2) needs-me-now triage feed: the OLDEST actionable items of
// every waiting queue, bounded (≤58 docs + ≤6 dispute orders) so
// Overview stays inside the 0.9 read budget — never whole queues.
// Money is recorded figures only (payout remainder, order/dispute
// amount); queues with no recorded figure carry null, never a guess.
// A queue whose composite index is not published yet falls back to an
// unordered bounded read flagged approximate; a failed queue is named
// in `failed`, never shown as empty. Undated legacy records cannot
// join an ordered read — they stay visible in their own tab (the UI
// says so) and the count badges still include them.
export type AdminTriage339 = { rows: TriageRow339[]; failed: string[];
  approximate: boolean };
export async function fetchAdminTriage339(): Promise<AdminTriage339> {
  const { db } = await import("@/lib/firebase");
  const fs = await import("firebase/firestore");
  let approximate = false;
  type Cfg339 = { label: string; col: string; field: string;
    values: string[]; limit: number;
    map: (id: string, d: Record<string, unknown>) => TriageRow339 };
  const cfgs339: Cfg339[] = [
    { label: "payouts", col: "payoutRequests", field: "status",
      values: ["requested", "processing", "pending", "approved", "scheduled", "in progress"], // i371
      limit: 12, map: (id, d) => { const p = mapPayout329(id, d); return {
        kind: "payout", id, tab: "payouts", title: `${p.method || "Payout"} payout`,
        detail: p.holderName || "holder name not recorded",
        status: p.status, createdAt: p.createdAt,
        moneyCents: payoutRemainingCents322(p) }; } },
    { label: "proofs", col: "orders", field: "status",
      values: ["proof_submitted", "Proof submitted", "submitted", "under review"],
      limit: 8, map: (id, d) => { const o = mapOrder(id, d, true);
        const cents = centsOf250(o); return {
        kind: "proof", id, tab: "orders",
        title: o.campaignTitle || o.title || "Order",
        detail: `${o.withName || "promoter"}${o.countedViews
          ? ` · counted views ${o.countedViews.toLocaleString("en-US")}` : ""}`,
        status: o.status, createdAt: o.createdAt,
        moneyCents: cents > 0 ? cents : null }; } },
    { label: "applications", col: "applications", field: "status",
      values: ["applied"], limit: 8, map: (id, d) => { const a = mapApp(id, d); return {
        kind: "application", id, tab: "applications",
        title: a.creatorName || "Promoter", detail: a.campaignTitle
          + (a.expectedViews ? ` · expected views ${a.expectedViews}` : "")
          + (a.shortlisted308 ? " · ⭐ shortlisted" : ""),
        status: a.status, createdAt: a.createdAt, moneyCents: null }; } },
    { label: "disputes", col: "disputes", field: "status",
      values: ["open"], limit: 6, map: (id, d) => { const x = mapDispute329(id, d); return {
        kind: "dispute", id, tab: "more", title: x.reason || "Dispute",
        detail: x.detail.slice(0, 120), status: x.status,
        createdAt: x.createdAt, moneyCents: null }; } },
    { label: "tickets", col: "tickets", field: "status",
      values: ["open"], limit: 6, map: (id, d) => { const t = mapTicket(id, d); return {
        kind: "ticket", id, tab: "support", title: t.subject,
        detail: t.category, status: t.status, createdAt: t.createdAt,
        moneyCents: null }; } },
    { label: "verification", col: "creators", field: "verificationStatus",
      values: ["pending", "appeal_pending"], limit: 6,
      map: (id, d) => { const u = mapPending329(id, d); return {
        kind: "verification", id, tab: "promoters", title: u.name,
        detail: `@${u.username} · ${u.category} · ${u.location}`,
        status: u.status, createdAt: u.createdAt, moneyCents: null }; } },
    { label: "reports", col: "reports", field: "status",
      values: ["open", "under-review"], limit: 6,
      map: (id, d) => { const r = mapReport(id, d); return {
        kind: "report", id, tab: "more", title: r.reason || "Report",
        detail: (r.targetName || r.targetId)
          + (r.urgency && r.urgency !== "normal" ? ` · ⚠️ ${r.urgency}` : "")
          + (r.freezeRequested ? " · ❄ freeze requested" : ""),
        status: r.status, createdAt: r.createdAt, moneyCents: null }; } },
    { label: "contact inbox", col: "contactMessages", field: "status",
      values: ["open"], limit: 6, map: (id, d) => ({
        kind: "contact", id, tab: "support",
        title: String(d.topic || "Contact message"), detail: "contact inbox",
        status: String(d.status || "open"),
        createdAt: isoOf311(d.createdAt) || undefined, moneyCents: null }) },
  ];
  const run339 = async (cfg: Cfg339): Promise<TriageRow339[]> => {
    const base339 = () => fs.query(fs.collection(db, cfg.col),
      fs.where(cfg.field, "in", cfg.values));
    try {
      const snap = await timeout(fs.getDocs(fs.query(base339(),
        fs.orderBy("createdAt", "asc"), fs.limit(cfg.limit))));
      return snap.docs.map((x) => cfg.map(x.id, x.data() as Record<string, unknown>));
    } catch (e) {
      const code = String((e as { code?: string })?.code
        || (e as Error)?.message || "");
      if (!/failed-precondition|index/i.test(code)) throw e;
      approximate = true; // index publish pending: bounded, flagged, nothing hidden
      const snap = await timeout(fs.getDocs(fs.query(base339(), fs.limit(cfg.limit))));
      return snap.docs.map((x) => cfg.map(x.id, x.data() as Record<string, unknown>));
    }
  };
  const settled339 = await Promise.allSettled(cfgs339.map(run339));
  const rows: TriageRow339[] = [], failed: string[] = [];
  settled339.forEach((r, i) => {
    if (r.status === "fulfilled") rows.push(...r.value);
    else failed.push(cfgs339[i].label);
  });
  // Dispute money at stake = its order's recorded amount (≤6 reads);
  // failure leaves null ("unknown"), never a guessed figure.
  const disputeIds339 = rows.filter((r) => r.kind === "dispute").map((r) => r.id);
  if (disputeIds339.length) {
    try {
      const disputeDocs339 = await fetchDocsByIds329("disputes", disputeIds339, 6);
      const orderIds339 = [...disputeDocs339.values()]
        .map((d) => String(d.orderId || "")).filter(Boolean);
      const orders339 = await fetchAdminOrdersByIds329(orderIds339);
      const byOrder339 = new Map(orders339.map((o) => [o.id, centsOf250(o)]));
      for (const row of rows) if (row.kind === "dispute") {
        const oid = String(disputeDocs339.get(row.id)?.orderId || "");
        const cents = byOrder339.get(oid);
        if (cents !== undefined && cents > 0) row.moneyCents = cents;
      }
    } catch { /* money stays unknown; the dispute row itself still shows */ }
  }
  return { rows, failed, approximate };
}
// i334 (1.1) save/clear the brand money record + sync the public
// funded flag from record-vs-budget truth, audit in the SAME tx
// (flip and every record change). Clearing (amount 0, all empty)
// deletes the record and un-funds. Rules-not-published surfaces as
// funded-record-rules-pending334, never a silent half-save claim.
export async function saveCampaignFunding334(adminUid: string, campaignId: string,
  rec: FundedRecord334, nonce334: string):
  Promise<{ state: FundedState334; recordedCents: number; flipped: boolean }> {
  const errs = validateFundedRecord334(rec, todayDhaka314());
  if (errs.length) throw new Error(errs[0]);
  const { db } = await import("@/lib/firebase");
  const { doc, runTransaction, serverTimestamp } = await import("firebase/firestore");
  let out = { state: "unfunded" as FundedState334, recordedCents: 0, flipped: false };
  try {
    await timeout(runTransaction(db, async (tx) => {
      const campSnap = await tx.get(doc(db, "campaigns", campaignId));
      if (!campSnap.exists()) throw new Error("campaign-not-found");
      const camp = campSnap.data();
      const budgetCents = Number.isInteger(camp.budgetCents) ? Math.max(0, Number(camp.budgetCents))
        : Math.round(Math.max(0, Number(camp.budget) || 0) * 100);
      const truth = fundedTruth334({ budgetCents, fundedFlag: camp.funded,
        record: rec.amountCents > 0 ? rec : null, recordKnown: true });
      const newFunded = truth.state === "funded"; // partial/legacy never public-funded
      const flipped = (camp.funded === true) !== newFunded;
      if (rec.amountCents > 0)
        tx.set(doc(db, "campaignFunding", campaignId), { campaignId,
          amountCents: rec.amountCents, receivedDate: rec.receivedDate.slice(0, 10),
          method: rec.method.trim().slice(0, 60), reference: rec.reference.trim().slice(0, 120),
          updatedBy: String(adminUid || "admin").slice(0, 128), updatedAt: serverTimestamp() });
      else tx.delete(doc(db, "campaignFunding", campaignId));
      if (flipped) tx.update(doc(db, "campaigns", campaignId),
        { funded: newFunded, updatedAt: serverTimestamp() });
      tx.set(doc(db, "auditLogs", `audit-funded334-${hash311(campaignId + "|" + nonce334)}`),
        { actorUid: adminUid, actor: "admin",
          action: flipped ? "campaign.funded-flip334" : "campaign.funded-record334",
          target: campaignId,
          detail: `state ${truth.state} recorded ${rec.amountCents}c budget ${budgetCents}c`
            + (rec.amountCents > 0 ? ` ${rec.method.trim().slice(0, 60)} ${rec.receivedDate.slice(0, 10)}` : " cleared"),
          createdAt: serverTimestamp() }); // i334 reference stays out of audit detail
      out = { state: truth.state, recordedCents: rec.amountCents, flipped };
    }), 8000);
  } catch (e) {
    if (isPermissionDenied315(e)) throw new Error("funded-record-rules-pending334");
    throw e;
  }
  return out;
}
// i334 (1.1) liability board figures via aggregation sums (1 read
// each, true totals — not the loaded page). Recorded-cents fields
// only: legacy amount-only docs are excluded and the UI says so.
// Any failed aggregate is null -> tile shows "—", never fake zero.
export type LiabilityBoard334 = { liability: Liability334 | null;
  availableGrossCents: number | null; fundedRecordedCents: number | null;
  fundedRecords: number | null; liveBudgetCents: number | null;
  coverageCents: number | null };
export async function fetchLiability334(): Promise<LiabilityBoard334> {
  const { db } = await import("@/lib/firebase");
  const fs = await import("firebase/firestore");
  // i362: ONE sum field per aggregate query. Two sums in one query
  // (amountCents + paidCents311/322) needs a composite index carrying
  // status+both sum fields, never published — aggregates failed and
  // the board showed "—" even after single-field indexes went live.
  const aggOne = async (col: string, statuses: string[] | null,
    field: string): Promise<number | null> => {
    try {
      const q = statuses
        ? fs.query(fs.collection(db, col), fs.where("status", "in", statuses))
        : fs.collection(db, col);
      const s = await timeout(fs.getAggregateFromServer(q as never,
        { v362: fs.sum(field) } as never));
      const d = s.data() as Record<string, number>;
      return Math.round(d.v362 || 0); // i371 no clamp
    } catch { return null; } };
  const agg = async (col: string, statuses: string[] | null,
    fields: string[]): Promise<Record<string, number> | null> => {
    const vals = await Promise.all(fields.map((f) => aggOne(col, statuses, f)));
    if (vals.some((v) => v === null)) return null;
    const out: Record<string, number> = {};
    fields.forEach((f, i) => { out[f] = vals[i] as number; });
    if (!statuses) {
      try {
        const s = await timeout(fs.getAggregateFromServer(
          fs.collection(db, col) as never, { n334: fs.count() } as never));
        out.n334 = Math.max(0, Math.round((s.data() as Record<string, number>).n334 || 0));
      } catch { return null; }
    }
    return out; };
  const [avail, pend, disp, reserved, funded, liveBudget, paidOut371] = await Promise.all([
    agg("orders", ["pending payment", "payment pending", "completed", "complete"],
      ["amountCents", "paidCents311"]),
    agg("orders", ["approved", "proof approved"], ["amountCents", "paidCents311"]),
    agg("orders", ["Dispute open", "disputed", "Dispute"], ["amountCents", "paidCents311"]),
    agg("payoutRequests", ["requested", "processing", "pending", "approved", "scheduled", "in progress", "Requested", "Processing", "Pending", "Approved", "Scheduled", "In progress"],
      ["amountCents", "paidCents322"]), // i371 in-progress variants reserved too
    agg("campaignFunding", null, ["amountCents"]),
    agg("campaigns", ["live", "paused"], ["budgetCents"]),
    agg("payoutRequests", null, ["paidCents322"]), // i371 already-paid for coverage
  ]);
  const gross = avail ? avail.amountCents - avail.paidCents311 : null; // i371 no clamp
  const liability = gross !== null && pend && reserved
    ? liability334({ availableGrossCents: gross,
        pendingCents: pend.amountCents - pend.paidCents311,
        reservedCents: reserved.amountCents - reserved.paidCents322,
        disputedCents: disp ? disp.amountCents - disp.paidCents311 : null }) // i371 disputed unknown = null
    : null;
  const fundedRecordedCents = funded ? funded.amountCents : null;
  return { liability, availableGrossCents: gross, fundedRecordedCents,
    fundedRecords: funded ? funded.n334 : null,
    liveBudgetCents: liveBudget ? liveBudget.budgetCents : null,
    coverageCents: liability && fundedRecordedCents !== null && paidOut371
      ? fundedRecordedCents - paidOut371.paidCents322 - liability.totalOwedCents : null }; // i371 funded-paid-owed
}
// i329 (0.10) unconfirmed-action recheck: exactly 1 document read.
export async function fetchAdminDoc329(col: string, id: string):
  Promise<{ exists: boolean; status: string; updatedAt: string }> {
  const { db } = await import("@/lib/firebase");
  const { doc, getDoc } = await import("firebase/firestore");
  const snap = await timeout(getDoc(doc(db, col, id)));
  if (!snap.exists()) return { exists: false, status: "", updatedAt: "" };
  const d = snap.data() as Record<string, unknown>;
  return { exists: true, status: String(d.status || d.verificationStatus || "—"),
    updatedAt: isoOf311(d.updatedAt) || isoOf311(d.createdAt) || "" };
}
// i329 (0.9) targeted supporting lookups by id (documentId in-chunks,
// reads = docs that exist), capped so a tab refresh stays in budget.
async function fetchDocsByIds329(col: string, ids: string[], cap: number):
  Promise<Map<string, Record<string, unknown>>> {
  const out = new Map<string, Record<string, unknown>>();
  const uniq = [...new Set(ids.filter(Boolean))].slice(0, cap);
  if (!uniq.length) return out;
  const { db } = await import("@/lib/firebase");
  const fs = await import("firebase/firestore");
  for (let i = 0; i < uniq.length; i += 30) {
    const s = await timeout(fs.getDocs(fs.query(fs.collection(db, col),
      fs.where(fs.documentId(), "in", uniq.slice(i, i + 30)))));
    s.docs.forEach((d) => out.set(d.id, d.data() as Record<string, unknown>));
  }
  return out;
}
// Iteration 98 stale-vs-zero: a failed load is NOT an empty account.
export async function fetchMyApplications98(uid: string): Promise<{ items: AppDoc[]; ok: boolean; truncated?: boolean }> {
  try {
    const { db } = await import("@/lib/firebase");
    const { collection, getDocs, query, where, limit } = await import("firebase/firestore");
    const snap = await timeout(getDocs(query(collection(db, "applications"), where("creatorUid", "==", uid), limit(100))));
    return { items: dedupeApps236(snap.docs.map((x) => mapApp(x.id, x.data()))), ok: true, truncated: snap.size >= 100 }; // i232 truncation honest
  } catch { return { items: [], ok: false }; }
}
export async function fetchMyOrders98(uid: string): Promise<{ items: OrderDoc[]; ok: boolean; truncated?: boolean }> {
  try { // i236 creatorUid only
    const { db } = await import("@/lib/firebase");
    const { collection, getDocs, query, where, limit } = await import("firebase/firestore");
    const snap = await timeout(getDocs(query(collection(db, "orders"), where("creatorUid", "==", uid), limit(500))));
    return { items: snap.docs.map((x) => mapOrder(x.id, x.data())), ok: true, truncated: snap.size >= 500 };
  } catch { return { items: [], ok: false }; }
}
// Iteration 98 atomic/idempotent payout reservation: deterministic doc
// id from a per-open request key — double click / retry creates ONE doc.
export async function createPayoutDocIdempotent98(uid: string, key: string, f: Record<string, unknown>):
  Promise<{ id: string; existed: boolean; doc?: PayoutDoc }> {
  // i324 (0.1) client-declared gross is DEAD: caller gross/held fields
  // are ignored for every decision. ONE transaction re-reads the
  // promoter's orders + payout docs + user doc + kill switch and
  // recomputes gross/held/available fresh (payoutIntegrity324), so a
  // forged amount, inflated counter or double-withdraw cannot pass:
  // amount must fit recomputed available, and the reservation counter
  // is rewritten to the exact recomputed held + amount (self-healing,
  // never inflatable). Canonical money is integer amountCents ONLY.
  // i324 (0.5) suspended promoters cannot withdraw; a wallet changed
  // <48h ago (first-ever wallet exempt) cools the withdraw; the
  // destination must match the saved wallet for that method.
  const { validDest150, holderOk150, normDest150, sanitizeWallet177 } = await import("@/lib/wallet150");
  const method234 = String(f.method || "");
  const amountCents234 = Number.isInteger(f.amountCents) ? Number(f.amountCents)
    : Math.round(Number(f.amount) * 100);
  const account234 = normDest150(method234, String(f.account || ""));
  if (!["bKash", "Nagad", "Binance"].includes(method234) || !Number.isInteger(amountCents234) || amountCents234 <= 0
      || !validDest150(method234, account234)
      || (method234 !== "Binance" && !holderOk150(f.holderName))
      || !/^[A-Za-z0-9_-]{16,80}$/.test(key))
    throw new Error("invalid-payout-request");
  const { db } = await import("@/lib/firebase");
  const { doc, runTransaction, serverTimestamp, collection, query, where, limit } =
    await import("firebase/firestore");
  const id = `pay-${uid}-${key}`; // i250 never truncate: rules bind id to uid+key exactly
  if (!/^[A-Za-z0-9_-]+$/.test(uid) || id.length > 200) throw new Error("invalid-payout-request");
  const ref = doc(db, "payoutRequests", id);
  const userRef = doc(db, "users", uid);
  let existedDoc: PayoutDoc | undefined;
  await timeout(runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    if (snap.exists()) { const d = snap.data();
      if (d.amountCents !== amountCents234 || d.method !== method234 || d.account !== account234 || d.ownerUid !== uid
          || (d.holderName || "") !== (typeof f.holderName === "string" ? f.holderName.slice(0, 80) : "")
          || (d.reference || "") !== (typeof f.reference === "string" ? f.reference.slice(0, 40) : ""))
        throw new Error("payout-idempotency-mismatch"); // i239 same key, different payload (gross is recomputed, never caller-bound)
      const ca = d.createdAt as { toDate?: () => Date } | string | undefined;
      const cents234 = Number.isInteger(d.amountCents) ? Number(d.amountCents) : Math.round(Number(d.amount || 0) * 100);
      existedDoc = { id, amount: cents234 / 100, amountCents: cents234, method: String(d.method || ""),
        account: String(d.account || ""), status: String(d.status || "requested"),
        createdAt: typeof ca === "string" ? ca : ca?.toDate ? ca.toDate().toISOString() : undefined,
        reference: typeof d.reference === "string" ? d.reference : undefined,
        holderName: typeof d.holderName === "string" ? d.holderName : undefined,
        grossCents234: Number.isInteger(d.grossCents234) ? Number(d.grossCents234) : undefined };
      return; }
    // i324 ALL reads before ANY write, all fresh inside the transaction.
    const uSnap = await tx.get(userRef);
    const ledgerSnap353 = await tx.get(doc(db, "payoutLedger353", uid)); // i353 admin-anchored gross
    const killSnap324 = await tx.get(doc(db, "siteConfig", "killSwitch324"));
    const txGet324 = tx.get as unknown as (q: unknown) =>
      Promise<{ docs: { id: string; data: () => Record<string, unknown> }[]; size: number }>;
    const oSnap324 = await txGet324(query(collection(db, "orders"), where("creatorUid", "==", uid), limit(1000)));
    const pSnap324 = await txGet324(query(collection(db, "payoutRequests"), where("ownerUid", "==", uid), limit(1000)));
    if (oSnap324.size >= 1000 || pSnap324.size >= 1000)
      throw new Error("payout-integrity-unverifiable324"); // truncated ledger is never spendable
    const u324 = uSnap.exists() ? uSnap.data() : {};
    if (u324.suspended === true) throw new Error("promoter-suspended-withdraw324"); // i324 (0.5)
    if (killSnap324.exists() && normaliseKillSwitch324(killSnap324.data()).withdraws)
      throw new Error("kill-switch-withdraw324"); // i324 (2.3) owner paused withdraws
    const tsMs324 = (v: unknown): number | null => {
      const t = v as { toMillis?: () => number } | string | undefined;
      if (typeof t === "string") { const n = Date.parse(t); return Number.isNaN(n) ? null : n; }
      try { return t?.toMillis ? t.toMillis() : null; } catch { return null; } };
    const cooling324 = walletCooling324({ changedAtMs: tsMs324(u324.walletChangedAt324),
      firstAtMs: tsMs324(u324.walletFirstAt324),
      changeCount: Number.isInteger(u324.walletChangeCount324) ? Number(u324.walletChangeCount324) : null,
      nowMs: Date.now() });
    if (cooling324.cooling) throw new Error("wallet-cooling324"); // i324 (0.5) 48h, first wallet exempt
    const saved324 = sanitizeWallet177(u324.payoutWallet177);
    const savedNum324 = saved324.nums[method234] || "";
    if (savedNum324 && normDest150(method234, savedNum324) !== account234)
      throw new Error("wallet-account-mismatch324"); // drain guard: pay only the saved wallet
    const integrity324 = payoutIntegrity324({
      orders: oSnap324.docs.map((x) => x.data()), payouts: pSnap324.docs.map((x) => x.data()) });
    if (amountCents234 > integrity324.availableCents)
      throw new Error("insufficient-available"); // i324 recomputed available is the only truth
    if (!ledgerSnap353.exists()) throw new Error("payout-ledger-not-seeded353"); // i353 admin syncs ledger first
    const ledger353 = ledgerSnap353.data();
    const ledgerGross353 = Number.isInteger(ledger353.grossCents353) ? Number(ledger353.grossCents353) : -1;
    const ledgerHeld353 = Number.isInteger(ledger353.heldCents353) ? Number(ledger353.heldCents353) : -1;
    if (ledgerGross353 < 0 || ledgerHeld353 < 0 || amountCents234 > ledgerGross353 - ledgerHeld353)
      throw new Error("insufficient-available"); // i353 ledger ceiling binds withdraw
    tx.set(ref, { amountCents: amountCents234, method: method234, account: account234,
      ...(typeof f.holderName === "string" && f.holderName ? { holderName: f.holderName.slice(0, 80) } : {}),
      ...(typeof f.reference === "string" && f.reference ? { reference: f.reference.slice(0, 40) } : {}),
      ownerUid: uid, status: "requested", idempotencyKey: key,
      grossCents234: ledgerGross353, // i353 admin-anchored ledger gross (rules equality)
      createdAt: serverTimestamp() });
    const counterBefore353 = Number.isInteger(u324.payoutReservedCents234) ? Number(u324.payoutReservedCents234) : integrity324.heldCents;
    tx.set(userRef, { payoutReservedCents234: counterBefore353 + amountCents234 },
      { merge: true }); // i353 exact increase (rules-bound)
    tx.set(doc(db, "payoutLedger353", uid),
      { heldCents353: ledgerHeld353 + amountCents234, updatedAt: serverTimestamp() }, { merge: true }); // i353
  }), 8000);
  return existedDoc ? { id, existed: true, doc: existedDoc } : { id, existed: false };
}
// i322 (0.3+0.4) THE only way money is marked sent: a receipt (TrxID +
// paidAt + BDT + FX snapshot + method + name-match + last-3 re-entry) is
// mandatory, paidCents322 accumulates, status flips to paid ONLY when
// cumulative == gross, remainder stays payable. Allocation to orders is
// for the delta only, in the same transaction.
export async function recordPayoutPayment322(id: string, input: ReceiptInput322,
  opts324?: { walletOverrideReason324?: string }) {
  // i324 (0.1) integrity mismatch = hard block, NO override exists.
  // i324 (0.5) wallet cooling blocks unless the owner overrides with a
  // written reason, audited in the SAME transaction. Suspended owner
  // and kill-switch payouts pause also block recording a payment.
  const { auth, db } = await import("@/lib/firebase");
  const { doc, runTransaction, serverTimestamp, collection, query, where, limit } = await import("firebase/firestore");
  const ref = doc(db, "payoutRequests", id);
  const receipt: PayoutReceipt322 = { trxId: normalizeTrx371(input.method, input.trxId), paidAt: input.paidAt, // i371 canonical stored
    bdtPaisa: input.bdtPaisa, fxRate: input.fxRate, method: input.method,
    usdCents: input.usdCents, nameMatch: input.nameMatch === true, accountLast3: input.accountLast3.trim() }; // i353 true tick stored
  try {
    await timeout(runTransaction(db, async (tx) => {
      const snap = await tx.get(ref); if (!snap.exists()) throw new Error("payout-not-found");
      const d = snap.data();
      const holdSnap343 = d.ownerUid ? await tx.get(doc(db, "promoterAdmin341", String(d.ownerUid))) : null; // i353 fail-closed
      if (holdSnap343?.exists() && holdSnap343.data().payoutHold343 === true)
        throw new Error("payout-hold343"); // i343 (2.4) admin hold blocks payment
      const st371 = payoutStatus98(String(d.status || "")); // i371 legacy variants too
      if (st371 === "paid") throw new Error("payout-terminal-paid268"); // completed/success/sent
      if (st371 === "failed") throw new Error("payout-terminal-failed309"); // failure/declined/...
      const errs = validateReceipt322(receipt, { method: String(d.method || ""), account: String(d.account || "") });
      if (errs.length) throw new Error(errs[0]);
      const gross = centsOf250(d);
      const already = payoutPaidCents322(d as never);
      const plan = planPartialPay322(gross, already, receipt.usdCents); // overpay / full-after-partial impossible
      const oldReceipts = Array.isArray(d.receipts322) ? (d.receipts322 as PayoutReceipt322[]) : [];
      if (oldReceipts.some((r) => normalizeTrx371(String(d.method || ""), String(r?.trxId || "")) === receipt.trxId)) // i371
        throw new Error("payout-duplicate-trxid322"); // retry after timeout never double-allocates
      if (oldReceipts.length >= 20) throw new Error("payout-receipts-full322");
      const owner = typeof d.ownerUid === "string" ? d.ownerUid : "";
      if (!owner) throw new Error("payout-allocation-stale");
      // i324 ALL reads before ANY write: orders + payouts + user + kill.
      const txGet324 = tx.get as unknown as (q: unknown) =>
        Promise<{ docs: { id: string; data: () => Record<string, unknown> }[]; size: number }>;
      const oSnap = await txGet324(query(collection(db, "orders"), where("creatorUid", "==", owner), limit(1000)));
      const pSnap324 = await txGet324(query(collection(db, "payoutRequests"), where("ownerUid", "==", owner), limit(1000)));
      const uSnap324 = await tx.get(doc(db, "users", owner));
      const killSnap324 = await tx.get(doc(db, "siteConfig", "killSwitch324"));
      const trxKey353 = String(d.method || "") + "-" + hash311(normalizeTrx371(String(d.method || ""), receipt.trxId).toLowerCase()); // i371
      const trxSnap353 = await tx.get(doc(db, "payoutTrxIds353", trxKey353)); // i353 global TrxID uniqueness
      if (trxSnap353.exists() && String(trxSnap353.data().payoutId || "") !== id)
        throw new Error("payout-duplicate-trxid322");
      if (oSnap.size >= 1000 || pSnap324.size >= 1000)
        throw new Error("payout-integrity-unverifiable324"); // truncated ledger never pays
      if (killSnap324.exists() && normaliseKillSwitch324(killSnap324.data()).payouts)
        throw new Error("kill-switch-payouts324"); // i324 (2.3) owner paused payouts
      const u324 = uSnap324.exists() ? uSnap324.data() : {};
      if (u324.suspended === true) throw new Error("promoter-suspended-payout324"); // i324 unsuspend to pay
      const integrity324 = payoutIntegrity324({ declaredGrossCents: d.grossCents234,
        counterCents: u324.payoutReservedCents234,
        orders: oSnap.docs.map((x) => x.data()), payouts: pSnap324.docs.map((x) => x.data()),
        thisRemainingCents: gross - already });
      if (integrity324.mismatch) throw new Error("payout-integrity-mismatch324"); // i324 hard block, no override
      const tsMs324 = (v: unknown): number | null => {
        const t = v as { toMillis?: () => number } | string | undefined;
        if (typeof t === "string") { const n = Date.parse(t); return Number.isNaN(n) ? null : n; }
        try { return t?.toMillis ? t.toMillis() : null; } catch { return null; } };
      const cooling324 = walletCooling324({ changedAtMs: tsMs324(u324.walletChangedAt324),
        firstAtMs: tsMs324(u324.walletFirstAt324),
        changeCount: Number.isInteger(u324.walletChangeCount324) ? Number(u324.walletChangeCount324) : null,
        nowMs: Date.now() });
      const overrideReason324 = String(opts324?.walletOverrideReason324 || "").trim().slice(0, 300);
      if (cooling324.cooling && overrideReason324.length < 3)
        throw new Error("wallet-cooling324"); // i324 (0.5) override needs a written reason
      const coolingOverride324 = cooling324.cooling && overrideReason324.length >= 3;
      const rows = oSnap.docs.map((x) => { const od = x.data(); return {
        id: x.id, status: String(od.status || ""), amountCents: centsOf250(od),
        paidCents311: Number.isInteger(od.paidCents311) ? Number(od.paidCents311) : 0,
        createdAt: isoOf311(od.createdAt) }; });
      const res = allocatePayout311(rows, receipt.usdCents); // delta only
      if (res.totalRemaining < receipt.usdCents) throw new Error("payout-allocation-stale");
      if (!trxSnap353.exists()) (tx as unknown as { create: (r: unknown, d: unknown) => void }).create(doc(db, "payoutTrxIds353", trxKey353),
        { payoutId: id, ownerUid: owner, method: String(d.method || ""), createdAt: serverTimestamp() }); // i353 create-only registry
      tx.set(doc(db, "payoutLedger353", owner), { uid: owner,
        grossCents353: integrity324.recomputedGrossCents, heldCents353: integrity324.heldCents,
        updatedAt: serverTimestamp() }, { merge: true }); // i353 admin re-anchors ledger at payment
      tx.update(ref, { status: plan.completes ? "paid" : "processing", // i322 paid only when paidCents == gross
        paidCents322: plan.newPaidCents, receipts322: [...oldReceipts, receipt],
        updatedAt: serverTimestamp() });
      if (!Number.isInteger(u324.payoutReservedCents234)) // i324 legacy counter seeded exact
        tx.set(doc(db, "users", owner), { payoutReservedCents234: integrity324.heldCents }, { merge: true });
      if (coolingOverride324) // i324 override audit in the SAME transaction
        tx.set(doc(db, "auditLogs", `audit-wallet-override324-${hash311(id + "|" + receipt.trxId)}`),
          { actorUid: auth.currentUser?.uid || "admin", actor: "admin",
            action: "payout.wallet-cooling-override324", target: id.slice(0, 160),
            detail: overrideReason324.slice(0, 500), createdAt: serverTimestamp() });
      for (const a of res.alloc)
        tx.update(doc(db, "orders", a.id), { paidCents311: a.newPaidCents,
          lastPayoutId311: id, status: a.fullyPaid ? "paid" : "pending payment",
          updatedAt: serverTimestamp() });
    }), 8000);
  } catch (e) {
    // i322 tolerant deploy window: new client + not-yet-published rules =
    // clean denial, nothing written (atomic tx). Tell owner what to do.
    if ((e as { code?: string })?.code === "permission-denied")
      throw new Error("payout-receipt-rules-pending322");
    throw e;
  }
}
export async function updatePayoutStatus98(id: string, status: string) {
  // i234 failed transition releases the reservation counter atomically.
  // i322 (0.3) bare mark-paid is SEALED: money-sent goes through
  // recordPayoutPayment322 with a mandatory receipt. An old cached
  // client calling paid here fails cleanly and writes nothing; after
  // the i322 rules publish, rules deny the same write server-side.
  if (status.toLowerCase() === "paid") throw new Error("payout-receipt-required322");
  const { db } = await import("@/lib/firebase");
  const { doc, runTransaction, serverTimestamp, collection, query, where, limit } = await import("firebase/firestore");
  const ref = doc(db, "payoutRequests", id);
  if (!["requested","processing","approved","failed","returned","rejected","cancelled","canceled"].includes(status.toLowerCase()))
    throw new Error("invalid-payout-status"); // i250 closed status enum (paid removed i322)
  await timeout(runTransaction(db, async (tx) => {
    // i250 ALL reads before ANY write (Firestore transaction rule).
    const snap = await tx.get(ref); if (!snap.exists()) throw new Error("payout-not-found");
    const d = snap.data();
    const wasFailed = payoutStatus98(String(d.status || "")) === "failed"; // i371 legacy failure/declined terminal
    const nowFailed = ["failed", "returned", "rejected", "cancelled", "canceled"].includes(status.toLowerCase());
    // i268/i322 paid is terminal (receipt-sealed); failed is terminal.
    if (payoutStatus98(String(d.status || "")) === "paid") // i371 completed/success/sent never re-failed
      throw new Error("payout-terminal-paid268");
    if (wasFailed && !nowFailed) throw new Error("payout-terminal-failed309"); // i309 balance already returned, resurrecting can double-pay
    const release250 = !wasFailed && nowFailed && typeof d.ownerUid === "string";
    const uRef = release250 ? doc(db, "users", d.ownerUid as string) : null;
    // i324 (0.1) counter is rewritten to the EXACT recomputed held
    // after this failure (failed partial holds only the sent part,
    // i322 0.4) — a drifted/inflated counter heals here, never carries.
    const txGet371 = tx.get as unknown as (q: unknown) =>
      Promise<{ docs: { id: string; data: () => Record<string, unknown> }[]; size: number }>;
    const pSnap324 = release250 ? await txGet371(
      query(collection(db, "payoutRequests"), where("ownerUid", "==", d.ownerUid), limit(1000))) : null;
    const oSnap371 = release250 ? await txGet371( // i371 ledger gross recomputed, full shape
      query(collection(db, "orders"), where("creatorUid", "==", d.ownerUid), limit(1000))) : null;
    tx.update(ref, { status, updatedAt: serverTimestamp() });
    if (uRef && release250 && pSnap324) {
      const heldAfter324 = pSnap324.docs.reduce((sum, x) => sum + payoutHeldCents322(
        (x.id === id ? { ...x.data(), status } : x.data()) as never), 0);
      tx.set(uRef, { payoutReservedCents234: heldAfter324 }, { merge: true });
      const integ371 = payoutIntegrity324({ orders: (oSnap371?.docs || []).map((x) => x.data()),
        payouts: pSnap324.docs.map((x) => x.id === id ? { ...x.data(), status } : x.data()) });
      tx.set(doc(db, "payoutLedger353", String(d.ownerUid)),
        { uid: String(d.ownerUid), grossCents353: integ371.recomputedGrossCents,
          heldCents353: heldAfter324, updatedAt: serverTimestamp() },
        { merge: true }); // i371 legacy ledger gets FULL shape, never held-only
    }
  }), 8000);
}

// ---- Iteration 7: site config, admin bootstrap claims, public health ----
// siteConfig/announcement: public read, admin write (rules file updated;
// redeploy rules in Firebase console for server-wide banner + claims).
export async function fetchAnnouncement(): Promise<{on:boolean;text:string;expiresAt342?:string;target342?:string}|null> {
  try {
    const { db } = await import("@/lib/firebase");
    const { doc, getDoc } = await import("firebase/firestore");
    const snap = await timeout(getDoc(doc(db, "siteConfig", "announcement")), 4000);
    if (snap.exists()) { const d=snap.data(); const exp=String(d.expiresAt342||"");
      // i368 expiry is an Asia/Dhaka calendar date, enforced here for
      // every consumer (banner + admin + health), never UTC-shifted.
      return { on: d.on===true && (!exp || exp >= todayDhaka314()), text: String(d.text||""), expiresAt342: exp, target342: String(d.target342||"all") }; }
  } catch { /* local fallback in UI */ }
  return null;
}
export async function saveAnnouncement(on:boolean, text:string, opts342?: { expiresAt342?: string; target342?: string }) {
  // i368 a past expiry can never be saved as ON (banner would be born
  // dead while admin shows ON); invalid date strings rejected too.
  const exp368 = String(opts342?.expiresAt342 || "").slice(0, 10);
  if (exp368 && !/^\d{4}-\d{2}-\d{2}$/.test(exp368)) throw new Error("announcement-expiry-invalid368");
  if (on && exp368 && exp368 < todayDhaka314()) throw new Error("announcement-expiry-past368");
  const { db } = await import("@/lib/firebase");
  const { doc, setDoc, serverTimestamp } = await import("firebase/firestore");
  await timeout(setDoc(doc(db,"siteConfig","announcement"),{on,text: text.slice(0,300),
    expiresAt342: String(opts342?.expiresAt342||"").slice(0,10),
    target342: ["all","promoters","verified"].includes(String(opts342?.target342)) ? opts342!.target342 : "all",
    updatedAt:serverTimestamp()},{merge:true}),8000);
}
// i324 (2.3) adminClaims grant path REMOVED: there is no admin
// application, request or approval anywhere. The sole admin is the
// verified owner Gmail (isOwnerAdmin324 / rules isAdmin). Any legacy
// adminClaims docs are deny-all in rules and grant nothing.
// i324 (2.3) kill switch: owner pauses applies / withdraws / payouts
// separately (siteConfig/killSwitch324, public read, admin write).
// Every money/apply transaction re-reads it fresh — a stale UI can
// never slip past a pause. Missing doc = all open (tolerant deploy).
export async function fetchKillSwitch324(): Promise<KillSwitch324> {
  const { db } = await import("@/lib/firebase");
  const { doc, getDoc } = await import("firebase/firestore");
  const snap = await timeout(getDoc(doc(db, "siteConfig", "killSwitch324")), 4000);
  return normaliseKillSwitch324(snap.exists() ? snap.data() : null);
}
export async function saveKillSwitch324(next: KillSwitch324) {
  const { db } = await import("@/lib/firebase");
  const { doc, setDoc, serverTimestamp } = await import("firebase/firestore");
  await timeout(setDoc(doc(db, "siteConfig", "killSwitch324"),
    { ...normaliseKillSwitch324(next), updatedAt: serverTimestamp() }, { merge: true }), 8000);
}
// i324 (0.2) admin-only proof correction on a FROZEN order: reason is
// mandatory, the corrected link appends a version (by="admin") and the
// admin page act() helper writes the audit entry. Promoters can never
// call this — rules orders update is admin-or-owner-scoped and the
// owner scope excludes proofVersions324/frozen proof fields.
export async function adminCorrectProof324(orderId: string, link: string, reason: string) {
  const cleanLink324 = link.trim().slice(0, 500);
  if (!/^https:\/\/[^\s]+$/.test(cleanLink324)) throw new Error("proof-correction-link324");
  if (reason.trim().length < 3) throw new Error("proof-correction-reason324");
  const { auth, db } = await import("@/lib/firebase");
  const me324 = auth.currentUser;
  if (!isOwnerAdmin324(me324?.email, me324?.emailVerified)) throw new Error("admin-only324");
  const { doc, runTransaction, serverTimestamp } = await import("firebase/firestore");
  let creator371 = "";
  await timeout(runTransaction(db, async (tx) => {
    const snap = await tx.get(doc(db, "orders", orderId));
    if (!snap.exists()) throw new Error("order-not-found");
    const d = snap.data();
    creator371 = String(d.creatorUid || ""); // i371
    if (!proofFrozen324(String(d.status || "")))
      throw new Error("proof-not-frozen362"); // i362 correction only on frozen proof
    const curLink362 = String((d.proof as Record<string, unknown> | undefined)?.liveLink || d.proofLink || "");
    if (curLink362.trim() === cleanLink324)
      throw new Error("proof-correction-same362"); // i362 no-op correction is an error, not a version
    const versions324 = appendProofVersion324(d.proofVersions324, {
      link: cleanLink324,
      screenshot: String((d.proof as Record<string, unknown> | undefined)?.screenshotLink || ""),
      at: new Date().toISOString(), by: "admin" });
    const proofObj362 = (d.proof && typeof d.proof === "object")
      ? { ...(d.proof as Record<string, unknown>), liveLink: cleanLink324 } : undefined;
    tx.update(doc(db, "orders", orderId), { proofLink: cleanLink324,
      ...(proofObj362 ? { proof: proofObj362 } : {}), // i362 liveLink corrected too (UI reads it first)
      proofVersions324: versions324, updatedAt: serverTimestamp() });
  }), 8000);
  if (creator371) { // i371 correction re-anchors ledger truth
    try { await syncPayoutLedger353(creator371); }
    catch { throw new Error("ledger-sync-failed362"); } // correction saved, ledger stale
  }
}
// Public health probe used by /status self-test: campaigns+reviews are
// public-read in rules; private collections must stay denied to guests.
export async function fetchPublicHealth():Promise<{campaigns:boolean;promoters:boolean;announcement:boolean}>{
  const probe=async(col:string)=>{ try{
    const { db } = await import("@/lib/firebase");
    const { collection,getDocs,query,limit } = await import("firebase/firestore");
    await timeout(getDocs(query(collection(db,col),limit(1))),5000); return true;
  }catch{ return false; } };
  // i278 promoters probe must constrain publicVisible (rules are not filters)
  const promoters=await (async()=>{ try{
    const { db } = await import("@/lib/firebase");
    const { collection,getDocs,query,where,limit } = await import("firebase/firestore");
    await timeout(getDocs(query(collection(db,"creators"),where("publicVisible","==",true),limit(1))),5000); return true;
  }catch{ return false; } })();
  const campaigns=await probe("campaigns");
  const announcement=(await fetchAnnouncement())!==null;
  return {campaigns,promoters,announcement};
}

// ---- Iteration 9: guest reports, admin audit log ----
// Reports: anyone (guest included) may file; receipt reference is the doc id
// (long random, keep private). Rules additions for `reports` + `auditLogs`
// are in firestore.rules — REDEPLOY NEEDED in Firebase console before server
// sync works; until then writes are denied and UI keeps an honest local copy.
export type ReportDoc = { id: string; targetType: string; targetId: string; targetName: string;
  reason: string; detail: string; evidenceLink: string; contact: string; blockRequested: boolean;
  urgency?: string; freezeRequested?: boolean; // i314 admin must see urgent_money/freeze flags
  status: string; reporterUid: string; when: string; createdAt?: string };
function mapReport(id: string, d: Record<string, unknown>): ReportDoc {
  const s = (k: string) => String(d[k] || "");
  return { id, targetType: s("targetType"), targetId: s("targetId"), targetName: s("targetName"),
    reason: s("reason"), detail: s("detail"), evidenceLink: s("evidenceLink"), contact: s("contact"),
    blockRequested: d.blockRequested === true, urgency: s("urgency") || "normal",
    freezeRequested: d.freezeRequested === true,
    status: s("status") || "open", reporterUid: s("reporterUid"),
    when: (d.createdAt as { toDate?: () => Date })?.toDate ? (d.createdAt as { toDate: () => Date }).toDate().toLocaleDateString("en-GB") : "",
    createdAt: isoOf311(d.createdAt) || undefined };
}
export function newReportRef(): string {
  const c = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; let r = "RPT-";
  const buf = new Uint32Array(10); crypto.getRandomValues(buf);
  for (const n of buf) r += c[n % c.length];
  return r;
}
export async function createReportDoc(ref: string, _reporterUid: string, f: Record<string, unknown>) {
  const { auth, db } = await import("@/lib/firebase");
  const { doc, writeBatch, serverTimestamp } = await import("firebase/firestore");
  // i234 signed-in reporterUid comes from Auth (unspoofable); guest = "guest".
  const reporterUid = auth.currentUser?.uid || "guest";
  const clean = { targetType: ["promoter","campaign","order","other"].includes(String(f.targetType)) ? String(f.targetType) : "other", // i278 promoter-only allowlist, legacy creator never stored targetId: String(f.targetId || "").slice(0, 160),
    targetName: String(f.targetName || "").slice(0, 160), reason: String(f.reason || "").slice(0, 199),
    detail: String(f.detail || "").slice(0, 3999), evidenceLink: String(f.evidenceLink || "").slice(0, 500),
    contact: String(f.contact || "").slice(0, 160), blockRequested: f.blockRequested === true,
    urgency: ["normal", "urgent_money", "urgent_safety"].includes(String(f.urgency)) ? String(f.urgency) : "normal", // i278 producer values preserved, rules match
    freezeRequested: f.freezeRequested === true };
  // i287 privacy split: full report (detail/contact/evidence) is private;
  // only a minimal status doc is readable by receipt-reference holders.
  const batch = writeBatch(db);
  batch.set(doc(db, "reports", ref), { ...clean, reporterUid, status: "open", createdAt: serverTimestamp() });
  batch.set(doc(db, "reportStatus", ref), { targetType: clean.targetType, reason: clean.reason, status: "open", createdAt: serverTimestamp() });
  await timeout(batch.commit(), 8000);
  return ref;
}
export async function fetchReportStatus(ref: string): Promise<ReportDoc | null> {
  try {
    const { db } = await import("@/lib/firebase");
    const { doc, getDoc } = await import("firebase/firestore");
    const id = ref.trim().toUpperCase();
    if (!/^RPT-[A-Z0-9]{10}$/.test(id)) return null; // i287 never probe arbitrary doc ids
    const snap = await timeout(getDoc(doc(db, "reportStatus", id)), 5000);
    return snap.exists() ? mapReport(snap.id, snap.data()) : null;
  } catch { return null; }
}
// i329 (0.9) reports: open/under-review segment first, ordered, 50/page.
export async function fetchAdminReports(cursor329?: AdminCursor329 | null):
  Promise<AdminPage329<ReportDoc>> {
  return adminPage329({ col: "reports",
    actionable: { field: "status", values: ["open", "under-review"] },
    map: (id, d) => mapReport(id, d), key: (r) => r.id,
    sort: (a, b) => (a.status === "open" ? 0 : 1) - (b.status === "open" ? 0 : 1)
      || byCreatedAsc311(a, b) }, cursor329); // i311
}
export async function setReportStatus(id: string, status: string) {
  if (!["open", "under-review", "action-taken", "dismissed"].includes(status)) throw new Error("report-status-invalid313");
  const { db } = await import("@/lib/firebase");
  const { doc, writeBatch, serverTimestamp } = await import("firebase/firestore");
  const batch = writeBatch(db); // i287 keep private report + public status in step
  batch.update(doc(db, "reports", id), { status, updatedAt: serverTimestamp() });
  batch.set(doc(db, "reportStatus", id), { status, updatedAt: serverTimestamp() }, { merge: true });
  await timeout(batch.commit(), 8000);
}
// Audit log: every admin action is recorded who/when/what. Local copy always;
// Firestore `auditLogs` best-effort (admin-only create/read in rules file).
export type AuditEntry = { id: string; actor: string; action: string; target: string; detail: string; when: string; remoteOk362?: boolean }; // i362 remote audit save truth
const AUDIT_KEY = "bhuiyan-audit";
export function localAudit(): AuditEntry[] {
  try { return JSON.parse(localStorage.getItem(AUDIT_KEY) || "[]") as AuditEntry[]; } catch { return []; }
}
export async function logAudit(actorUid: string, actor: string, action: string, target: string, detail = "") {
  const entry: AuditEntry = { id: "a" + Date.now().toString(36), actor, action, target, detail, when: new Date().toISOString() };
  try { localStorage.setItem(AUDIT_KEY, JSON.stringify([entry, ...localAudit()].slice(0, 200))); } catch { /* device full */ }
  try { await addDocTo("auditLogs", { actorUid, actor: actor.slice(0,80), action: action.slice(0,80), target: target.slice(0,160), detail: detail.slice(0,500) });
    entry.remoteOk362 = true; } catch { entry.remoteOk362 = false; /* local copy kept; caller surfaces it */ } // i239 caps; i362 failure separate
  return entry;
}
function mapAudit329(id: string, d: Record<string, unknown>): AuditEntry {
  const str = (k: string) => String(d[k] || "");
  return { id, actor: str("actor"), action: str("action"), target: str("target"),
    detail: str("detail"),
    when: (d.createdAt as { toDate?: () => Date })?.toDate
      ? (d.createdAt as { toDate: () => Date }).toDate().toISOString() : "" };
}
// i329 (0.9) audit log: newest first, 50/page; local copy merged on
// the first page only (remote failure keeps the honest local copy);
// truncation surfaced in admin via showing-n-of-total + Load more.
export async function fetchAuditLogs(cursor329?: AdminCursor329 | null):
  Promise<AdminPage329<AuditEntry>> {
  try {
    const page = await adminPage329({ col: "auditLogs", dir: "desc",
      map: mapAudit329, key: (e) => e.id,
      sort: (a, b) => b.when.localeCompare(a.when) }, cursor329);
    if (!cursor329) {
      const local = localAudit();
      const seen = new Set(page.items.map((e) => e.action + e.target + e.when.slice(0, 16)));
      page.items = [...page.items,
        ...local.filter((e) => !seen.has(e.action + e.target + e.when.slice(0, 16)))]
        .sort((a, b) => b.when.localeCompare(a.when));
    }
    return page;
  } catch {
    if (cursor329) throw new Error("audit-load-failed329");
    const local = localAudit();
    return { items: local, cursor: null, hasMore: false, total: local.length };
  }
}

// ---- Iteration 10: shortlist-through-auth, digest prefs, availability holds ----
// All three live on the owner's own users/{uid} doc, which the deployed rules
// already permit (owner update, role untouched) — no rules redeploy needed.
async function myUserDoc(uid: string): Promise<Record<string, unknown>> {
  const { db } = await import("@/lib/firebase");
  const { doc, getDoc } = await import("firebase/firestore");
  const snap = await timeout(getDoc(doc(db, "users", uid)));
  return (snap.data() as Record<string, unknown>) || {};
}
async function patchMyUserDoc(uid: string, patch: Record<string, unknown>) {
  // i315 same claim-riding transaction as profile writes, so a legacy
  // username never makes an unrelated users write fail the getAfter
  // rule. Owner can never clear suspended or re-publish while suspended.
  const clean315 = { ...patch };
  delete clean315.suspended;
  await ownerWrite315(uid, {}, (tx, fs, db, ctx) => {
    if (ctx.suspended && clean315.publicVisible === true)
      clean315.publicVisible = false;
    tx.set(fs.doc(db, "users", uid), stripUndefined311(clean315), { merge: true });
  });
}

// Merge the guest device shortlist into the account shortlist; returns the
// merged list and how many guest entries were newly added. Throws on sync
// failure so the UI can keep the honest device-only label.
export async function mergeGuestShortlist(uid: string, guest: string[]):
  Promise<{ merged: string[]; added: number }> {
  const d = await myUserDoc(uid);
  const account = Array.isArray(d.shortlist) ? (d.shortlist as string[]) : [];
  const merged = mergeShortlist(account, guest);
  const added = merged.filter((u) => !account.includes(u)).length;
  if (added || merged.length !== account.length) await patchMyUserDoc(uid, { shortlist: merged });
  return { merged, added };
}
export async function saveShortlist(uid: string, list: string[]) {
  await patchMyUserDoc(uid, { shortlist: mergeShortlist(list, []) });
}

export async function fetchDigestPrefs(uid: string): Promise<DigestPrefs> {
  return normaliseDigest((await myUserDoc(uid)).digestPrefs);
}
export async function saveDigestPrefs(uid: string, prefs: DigestPrefs) {
  await patchMyUserDoc(uid, { digestPrefs: normaliseDigest(prefs) });
}

// Hold requests are recorded on the requester's doc and messaged to the
// creator thread; a hold reserves nothing until confirmed in an order.
export async function fetchMyHolds(uid: string): Promise<HoldRequest[]> {
  const d = await myUserDoc(uid);
  return Array.isArray(d.holds) ? (d.holds as HoldRequest[]) : [];
}
export async function addHoldRequest(uid: string, hold: HoldRequest) {
  const existing = await fetchMyHolds(uid).catch(() => [] as HoldRequest[]);
  await patchMyUserDoc(uid, { holds: [hold, ...existing].slice(0, 50) });
  await sendMessageDoc(uid, hold.creatorUsername, hold.creatorName,
    `Availability hold request for ${hold.date}. ${hold.note || ""} ` +
    `This reserves nothing and takes no payment — please confirm in an order if the slot works.`.trim());
}

// Iteration 11: notification preference tiers on the owner's users/{uid} doc
// (already permitted by deployed rules — no redeploy). Critical alerts are
// always-on by design and cannot be switched off in normaliseNotifPrefs.
export async function fetchNotifPrefs(uid: string): Promise<NotifPrefs> {
  return normaliseNotifPrefs((await myUserDoc(uid)).notificationPrefs);
}
export async function saveNotifPrefs(uid: string, prefs: NotifPrefs) {
  await patchMyUserDoc(uid, { notificationPrefs: normaliseNotifPrefs(prefs) });
}

// Iteration 13: structured offers + account data rights. Both live on the
// owner's users/{uid} doc (already permitted by deployed rules — no
// redeploy). An offer also goes to the creator message thread.
import { offerMessage, type OfferRecord } from "@/lib/deals";
export async function fetchMyOffers(uid: string): Promise<OfferRecord[]> {
  const d = await myUserDoc(uid);
  return Array.isArray(d.offersSent) ? (d.offersSent as OfferRecord[]) : [];
}
export async function recordOffer(uid: string, offer: OfferRecord) {
  const existing = await fetchMyOffers(uid).catch(() => [] as OfferRecord[]);
  await patchMyUserDoc(uid, { offersSent: [offer, ...existing].slice(0, 50) });
  await sendMessageDoc(uid, offer.creatorUsername, offer.creatorName, offerMessage(offer));
}
export async function fetchMyAccountDoc(uid: string): Promise<Record<string, unknown>> {
  return myUserDoc(uid);
}
export async function requestAccountDeletion(uid: string, reason: string) {
  await patchMyUserDoc(uid, {
    deletionRequest: { status: "requested", reason: reason.trim().slice(0, 500), at: new Date().toISOString() },
  });
}

// Iteration 15: payout-method registry on the owner's users/{uid} doc
// (already permitted by deployed rules — no redeploy). Masked copies only;
// the full account number is never stored in this list.
import { normalisePayoutMethods, type PayoutMethod } from "@/lib/account";
export async function fetchMyPayoutMethods(uid: string): Promise<PayoutMethod[]> {
  return normalisePayoutMethods((await myUserDoc(uid)).payoutMethods);
}
// i324 (0.5) ONE wallet write path: compares the fresh server wallet
// inside the transaction; a real destination/holder change stamps
// walletChangedAt324 with serverTimestamp (never client-settable to a
// past time — rules require == request.time), increments
// walletChangeCount324, and sets walletFirstAt324 only for the
// first-ever wallet (cooling-exempt). Suspended accounts cannot
// change wallet. No-change writes never re-stamp (sync is not a change).
async function walletWrite324(uid: string,
  build324: (cur: Record<string, unknown>) => { patch: Record<string, unknown>; changed: boolean },
  opts324?: { sync324?: boolean }): Promise<boolean> {
  const { serverTimestamp } = await import("firebase/firestore");
  let wrote324 = false;
  await ownerWrite315(uid, {}, (tx, fs, db, ctx) => {
    const cur = ctx.userData324;
    const { patch, changed } = build324(cur);
    if (!changed && opts324?.sync324) return; // sync no-op writes nothing
    if (changed && ctx.suspended) {
      if (opts324?.sync324) return; // suspended sync keeps server wallet, never throws on page load
      throw new Error("account-suspended-wallet324"); // i324 (0.5)
    }
    const stamp324: Record<string, unknown> = {};
    if (changed) {
      const hadWallet324 = !!cur.walletFirstAt324
        || Object.keys(sanitizeWallet177(cur.payoutWallet177).nums).length > 0
        || (Array.isArray(cur.payoutMethods) && cur.payoutMethods.length > 0);
      const prevCount324 = Number.isInteger(cur.walletChangeCount324)
        ? Number(cur.walletChangeCount324) : null;
      stamp324.walletChangedAt324 = serverTimestamp();
      stamp324.walletChangeCount324 = !hadWallet324 ? 1
        : prevCount324 !== null ? prevCount324 + 1 : 2; // legacy wallet = not first
      if (!hadWallet324) stamp324.walletFirstAt324 = serverTimestamp();
    }
    tx.set(fs.doc(db, "users", uid), stripUndefined311({ ...patch, ...stamp324 }), { merge: true });
    wrote324 = true;
  });
  return wrote324;
}
export async function saveMyPayoutMethods(uid: string, list: PayoutMethod[]) {
  const next324 = normalisePayoutMethods(list);
  await walletWrite324(uid, (cur) => ({ patch: { payoutMethods: next324 },
    changed: JSON.stringify(normalisePayoutMethods(cur.payoutMethods)) !== JSON.stringify(next324) }));
}

// Iteration 16 addendum (Qwen): verification appeal + brand verification
// request on the owner's users/{uid} doc (deployed rules permit).
export async function requestVerificationAppeal(uid: string, reason: string) {
  if (reason.trim().length < 10) throw new Error("appeal-reason-too-short268"); // i268 evidence-bearing appeal only
  const patch311 = { verificationStatus: "appeal_pending",
    verificationAppeal: { reason: reason.trim().slice(0, 500), at: new Date().toISOString() } };
  await ownerWrite315(uid, {}, (tx, fs, db) => { // i311 admin reads creators, appeal must land there too; i315 registry claim rides along
    tx.set(fs.doc(db, "users", uid), patch311, { merge: true });
    tx.set(fs.doc(db, "creators", uid), patch311, { merge: true });
  });
}
export async function requestBrandVerification(uid: string) {
  await patchMyUserDoc(uid, {
    brandVerification: { status: "pending", requestedAt: new Date().toISOString() },
    brandVerificationStatus: "pending",
  });
}

// Iteration 149: contact phone + payout load honesty (error != empty).
export async function fetchContactPhone149(uid: string): Promise<string> {
  const d = await myUserDoc(uid); return typeof d.contactPhone === "string" ? d.contactPhone : "";
}
export async function saveContactPhone149(uid: string, phone: string) {
  // i268 producer validates too (UI check alone is bypassable): empty
  // clears, otherwise BD 01[3-9]xxxxxxxx or +intl 7-15 digits. Saved is
  // not verified — no OTP claim anywhere.
  if (phone && !/^01[3-9]\d{8}$/.test(phone) && !/^\+\d{7,15}$/.test(phone))
    throw new Error("invalid-contact-phone268");
  await patchMyUserDoc(uid, { contactPhone: phone });
}
// i177 payout wallet account sync (Binance/Fiverr bar: methods follow
// the account, not one device). Private users/{uid} field only —
// owner + admin read under deployed rules, never on public creators doc.
import { mergeWallet177, sanitizeWallet177, type Wallet150 } from "@/lib/wallet150";
export async function syncPayoutWallet177(uid: string, local: Wallet150): Promise<Wallet150> {
  const d = await myUserDoc(uid);
  const server = sanitizeWallet177(d.payoutWallet177);
  const merged = mergeWallet177(local, server);
  if (JSON.stringify(merged) === JSON.stringify(server)) return merged;
  // i324 (0.5) sync that really changes a destination stamps cooling;
  // a suspended account's sync writes nothing and keeps the server copy.
  const wrote324 = await walletWrite324(uid, (cur) => {
    const curWallet324 = sanitizeWallet177(cur.payoutWallet177);
    const merged324 = mergeWallet177(local, curWallet324); // fresh merge inside tx
    return { patch: { payoutWallet177: merged324 },
      changed: walletRecordChanged324({ ...curWallet324.nums, ...curWallet324.holders },
        { ...merged324.nums, ...merged324.holders }) };
  }, { sync324: true });
  return wrote324 ? merged : server;
}
export async function savePayoutWallet177(uid: string, next: Wallet150): Promise<Wallet150> {
  // Read-merge-write: a save from a stale tab/device cannot drop a
  // method added elsewhere (tombstones still win by timestamp).
  // i324 (0.5) a real destination/holder change stamps the 48h cooling
  // clock server-side; suspended accounts cannot change wallet.
  const d = await myUserDoc(uid);
  const merged = mergeWallet177(next, sanitizeWallet177(d.payoutWallet177));
  await walletWrite324(uid, (cur) => {
    const curWallet324 = sanitizeWallet177(cur.payoutWallet177);
    const merged324 = mergeWallet177(next, curWallet324);
    return { patch: { payoutWallet177: merged324 },
      changed: walletRecordChanged324({ ...curWallet324.nums, ...curWallet324.holders },
        { ...merged324.nums, ...merged324.holders }) };
  });
  return merged;
}
export async function fetchMyPayouts98(uid: string): Promise<{ items: PayoutDoc[]; ok: boolean; truncated?: boolean }> {
  try {
    const { db } = await import("@/lib/firebase");
    const { collection, getDocs, query, where, limit } = await import("firebase/firestore");
    const snap = await timeout(getDocs(query(collection(db, "payoutRequests"), where("ownerUid", "==", uid), limit(200))));
    return { ok: true, truncated: snap.size >= 200, items: snap.docs.map((x) => { const d = x.data(); const ca = d.createdAt as { toDate?: () => Date } | string | undefined; return {
      id: x.id, amountCents: Number.isInteger(d.amountCents) ? Number(d.amountCents) : undefined,
      amount: Number.isInteger(d.amountCents) ? Number(d.amountCents) / 100 : typeof d.amount === "number" ? d.amount : 0, // i234 cents canonical
      method: String(d.method || ""), account: String(d.account || ""), status: String(d.status || "requested"),
      createdAt: typeof ca === "string" ? ca : ca?.toDate ? ca.toDate().toISOString() : undefined,
      reference: typeof d.reference === "string" ? d.reference : undefined,
      holderName: typeof d.holderName === "string" ? d.holderName : undefined,
      paidCents322: Number.isInteger(d.paidCents322) ? Number(d.paidCents322) : undefined, // i322 partial truth
      grossCents234: Number.isInteger(d.grossCents234) ? Number(d.grossCents234) : undefined, // i324
      receipts322: mapReceipts322(d.receipts322) }; }) };
  } catch { return { items: [], ok: false }; }
}

// Iteration 150: fetch honesty — error is not "no profile".
export async function fetchMyCreator150(uid: string): Promise<{ data: Record<string, unknown> | null; ok: boolean }> {
  try {
    const { db } = await import("@/lib/firebase");
    const { doc, getDoc } = await import("firebase/firestore");
    const snap = await timeout(getDoc(doc(db, "creators", uid)));
    const u = await timeout(getDoc(doc(db, "users", uid)));
    if (!snap.exists()) return { data: u.exists() ? { ...u.data(), suspended315: u.data().suspended === true } : null, ok: true }; // i315
    const data = { ...snap.data() };
    // i152 verification may live on users/{uid} (partial write / appeal):
    // surface the most advanced status, never re-offer a pending request.
    // i268 approved is terminal-good, never outranked by pending
    const rank = (v: unknown) => v === "verified" || v === "approved" || v === true ? 3 : /pending|review|appeal/i.test(String(v || "")) ? 2 : /reject|declin/i.test(String(v || "")) ? 1 : 0;
    const uStatus = u.exists() ? u.data().verificationStatus : undefined;
    if (rank(uStatus) > rank(data.verificationStatus) && data.verified !== true) data.verificationStatus = uStatus;
    data.suspended315 = u.exists() && u.data().suspended === true; // i315 suspension lives on users, surface for profile banner
    return { data, ok: true };
  } catch { return { data: null, ok: false }; }
}

// i235 contact persistence: real Firestore contactMessages, deterministic
// idempotency doc id (same key+payload retry = same doc), success only
// after save; caller preserves form on failure. No firebase-admin.
export async function submitContactMessage(f: { topic: string; email: string; reference: string; message: string; idempotencyKey: string }): Promise<string> {
  const email = f.email.trim().toLowerCase(), message = f.message.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("invalid-email");
  if (message.length < 10 || message.length > 4000) throw new Error("invalid-message");
  const { db, auth } = await import("@/lib/firebase");
  const { doc, setDoc, serverTimestamp } = await import("firebase/firestore");
  const id = `cm-${f.idempotencyKey}`;
  const ref = doc(db, "contactMessages", id);
  // i236 retry of same key+payload is idempotent in rules (only
  // createdAt may change); no admin-only read precheck. Client cooldown
  // is an abuse brake only — true per-IP limit needs trusted server.
  try { const last = Number(localStorage.getItem("iftopia-contact236") || 0);
    if (Date.now() - last < 15000 && localStorage.getItem("iftopia-contact-key236") !== f.idempotencyKey)
      throw new Error("contact-cooldown"); } catch (e) { if ((e as Error).message === "contact-cooldown") throw e; }
  await timeout(setDoc(ref, {
    topic: f.topic.slice(0, 60), email, reference: f.reference.trim().slice(0, 80),
    message, status: "open", senderUid: auth.currentUser?.uid || "guest",
    idempotencyKey: f.idempotencyKey, createdAt: serverTimestamp(),
  }));
  try { localStorage.setItem("iftopia-contact236", String(Date.now())); localStorage.setItem("iftopia-contact-key236", f.idempotencyKey); } catch {}
  return id;
}

// ---- i308 Admin Control: full A-to-Z admin operations ----
// Rules already grant isAdmin() these writes; this layer is UI-facing
// store functions only. Money figures are always admin-entered real
// values — nothing here invents a rate, fee, minimum or timeline.
export type CampaignForm308 = {
  title: string; brand: string; category: string; desc: string;
  budget: number; creatorsNeeded: number; ratePerMillion: number;
  platform: string; deadlineDate: string; funded: boolean; status: string;
  assetPack?: import("@/lib/control").AssetPack; rights?: RightsMap;
  // i334 brand money record (admin-only collection, never written to
  // the campaign doc by campaignDoc308); amount as typed USD string.
  fundedRecord334?: { amountUsd: string; receivedDate: string; method: string; reference: string };
  killFeePct342?: number; // i342 default 0, owner-set
};
const briefVersion308 = (f: CampaignForm308) => briefVersion311({ // i311 canonical bv2, same truncation as stored doc
  title: f.title.trim().slice(0, 160), brand: f.brand.trim().slice(0, 100),
  category: f.category.slice(0, 80), desc: f.desc.trim().slice(0, 4000),
  budgetCents: Math.round(f.budget * 100), slots: f.creatorsNeeded,
  rateCents: Math.round(f.ratePerMillion * 100), platform: f.platform.slice(0, 80),
  deadlineDate: f.deadlineDate, assetPack: f.assetPack, rights: f.rights });
function campaignDoc308(f: CampaignForm308): Record<string, unknown> {
  const title = f.title.trim().slice(0, 160), brand = f.brand.trim().slice(0, 100);
  if (!title || !brand) throw new Error("campaign-title-brand-required");
  if (!Number.isFinite(f.budget) || Math.round(f.budget * 100) < 1 || f.budget > 10000000 // i314 $0.001 is not a budget
      || !Number.isInteger(f.creatorsNeeded) || f.creatorsNeeded < 1 || f.creatorsNeeded > 100000
      || !Number.isFinite(f.ratePerMillion) || Math.round(f.ratePerMillion * 100) < 1 || f.ratePerMillion > 1000000)
    throw new Error("campaign-numbers-required"); // admin enters real budget/slots/rate (i309 finite, whole slots, rate at least 1 cent)
  const dl309 = (f.deadlineDate || "").slice(0, 10);
  if (dl309 && (!/^\d{4}-\d{2}-\d{2}$/.test(dl309)
      || new Date(dl309 + "T00:00:00Z").toISOString().slice(0, 10) !== dl309))
    throw new Error("campaign-deadline-invalid"); // i313 2026-02-31 is not a date
  if (f.status === "live") { // i309 a live campaign must be complete and in date
    if (!f.desc.trim()) throw new Error("campaign-brief-required-live");
    if (!dl309 || dl309 < todayDhaka314()) throw new Error("campaign-deadline-required-live");
    if (!f.assetPack?.logoLink?.trim()) throw new Error("campaign-logo-required-live");
  }
  const pack = normaliseAssetPack(f.assetPack);
  if (f.assetPack && (f.assetPack.logoLink || f.assetPack.colour || f.assetPack.tagline || f.assetPack.donts) && !pack)
    throw new Error("campaign-assetpack-invalid"); // i309 never silently drop/break the logo pack
  return {
    title, brand, category: f.category.slice(0, 80), desc: f.desc.trim().slice(0, 4000),
    budgetCents: Math.round(f.budget * 100), // i311 integer cents canonical
    budget: Math.round(f.budget * 100) / 100, creatorsNeeded: f.creatorsNeeded,
    rateCents: Math.round(f.ratePerMillion * 100),
    ratePerMillion: Math.round(f.ratePerMillion * 100) / 100,
    ratePerMillionCents: Math.round(f.ratePerMillion * 100), // i308 both forms: selectApplication239 reads cents
    platform: f.platform.slice(0, 80), deadlineDate: f.deadlineDate.slice(0, 10),
    deadline: f.deadlineDate ? f.deadlineDate : "Open",
    funded: f.funded === true,
    killFeePct342: Number.isFinite(f.killFeePct342) ? Math.min(100, Math.max(0, Number(f.killFeePct342))) : 0,
    status: ["draft", "live", "paused", "closed", "completed", "cancelled"].includes(f.status) ? f.status : "draft",
    briefVersion: briefVersion308(f),
    ...(pack ? { assetPack: pack } : {}),
    ...(f.rights ? { rights: normalizeRights(f.rights) } : {}),
  };
}
export async function adminCreateCampaign308(f: CampaignForm308, idempotencyKey311?: string): Promise<string> {
  const { db } = await import("@/lib/firebase");
  const { doc, runTransaction, serverTimestamp } = await import("firebase/firestore");
  if (!["draft", "live", "paused"].includes(f.status))
    throw new Error("campaign-transition-invalid360"); // i360 create only draft/live/paused
  const data311 = campaignDoc308(f);
  const key311 = String(idempotencyKey311 || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 80);
  const id311 = key311 ? `camp-${key311}` : `camp-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  await timeout(runTransaction(db, async (tx) => { // i311 create-if-absent, retry never duplicates
    const ref311 = doc(db, "campaigns", id311);
    const snap311 = await tx.get(ref311);
    if (snap311.exists()) {
      const cur311 = snap311.data();
      const canon311 = (v: unknown): string => v && typeof v === "object"
        ? Array.isArray(v) ? "[" + v.map(canon311).join(",") + "]"
          : "{" + Object.keys(v as object).sort().map((k) => k + ":" + canon311((v as Record<string, unknown>)[k])).join(",") + "}"
        : JSON.stringify(v ?? null);
      const same311 = Object.entries(data311).every(([k, v]) => canon311(cur311[k]) === canon311(v)); // i311 pass2 key-order proof
      if (!same311) throw new Error("campaign-idempotency-mismatch311");
      return;
    }
    tx.set(ref311, { ...data311, selectedCount239: 0, applied: 0, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  }), 8000);
  return id311;
}
export async function adminUpdateCampaign308(id: string, f: CampaignForm308, selectedCount: number) {
  const { db } = await import("@/lib/firebase");
  const { doc, runTransaction, serverTimestamp } = await import("firebase/firestore");
  const data309 = campaignDoc308(f);
  const { collection, getDocs, query, where, limit: lim314 } = await import("firebase/firestore");
  const orders314 = await timeout(getDocs(query(collection(db, "orders"), where("campaignId", "==", id), lim314(500)))); // i314 commitments read before tx
  await timeout(runTransaction(db, async (tx) => { // i309 re-read selected count, never trust stale UI
    const snap = await tx.get(doc(db, "campaigns", id));
    if (!snap.exists()) throw new Error("campaign-not-found");
    const d = snap.data();
    const curStatus360 = String(d.status || "draft");
    if (curStatus360 !== f.status
        && !(CAMPAIGN_TRANSITIONS360[curStatus360] || []).includes(f.status))
      throw new Error("campaign-transition-invalid360"); // i360 edit cannot jump states
    const sel309 = Number.isInteger(d.selectedCount239) ? Number(d.selectedCount239)
      : Number.isFinite(Number(d.selected)) ? Math.floor(Number(d.selected)) : selectedCount;
    if (f.creatorsNeeded < sel309) throw new Error("slots-below-selected");
    if (sel309 > 0) { // i314 edit cannot break budget: existing caps + future slots must fit
      let caps314 = 0, approved314 = 0;
      orders314.forEach((o) => { const od = o.data(); const st = String(od.status || "").toLowerCase();
        if (["cancelled", "canceled", "rejected", "declined", "expired", "withdrawn"].includes(st)) return;
        caps314 += Number.isInteger(od.capCents309) ? Number(od.capCents309) : 0;
        if (od.proofApprovedAt308) approved314 += centsOf250(od); });
      const newBudget314 = Number(data309.budgetCents || 0);
      const futureCap314 = Math.floor(newBudget314 / Math.max(1, f.creatorsNeeded)) * Math.max(0, f.creatorsNeeded - sel309);
      if (newBudget314 < approved314 || caps314 + futureCap314 > newBudget314 + f.creatorsNeeded)
        throw new Error("campaign-budget-below-commitments314");
    }
    tx.update(doc(db, "campaigns", id), { ...data309, updatedAt: serverTimestamp() });
  }), 8000);
}
// i308 applied count: promoters cannot write campaigns (admin-only rules),
// so the counter cannot be incremented on apply. Admin UI computes the
// real applied count from the applications list instead of trusting it.
// i329 (0.9) applications: waiting (applied) segment first oldest,
// then decided; shortlisted first within page. 50/page cursor.
export async function fetchAdminApplications308(cursor329?: AdminCursor329 | null):
  Promise<AdminPage329<AppDoc>> {
  return adminPage329({ col: "applications",
    actionable: { field: "status", values: ["applied"] },
    map: (id, d) => mapApp(id, d), key: (a) => a.id,
    sort: (a, b) => (a.status === "applied" ? (a.shortlisted308 ? 0 : 1) : 2)
      - (b.status === "applied" ? (b.shortlisted308 ? 0 : 1) : 2)
      || byCreatedAsc311(a, b) }, cursor329); // i311 actionable FIFO
}
export async function rejectApplication308(id: string, reason: string) {
  const { db } = await import("@/lib/firebase");
  const { doc, runTransaction, serverTimestamp } = await import("firebase/firestore");
  // rejected promoter may reapply (submitApplicationDoc allows it);
  // i309 only an applied application can be rejected (never a selected one)
  await timeout(runTransaction(db, async (tx) => {
    const snap = await tx.get(doc(db, "applications", id));
    if (!snap.exists()) throw new Error("application-not-found");
    if (snap.data().status !== "applied") throw new Error("application-not-rejectable");
    tx.update(doc(db, "applications", id),
      { status: "rejected", rejectionReason: reason.trim().slice(0, 500), updatedAt: serverTimestamp() });
  }), 8000);
}
export async function shortlistApplication308(id: string, on: boolean) {
  const { db } = await import("@/lib/firebase");
  const { doc, updateDoc, serverTimestamp } = await import("firebase/firestore");
  // flag only — status stays "applied" so selectApplication239 still works
  const { runTransaction } = await import("firebase/firestore");
  await timeout(runTransaction(db, async (tx) => { // i309 shortlist only while applied
    const snap = await tx.get(doc(db, "applications", id));
    if (!snap.exists() || snap.data().status !== "applied") throw new Error("application-not-shortlistable");
    tx.update(doc(db, "applications", id), { shortlisted308: on, updatedAt: serverTimestamp() });
  }), 8000);
}
// i329 (0.9) orders: proof-waiting/dispute segment first oldest, then
// the rest; adminNotes merged for THIS page's ids only (documentId
// in-chunks, reads = notes that exist), never a 301-doc scan.
export async function fetchAdminOrders308(cursor329?: AdminCursor329 | null):
  Promise<AdminPage329<OrderDoc>> {
  const rank311 = (o: OrderDoc) => /proof submitted|submitted|under review/i.test(o.status) ? 0
    : orderMoneyState311(o.status) === "disputed" ? 1 : o.cancelRequestStatus === "requested" ? 2 : 3;
  const page = await adminPage329({ col: "orders",
    actionable: { field: "status", values:
      ["proof_submitted", "Proof submitted", "submitted", "under review", "Dispute open"] },
    map: (id, d) => mapOrder(id, d, true), key: (o) => o.id, // i319 admin read keeps adminNote/adminFlag
    sort: (a, b) => rank311(a) - rank311(b) || byCreatedAsc311(a, b) }, cursor329); // i311 proof queue FIFO
  try { // i319 internal counted-views notes live in admin-only adminNotes;
    // tolerant fallback: rules not yet published / read denied keeps the
    // legacy order.adminNote already mapped above, never fails the queue.
    const notes319 = await fetchDocsByIds329("adminNotes", page.items.map((o) => o.id), 50);
    for (const o of page.items) {
      const n319 = String(notes319.get(o.id)?.countedViewsNote319 || "");
      if (n319) o.adminNote = n319;
    }
  } catch { /* i319 tolerant fallback: legacy adminNote stands */ }
  return page;
}
// i360 targeted order lookups (dispute amount-at-stake, cap 50, chunked).
export async function fetchAdminOrdersByIds329(ids: string[]): Promise<OrderDoc[]> {
  const docs = await fetchDocsByIds329("orders", ids, 50);
  return [...docs.entries()].map(([id, d]) => mapOrder(id, d, true));
}
// i338 (1.3) legacy orders have no expectedViews338 snapshot: fill the
// verdict warning from their applications (documentId in-chunks, cap 50,
// supporting lookup only — failure leaves "expected unknown", never 0).
export async function fetchAdminExpectedViews338(applicationIds: string[]):
  Promise<Map<string, number>> {
  const docs = await fetchDocsByIds329("applications", applicationIds, 50);
  const out338 = new Map<string, number>();
  for (const [id, d] of docs) {
    const v = typeof d.expectedViews === "number" ? d.expectedViews
      : parseViews338(String(d.expectedViews ?? "")) ?? 0;
    if (v > 0) out338.set(id, Math.floor(v));
  }
  return out338;
}
// i311 adminUpdateOrder308 deleted: dead unguarded writer, setCountedViews308 is the only amount path
// i308 counted views + amount: admin confirms real counted views; amount
// is integer cents, capped by caller at budget/creatorsNeeded. Ledger
// entry appended every time; correction allowed only before paid.
export async function setCountedViews308(order: OrderDoc, views: number, amountCents: number, note: string, approve: boolean, capCents309 = 0, overrideCap311 = false) {
  if (!Number.isInteger(views) || views < 0 || !Number.isInteger(amountCents) || amountCents < 0)
    throw new Error("invalid-views-amount");
  if (amountCents > 0 && views === 0) throw new Error("amount-needs-views309"); // i309 no money for zero counted views
  if (approve && amountCents <= 0) throw new Error("approve-amount-zero362"); // i362 approve never releases $0
  const { db } = await import("@/lib/firebase");
  const { doc, runTransaction, serverTimestamp } = await import("firebase/firestore");
  const note319 = note.trim().slice(0, 500);
  const run319 = (withNote319: boolean) => timeout(runTransaction(db, async (tx) => { // i309 fresh state + ledger, never stale UI
    const snap = await tx.get(doc(db, "orders", order.id));
    if (!snap.exists()) throw new Error("order-not-found");
    const d = snap.data();
    const st309 = normStatus98(String(d.status || ""));
    if (orderMoneyState98(st309) === "paid") throw new Error("order-already-paid");
    if (["cancelled", "canceled", "rejected", "declined", "expired", "withdrawn"].includes(st309))
      throw new Error("order-closed309");
    if (st309.includes("disput")) throw new Error("order-in-dispute309"); // dispute freeze cannot be bypassed
    if (approve && !["proof submitted", "proof_submitted", "submitted", "under review", "approved", "pending payment", "payment pending"].includes(st309))
      throw new Error("proof-not-submitted309"); // approve only real submitted proof (or correction)
    const prevViews338 = typeof d.countedViews === "number" && Number.isFinite(d.countedViews)
      ? d.countedViews : 0;
    if (views < prevViews338) throw new Error("views-decreased338"); // i338 (1.3) counted views monotonic — lower the amount instead, never rewrite counted history
    const paidCents311 = Number.isInteger(d.paidCents311) ? Number(d.paidCents311) : 0;
    if (amountCents < paidCents311) throw new Error("amount-below-paid311"); // i311 already-paid money cannot be un-earned
    // i371 approved amount freezes once pending payment / reserved for
    // a payout request: changing it would break the declared gross /
    // reservation the promoter already withdrew against.
    if (amountCents !== centsOf250(d)
        && ["pending payment", "payment pending"].includes(st309))
      throw new Error("amount-frozen371");
    if (amountCents !== centsOf250(d) && typeof d.creatorUid === "string" && d.creatorUid) {
      const uSnap371 = await tx.get(doc(db, "users", d.creatorUid));
      const reserved371 = uSnap371.exists()
        && Number.isInteger(uSnap371.data().payoutReservedCents234)
        ? Number(uSnap371.data().payoutReservedCents234) : 0;
      if (reserved371 > 0) throw new Error("amount-frozen371");
    }
    const cap309 = Number.isInteger(d.capCents309) && Number(d.capCents309) > 0 ? Number(d.capCents309) : capCents309;
    if (cap309 <= 0 && amountCents > 0 && !overrideCap311) throw new Error("cap-unknown311"); // i311 unknown cap is not unlimited
    if (cap309 > 0 && amountCents > cap309) throw new Error("amount-above-cap309"); // per-slot cap is a hard cap
    const prevLedger = Array.isArray(d.viewLedger308) ? d.viewLedger308 : [];
    // i319 ledger sits on the promoter-readable order doc: its note is
    // internal, so new entries carry no note text (legacy entries stand).
    const ledger = [...prevLedger,
      { date: new Date().toISOString().slice(0, 10), views, note: "" }].slice(-50);
    tx.update(doc(db, "orders", order.id), {
      countedViews: views, amountCents, viewLedger308: ledger,
      // i309 "pending payment" is the available/withdrawable state in
      // Earnings+Wallet; plain "approved" there means still pending.
      ...(approve ? { status: "pending payment", proofApprovedAt308: new Date().toISOString() } : {}),
      updatedAt: serverTimestamp(),
    });
    // i319 (0.8) internal note moves to admin-only adminNotes/{orderId}
    // in the SAME transaction — never on the promoter-readable order.
    if (withNote319 && note319)
      tx.set(doc(db, "adminNotes", order.id),
        { orderId: order.id, countedViewsNote319: note319, updatedAt: serverTimestamp() },
        { merge: true });
  }), 8000);
  try { await run319(true);
    if (approve && order.creatorUid) { // i362 sync failure surfaced, never swallowed
      try { await syncPayoutLedger353(order.creatorUid); }
      catch { throw new Error("ledger-sync-failed362"); } // views/amount saved, ledger anchor stale
    }
  }
  catch (e319) {
    // i319 backward compat: until the adminNotes rules are published the
    // note write is denied; money/views must not be blocked by note
    // storage, so retry without the note anywhere and say so honestly.
    const code319 = String((e319 as { code?: string })?.code || (e319 as Error)?.message || "");
    if (!note319 || !/permission-denied|PERMISSION_DENIED/.test(code319)) throw e319;
    await run319(false);
    throw new Error("admin-note-rules-pending319"); // views saved, note NOT saved
  }
}
export async function requestRevision308(id: string, note: string) {
  if (!note.trim()) throw new Error("revision-note-required");
  const { db } = await import("@/lib/firebase");
  const { doc, runTransaction, serverTimestamp } = await import("firebase/firestore");
  await timeout(runTransaction(db, async (tx) => { // i309 revision only from submitted proof
    const snap = await tx.get(doc(db, "orders", id));
    if (!snap.exists()) throw new Error("order-not-found");
    const st309 = normStatus98(String(snap.data().status || ""));
    if (!["proof submitted", "proof_submitted", "submitted", "under review", "revision requested"].includes(st309))
      throw new Error("proof-not-submitted309");
    tx.update(doc(db, "orders", id), { status: "Revision requested", adminNote: note.trim().slice(0, 500), updatedAt: serverTimestamp() });
  }), 8000);
}
export async function decideExtension308(order: OrderDoc, index: number, confirm: boolean) {
  const { db } = await import("@/lib/firebase");
  const { doc, runTransaction, serverTimestamp } = await import("firebase/firestore");
  await timeout(runTransaction(db, async (tx) => { // i309 decide on fresh extensions, never clobber new requests
    const snap = await tx.get(doc(db, "orders", order.id));
    if (!snap.exists()) throw new Error("order-not-found");
    const st313 = normStatus98(String(snap.data().status || ""));
    if (["cancelled", "canceled", "rejected", "declined", "expired", "withdrawn", "paid", "payment sent", "payout sent"].includes(st313)
        || st313.includes("disput")) throw new Error("order-closed309"); // i313 extension never revives closed/paid/disputed
    const exts = normaliseExtensions(snap.data().extensionRequests);
    if (!exts[index] || exts[index].status !== "requested") throw new Error("extension-not-pending309");
    const next = exts.map((e, i) => i === index ? { ...e, status: confirm ? "confirmed" as const : "declined" as const } : e);
    tx.update(doc(db, "orders", order.id), {
      extensionRequests: next,
      ...(confirm ? { deliveryDate: next[index].newDate } : {}),
      updatedAt: serverTimestamp(),
    });
  }), 8000);
}
export async function decideCancel308(order: OrderDoc, approve: boolean) {
  const { db } = await import("@/lib/firebase");
  const { doc, runTransaction, serverTimestamp } = await import("firebase/firestore");
  let creator371 = "";
  await timeout(runTransaction(db, async (tx) => { // i309 cancel only a pending request, never available/paid money; slot freed
    const snap = await tx.get(doc(db, "orders", order.id));
    if (!snap.exists()) throw new Error("order-not-found");
    const d = snap.data();
    creator371 = String(d.creatorUid || ""); // i371
    if (d.cancelRequestStatus !== "requested") throw new Error("cancel-not-pending309");
    const money309 = orderMoneyState98(String(d.status || ""));
    const paidCents313 = Number.isInteger(d.paidCents311) ? Number(d.paidCents311) : 0;
    if (approve && (money309 === "paid" || money309 === "available" || paidCents313 > 0
        || (centsOf250(d) > 0 && d.proofApprovedAt308))) // i313 approved/partial money never cancelled away
      throw new Error("order-money-released309");
    const campRef309 = approve && typeof d.campaignId === "string" && d.campaignId ? doc(db, "campaigns", d.campaignId) : null;
    const campSnap309 = campRef309 ? await tx.get(campRef309) : null;
    const appRef309 = approve && typeof d.applicationId === "string" && d.applicationId ? doc(db, "applications", d.applicationId) : null;
    const appSnap309 = appRef309 ? await tx.get(appRef309) : null;
    tx.update(doc(db, "orders", order.id), {
      cancelRequestStatus: approve ? "approved" : "rejected",
      ...(approve ? { status: "cancelled" } : {}),
      updatedAt: serverTimestamp(),
    });
    // i319 no double slot-free: decrement ONLY while the application is
    // still selected (a prior cancel/dispute close already freed it).
    if (appRef309 && appSnap309?.exists() && appSnap309.data().status === "selected") {
      if (campRef309 && campSnap309?.exists()) {
        const sel309 = Number.isInteger(campSnap309.data().selectedCount239) ? Number(campSnap309.data().selectedCount239) : 0;
        tx.update(campRef309, { selectedCount239: Math.max(0, sel309 - 1), updatedAt: serverTimestamp() });
      }
      tx.update(appRef309, { status: "withdrawn", updatedAt: serverTimestamp() });
    }
  }), 8000);
  if (approve && creator371) { // i371 cancelled order leaves gross: re-anchor
    try { await syncPayoutLedger353(creator371); }
    catch { throw new Error("ledger-sync-failed362"); }
  }
}
function mapPayout329(id: string, d: Record<string, unknown>): PayoutDoc {
  const ca = d.createdAt as { toDate?: () => Date } | string | undefined;
  return { id, amountCents: Number.isInteger(d.amountCents) ? Number(d.amountCents) : undefined,
    amount: centsOf250(d) / 100, method: String(d.method || ""),
    account: String(d.account || ""), status: String(d.status || "requested"),
    ownerUid: String(d.ownerUid || ""),
    createdAt: typeof ca === "string" ? ca : ca?.toDate ? ca.toDate().toISOString() : undefined,
    reference: typeof d.reference === "string" ? d.reference : undefined,
    holderName: typeof d.holderName === "string" ? d.holderName : undefined,
    paidCents322: Number.isInteger(d.paidCents322) ? Number(d.paidCents322) : undefined, // i322
    grossCents234: Number.isInteger(d.grossCents234) ? Number(d.grossCents234) : undefined, // i324 declared snapshot
    receipts322: mapReceipts322(d.receipts322) };
}
// i329 (0.9) payouts: pending segment FIRST oldest (a pending payout
// can never hide past the cap behind paid history), then the rest;
// 50/page cursor. Pending count/total come from count queries.
export async function fetchAdminPayouts308(cursor329?: AdminCursor329 | null):
  Promise<AdminPage329<PayoutDoc>> {
  return adminPage329({ col: "payoutRequests",
    actionable: { field: "status",
      values: ["requested", "processing", "pending", "approved", "scheduled", "in progress"] }, // i371
    map: mapPayout329, key: (x) => x.id,
    sort: (a, b) => { const pa = payoutStatus98(a.status), pb = payoutStatus98(b.status); // i311 pending oldest, paid newest
      const rank = (x: string) => x === "pending" ? 0 : x === "unknown" ? 1 : x === "paid" ? 2 : 3;
      if (rank(pa) !== rank(pb)) return rank(pa) - rank(pb);
      return pa === "paid" ? String(b.createdAt || "").localeCompare(String(a.createdAt || ""))
        : byCreatedAsc311(a, b); } }, cursor329);
}
// i308 admin notification producer (rules: notifications create is admin-only)
export async function createNotification308(ownerUid: string, icon: string, text: string, href = "/dashboard", eventKey311?: string) {
  if (!ownerUid || !text.trim()) return;
  const { db } = await import("@/lib/firebase");
  const { doc, runTransaction, serverTimestamp } = await import("firebase/firestore");
  // i311 deterministic id from event key (once-only transitions dedupe);
  // repeatable/manual sends pass a nonce key from the caller.
  const key311 = eventKey311 || `nonce-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  const id311 = `notif-${hash311(ownerUid + "|" + key311)}`;
  await timeout(runTransaction(db, async (tx) => {
    const ref311 = doc(db, "notifications", id311);
    if ((await tx.get(ref311)).exists()) return; // create-if-absent no-op
    tx.set(ref311, { ownerUid, icon: icon.slice(0, 8), text: text.trim().slice(0, 300),
      href: safeInternalHref311(href), read: false, createdAt: serverTimestamp() });
  }), 8000);
}
export type AdminUser308 = { uid: string; name: string; username: string; category: string; location: string;
  verified: boolean; verificationStatus: string; publicVisible: boolean; platforms: string[];
  socials: Record<string, string>; followers: string; bio: string; createdAt?: string;
  suspended: boolean; // i315 users.suspended, merged below
  walletChangedAt324?: string; walletFirstAt324?: string; walletChangeCount324?: number;
  payoutReservedCents234?: number; walletNums324?: Record<string, string> }; // i324 (0.1+0.5) admin flags
function mapAdminUser329(uid: string, d: Record<string, unknown>,
  u: Record<string, unknown> | undefined): AdminUser308 {
  return { uid, name: String(d.name || "Promoter"), username: String(d.username || ""),
    category: String(d.category || ""), location: String(d.location || ""),
    verified: d.verified === true, verificationStatus: String(d.verificationStatus || ""),
    publicVisible: d.publicVisible === true, suspended: u?.suspended === true, // i315
    walletChangedAt324: isoOf311(u?.walletChangedAt324) || undefined, // i324
    walletFirstAt324: isoOf311(u?.walletFirstAt324) || undefined,
    walletChangeCount324: Number.isInteger(u?.walletChangeCount324)
      ? Number(u?.walletChangeCount324) : undefined,
    payoutReservedCents234: Number.isInteger(u?.payoutReservedCents234)
      ? Number(u?.payoutReservedCents234) : undefined,
    walletNums324: sanitizeWallet177(u?.payoutWallet177).nums,
    platforms: Array.isArray(d.platforms) ? (d.platforms as string[]) : [],
    socials: (d.socials && typeof d.socials === "object") ? (d.socials as Record<string, string>) : {},
    followers: String(d.followers || "—"), bio: String(d.bio || ""),
    createdAt: isoOf311(d.createdAt) || undefined };
}
// i329 (0.9) promoters: creators ordered 50/page; suspended/wallet/
// counter merged from users docs for THIS page's uids only (failure
// stays loud, never fake-unsuspended / fake-no-cooling).
export async function fetchAdminUsers308(cursor329?: AdminCursor329 | null,
  totalHint329?: number | null): Promise<AdminPage329<AdminUser308>> {
  const page = await adminPage329({ col: "creators", totalHint: totalHint329,
    map: (id, d) => mapAdminUser329(id, d, undefined), key: (u) => u.uid,
    sort: (a, b) => a.name.localeCompare(b.name) || a.uid.localeCompare(b.uid) }, cursor329); // i311 name asc within page
  const usersByUid = await fetchDocsByIds329("users", page.items.map((u) => u.uid), 50);
  page.items = page.items.map((u) => {
    const merged = mapAdminUser329(u.uid, {}, usersByUid.get(u.uid));
    return { ...u, suspended: merged.suspended,
      walletChangedAt324: merged.walletChangedAt324,
      walletFirstAt324: merged.walletFirstAt324,
      walletChangeCount324: merged.walletChangeCount324,
      payoutReservedCents234: merged.payoutReservedCents234,
      walletNums324: merged.walletNums324 };
  });
  return page;
}
// i360 targeted promoter lookups for a queue page (cap 50 reads per
// collection, chunked 30+20): name/suspended/wallet/counter.
export async function fetchAdminUsersByIds329(uids: string[]): Promise<AdminUser308[]> {
  const [creators, users] = await Promise.all([
    fetchDocsByIds329("creators", uids, 50),
    fetchDocsByIds329("users", uids, 50),
  ]);
  return [...creators.entries()].map(([uid, d]) => mapAdminUser329(uid, d, users.get(uid)));
}
// i362 payout preflight support: hold flags + ledger anchors for the
// pending owners on this page (cap 50 each, chunked). Failure = ok:false
// (unknown shown honestly, never a fake "no hold").
export async function fetchPayoutPreflight362(uids: string[]):
  Promise<{ ok: boolean; holds: Record<string, boolean>;
    ledgers: Record<string, { grossCents: number; heldCents: number } | null> }> {
  try {
    const [adm, led] = await Promise.all([
      fetchDocsByIds329("promoterAdmin341", uids, 50),
      fetchDocsByIds329("payoutLedger353", uids, 50)]);
    const holds: Record<string, boolean> = {};
    const ledgers: Record<string, { grossCents: number; heldCents: number } | null> = {};
    for (const uid of [...new Set(uids.filter(Boolean))]) {
      holds[uid] = adm.get(uid)?.payoutHold343 === true;
      const l = led.get(uid);
      ledgers[uid] = l ? { grossCents: Number.isInteger(l.grossCents353) ? Number(l.grossCents353) : 0,
        heldCents: Number.isInteger(l.heldCents353) ? Number(l.heldCents353) : 0 } : null;
    }
    return { ok: true, holds, ledgers };
  } catch { return { ok: false, holds: {}, ledgers: {} }; }
}
export async function setPublicVisible308(uid: string, visible: boolean) {
  const { db } = await import("@/lib/firebase");
  const { doc, runTransaction } = await import("firebase/firestore");
  await timeout(runTransaction(db, async (tx) => { // i313 verify-check + both docs atomic
    const snap = await tx.get(doc(db, "creators", uid));
    const uSnap315 = visible ? await tx.get(doc(db, "users", uid)) : null;
    if (visible && uSnap315?.exists() && uSnap315.data().suspended === true)
      throw new Error("promoter-suspended315"); // i315 suspended stays hidden until unsuspended
    if (visible && (!snap.exists() || snap.data().verified !== true))
      throw new Error("promoter-not-verified309"); // i309 only verified promoters shown publicly
    tx.set(doc(db, "creators", uid), { publicVisible: visible }, { merge: true });
    tx.set(doc(db, "users", uid), { publicVisible: visible }, { merge: true });
  }), 8000);
}
// i315 admin suspend/unsuspend. Suspended flag lives ONLY on users/{uid}
// (never mirrored to creators, where the owner could clear it); suspending
// also unpublishes both docs. Unsuspending does NOT auto-republish —
// showing publicly stays the separate verified-only action. Audit log +
// promoter notification go through the admin page act() helper, same as
// every other admin action.
export async function setSuspended308(uid: string, suspended: boolean) {
  const { auth, db } = await import("@/lib/firebase");
  if (suspended && auth.currentUser?.uid === uid)
    throw new Error("cannot-suspend-self315"); // i315 admin never locks themselves out
  const { doc, writeBatch, serverTimestamp } = await import("firebase/firestore");
  const b315 = writeBatch(db);
  b315.set(doc(db, "users", uid), { suspended,
    ...(suspended ? { publicVisible: false } : {}),
    suspendedUpdatedAt: serverTimestamp() }, { merge: true });
  if (suspended)
    b315.set(doc(db, "creators", uid), { publicVisible: false }, { merge: true });
  await timeout(b315.commit(), 8000);
}
// i368 suspend/unsuspend + reason in ONE batch: users flag, creators
// unpublish, and promoterAdmin341.suspendReason341 can never half-apply
// (old flow wrote suspend, then reason separately). Unsuspend clears
// the stale reason in the same batch. Self-suspend still impossible.
export async function setSuspendedAtomic368(uid: string, suspended: boolean, reason368 = "") {
  const { auth, db } = await import("@/lib/firebase");
  if (suspended && auth.currentUser?.uid === uid)
    throw new Error("cannot-suspend-self315");
  const { doc, writeBatch, serverTimestamp } = await import("firebase/firestore");
  const b368 = writeBatch(db);
  b368.set(doc(db, "users", uid), { suspended,
    ...(suspended ? { publicVisible: false } : {}),
    suspendedUpdatedAt: serverTimestamp() }, { merge: true });
  if (suspended)
    b368.set(doc(db, "creators", uid), { publicVisible: false }, { merge: true });
  b368.set(doc(db, "promoterAdmin341", uid),
    { uid, suspendReason341: suspended ? reason368.trim().slice(0, 500) : "",
      updatedAt: serverTimestamp() }, { merge: true }); // i368 cleared on unsuspend
  await timeout(b368.commit(), 8000);
}
export type DeletionReq308 = { uid: string; reason: string; at: string; status: string };
// i329 (0.9) deletion requests: filtered + ordered, 50/page.
export async function fetchDeletionRequests308(cursor329?: AdminCursor329 | null):
  Promise<AdminPage329<DeletionReq308>> {
  return adminPage329({ col: "users",
    baseWhere: [["deletionRequest.status", "==", "requested"]],
    map: (id, d) => { const r = (d.deletionRequest || {}) as Record<string, unknown>;
      return { uid: id, reason: String(r.reason || ""), at: String(r.at || ""),
        status: String(r.status || "") }; },
    key: (x) => x.uid,
    sort: (a, b) => String(a.at || "9999").localeCompare(String(b.at || "9999")) }, cursor329); // i311
}
export async function markDeletionHandled308(uid: string) {
  // Auth-account deletion itself stays in Firebase console (no server here)
  const { db } = await import("@/lib/firebase");
  const { doc, setDoc } = await import("firebase/firestore");
  const { getDoc, writeBatch } = await import("firebase/firestore");
  const snap309 = await timeout(getDoc(doc(db, "users", uid)));
  const prev309 = (snap309.data()?.deletionRequest || {}) as Record<string, unknown>;
  if (prev309.status === "handled") return; // i313 idempotent
  if (prev309.status !== "requested") throw new Error("deletion-not-requested313"); // i313 never hide a profile without a request
  { // i353 fail-closed settlement check, targeted existence queries.
    const fs353 = await import("firebase/firestore");
    const exists353 = async (col: string, field: string, values: string[]) => {
      const snap = await timeout(fs353.getDocs(fs353.query(fs353.collection(db, col),
        fs353.where(field, "==", uid), fs353.where("status", "in", values), fs353.limit(1))));
      return !snap.empty; };
    try {
      if (await exists353("payoutRequests", "ownerUid",
            ["requested", "processing", "approved", "pending", "scheduled", "in progress"])
        || await exists353("disputes", "raisedBy", ["open"])
        || await exists353("orders", "creatorUid",
            ["pending payment", "payment pending", "completed", "complete"]))
        throw new Error("deletion-balance343");
    } catch (e353) {
      if ((e353 as Error)?.message === "deletion-balance343") throw e353;
      throw new Error("deletion-settlement-unverifiable353");
    } }
  const b309 = writeBatch(db); // i309 keep reason/at, and unpublish the profile
  b309.set(doc(db, "users", uid),
    { deletionRequest: { ...prev309, status: "handled", handledAt: new Date().toISOString() }, publicVisible: false }, { merge: true });
  b309.set(doc(db, "creators", uid), { publicVisible: false }, { merge: true });
  await timeout(b309.commit(), 8000);
}
export type ContactMsg308 = { id: string; topic: string; email: string; reference: string; message: string; status: string; senderUid: string; createdAt?: string };
// i329 (0.9) contact inbox: open segment first, ordered, 50/page.
export async function fetchAdminContactMessages308(cursor329?: AdminCursor329 | null):
  Promise<AdminPage329<ContactMsg308>> {
  return adminPage329({ col: "contactMessages",
    actionable: { field: "status", values: ["open"] },
    map: (id, d) => ({ id, topic: String(d.topic || ""), email: String(d.email || ""),
      reference: String(d.reference || ""), message: String(d.message || ""),
      status: String(d.status || "open"), senderUid: String(d.senderUid || ""),
      createdAt: isoOf311(d.createdAt) || undefined }),
    key: (m) => m.id,
    sort: (a, b) => (a.status === "open" ? 0 : 1) - (b.status === "open" ? 0 : 1)
      || byCreatedAsc311(a, b) }, cursor329); // i311 open FIFO
}
export async function setContactStatus308(id: string, status: string) {
  if (!["open", "closed"].includes(status)) throw new Error("contact-status-invalid313");
  const { db } = await import("@/lib/firebase");
  const { doc, updateDoc, serverTimestamp } = await import("firebase/firestore");
  await timeout(updateDoc(doc(db, "contactMessages", id), { status, updatedAt: serverTimestamp() }), 8000);
}
export type AdminReview308 = ReviewDoc & { creatorUsername: string };
// i329 (0.9) reviews: newest first, 50/page.
export async function fetchAdminReviews308(cursor329?: AdminCursor329 | null):
  Promise<AdminPage329<AdminReview308>> {
  return adminPage329({ col: "reviews", dir: "desc",
    map: (id, d) => ({ id, name: String(d.brandName || d.name || "Review"),
      stars: typeof d.stars === "number" ? d.stars : 5, text: String(d.text || ""),
      creatorUsername: String(d.creatorUsername || ""),
      createdAt: isoOf311(d.createdAt) || undefined,
      when: (d.createdAt as { toDate?: () => Date })?.toDate
        ? (d.createdAt as { toDate: () => Date }).toDate().toLocaleDateString("en-GB") : "" }),
    key: (r) => r.id,
    sort: (a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || ""))
      || a.id.localeCompare(b.id) }, cursor329); // i311 newest
}
export async function deleteReview308(id: string) {
  const { db } = await import("@/lib/firebase");
  const { doc, deleteDoc } = await import("firebase/firestore");
  await timeout(deleteDoc(doc(db, "reviews", id)), 8000);
}
// i308 dispute decision also updates the order (promoter-only model:
// release earnings to the promoter, or close without release)
// i319 (0.7) outcome discipline: a written reason (>= 3 chars) and the
// admin-confirmed amount are REQUIRED for both outcomes; the confirmed
// amount must match the FRESH order cents inside the transaction (stale
// UI can never release/close a different amount than the admin saw), a
// proof-less release is blocked, the outcome record is written on the
// dispute, and the slot is freed at most once.
export async function resolveDispute308(disputeId: string, orderId: string, releaseToPromoter: boolean,
  opts319?: { reason319?: string; confirmedAmountCents319?: number }) {
  const reason319 = String(opts319?.reason319 || "").trim().slice(0, 500);
  if (reason319.length < 3) throw new Error("dispute-reason-required319");
  const confirmed319 = opts319?.confirmedAmountCents319;
  if (!Number.isInteger(confirmed319) || Number(confirmed319) < 0)
    throw new Error("dispute-amount-confirm-required319");
  const { db } = await import("@/lib/firebase");
  const { doc, runTransaction, serverTimestamp } = await import("firebase/firestore");
  let creator371 = "";
  await timeout(runTransaction(db, async (tx) => { // i309 open disputes only, paid orders untouched
    const dSnap = await tx.get(doc(db, "disputes", disputeId));
    if (!dSnap.exists()) throw new Error("dispute-not-found");
    if (String(dSnap.data().status || "") !== "open") throw new Error("dispute-already-resolved309");
    if (orderId && String(dSnap.data().orderId || "") !== orderId) throw new Error("dispute-order-mismatch313"); // i313 pair must match
    const oRef = orderId ? doc(db, "orders", orderId) : null;
    const oSnap = oRef ? await tx.get(oRef) : null;
    const od319 = oSnap?.exists() ? oSnap.data() : null;
    creator371 = String(od319?.creatorUid || dSnap.data().raisedBy || ""); // i371 ledger sync target
    const freshCents319 = od319 ? centsOf250(od319) : 0;
    if (confirmed319 !== freshCents319) throw new Error("dispute-amount-changed319"); // i319 confirm = fresh cents
    // i314 close-without-release frees slot + lets promoter reapply (like cancel)
    const campRef314 = !releaseToPromoter && od319?.campaignId
      ? doc(db, "campaigns", String(od319.campaignId)) : null;
    const campSnap314 = campRef314 ? await tx.get(campRef314) : null;
    const appRef314 = !releaseToPromoter && od319?.applicationId
      ? doc(db, "applications", String(od319.applicationId)) : null;
    const appSnap314 = appRef314 ? await tx.get(appRef314) : null;
    if (od319 && orderMoneyState98(String(od319.status || "")) === "paid")
      throw new Error("order-already-paid");
    if (releaseToPromoter && od319
        && orderMoneyState98(String(od319.status || "")) === "excluded")
      throw new Error("order-closed309"); // i313 release never resurrects a cancelled order
    const remaining371 = freshCents319
      - (od319 && Number.isInteger(od319.paidCents311) ? Number(od319.paidCents311) : 0);
    if (releaseToPromoter && remaining371 <= 0) // i371 release only the REMAINING unpaid part
      throw new Error("dispute-release-zero368");
    if (releaseToPromoter) { // i319 proof-less release blocked: no proof, no money out
      const proof319 = (od319?.proof && typeof od319.proof === "object")
        ? String((od319.proof as Record<string, unknown>).liveLink || "") : "";
      if (!od319 || !(String(od319.proofLink || "").trim() || proof319.trim() || od319.proofApprovedAt308))
        throw new Error("dispute-release-no-proof319");
    }
    if (!releaseToPromoter && od319) { // i311 close-without-release never erases paid/available money
      const paid311 = Number.isInteger(od319.paidCents311) ? Number(od319.paidCents311) : 0;
      if (paid311 > 0 || (orderMoneyState311(String(od319.status || "")) === "available" && centsOf250(od319) > 0)
          || (String(od319.status || "").toLowerCase().includes("disput") && centsOf250(od319) > 0 && paid311 > 0))
        throw new Error("dispute-close-blocked311");
      // money available before dispute froze it: amount set + proof was approved
      if (centsOf250(od319) > 0 && od319.proofApprovedAt308) throw new Error("dispute-close-blocked311");
    }
    tx.update(doc(db, "disputes", disputeId),
      { status: releaseToPromoter ? "resolved-promoter" : "resolved-closed",
        resolutionReason319: reason319,
        resolvedAmountCents319: releaseToPromoter ? remaining371 : freshCents319, // i371 released = remaining
        updatedAt: serverTimestamp() });
    if (oRef && od319) tx.update(oRef, {
      // release = pending payment (available in Payment Overview/Wallet);
      // close without release = cancelled (excluded, never frozen forever)
      status: releaseToPromoter ? "pending payment" : "cancelled",
      adminNote: (releaseToPromoter ? "Dispute resolved: earnings released." : "Dispute closed without release.")
        + " Reason: " + reason319, // i319 promoter-visible outcome text only
      updatedAt: serverTimestamp(),
    });
    // i319 no double slot-free: decrement ONLY while the application is
    // still selected (cancel/dispute-close may already have freed it).
    if (appRef314 && appSnap314?.exists() && appSnap314.data().status === "selected") {
      if (campRef314 && campSnap314?.exists()) {
        const sel314 = Number.isInteger(campSnap314.data().selectedCount239) ? Number(campSnap314.data().selectedCount239) : 0;
        tx.update(campRef314, { selectedCount239: Math.max(0, sel314 - 1), updatedAt: serverTimestamp() });
      }
      tx.update(appRef314, { status: "withdrawn", updatedAt: serverTimestamp() });
    }
  }), 8000);
  if (creator371) { // i371 dispute outcome moves gross: re-anchor ledger
    try { await syncPayoutLedger353(creator371); }
    catch { throw new Error("ledger-sync-failed362"); } // decision saved, ledger stale
  }
}
