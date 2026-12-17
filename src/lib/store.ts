// Firestore wiring with graceful demo fallback (iteration 3).
// Reads: creators/campaigns collections when present; else labelled demo data.
// Writes throw on failure so UI can show honest demo/error states.
import { creators as demoCreators, campaigns as demoCampaigns, type Creator, type Campaign } from "@/lib/data";
import { normalizeRights, type RightsMap, type ProofState } from "@/lib/proof";
import { mergeShortlist, normaliseDigest, type DigestPrefs, type HoldRequest } from "@/lib/growth";
import { normaliseNotifPrefs, type NotifPrefs } from "@/lib/ops";
import { normalisePortfolio, type PortfolioItem } from "@/lib/showcase";
import { normaliseAssetPack } from "@/lib/control";
import { normaliseRevisions, normaliseExtensions, normaliseRevisionsIncluded, type RevisionRequest, type ExtensionRequest } from "@/lib/delivery";

const timeout = <T,>(p: Promise<T>, ms = 6000) =>
  Promise.race([p, new Promise<never>((_, rej) => setTimeout(() => rej(new Error("firestore-timeout")), ms))]);

function mapCreator(id: string, d: Record<string, unknown>): Creator {
  const s = (k: string, fb: string) => (typeof d[k] === "string" && d[k] ? (d[k] as string) : fb);
  const n = (k: string, fb: number) => (typeof d[k] === "number" ? (d[k] as number) : fb);
  return {
    id, username: s("username", id), name: s("name", "Creator"), category: s("category", "Comedy & Entertainment"),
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
  return {
    id, title: s("title", "Campaign"), brand: s("brand", "Brand"), category: s("category", "Comedy & Entertainment"),
    budget: n("budget", 0), creatorsNeeded: Math.max(1, Math.floor(n("creatorsNeeded", 1))), applied: n("applied", 0),
    selected: Number.isInteger(d.selectedCount239) ? Math.max(0, Number(d.selectedCount239)) : n("selected", 0), // i308 selected slots were dropped in mapping
    ratePerMillion: typeof d.ratePerMillion === "number" && Number.isFinite(d.ratePerMillion) && d.ratePerMillion > 0 ? d.ratePerMillion
      : Number.isInteger(d.ratePerMillionCents) && Number(d.ratePerMillionCents) > 0 ? Number(d.ratePerMillionCents) / 100 : undefined, // i308 cents fallback
    deadline: s("deadline", "Open"), desc: s("desc", s("brief", "")), funded: d.funded === true,
    platform: s("platform", "Facebook"), status: s("status","live"), deadlineDate: s("deadlineDate",""), rights: d.rights ? normalizeRights(d.rights) : undefined, assetPack: normaliseAssetPack(d.assetPack),
  };
}

export async function fetchCreators(): Promise<{ items: Creator[]; live: boolean }> {
  try {
    const { db } = await import("@/lib/firebase");
    const { collection, getDocs, query, where, limit } = await import("firebase/firestore");
    const snap = await timeout(getDocs(query(collection(db, "creators"), where("publicVisible", "==", true), limit(100))));
    const items = snap.docs.map((x) => mapCreator(x.id, x.data()));
    if (items.length) return { items, live: true };
  } catch { /* fall through to demo */ }
  return { items: demoCreators, live: false };
}
export async function fetchCreator(username: string): Promise<{ item: Creator | null; live: boolean; error291?: boolean }> { // i291 failure distinct from unknown promoter
  const demo = demoCreators.find((c) => c.username === username || c.id === username) || null;
  try {
    const { db } = await import("@/lib/firebase");
    const { collection, getDocs, query, where, limit } = await import("firebase/firestore");
    const snap = await timeout(getDocs(query(collection(db, "creators"), where("username", "==", username), where("publicVisible", "==", true), limit(1)))); // i268 rules are not filters: unconstrained list is denied, public profile query must constrain publicVisible
    if (!snap.empty) return { item: mapCreator(snap.docs[0].id, snap.docs[0].data()), live: true };
  } catch { return { item: demo, live: false, error291: !demo }; } // i291 query failure/timeout is unavailable, never proof of not-found
  return { item: demo, live: false };
}
export async function fetchCampaigns(): Promise<{ items: Campaign[]; live: boolean; error270?: boolean }> { // i270 failure vs empty-live distinct, never claim none exist on error
  try {
    const { db } = await import("@/lib/firebase");
    const { collection, getDocs, query, limit } = await import("firebase/firestore");
    const snap = await timeout(getDocs(query(collection(db, "campaigns"), limit(100))));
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
    if (snap.exists()) { const item252 = mapCampaign(snap.id, snap.data()); if (["draft","hidden","paused","cancelled","canceled","closed","completed","expired"].includes(String(item252.status||"live").toLowerCase())) return { item: null, live: false }; return { item: item252, live: true }; } // i252 draft detail containment, same as list
  } catch { /* not found */ }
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
  if (!campaignId || campaignId.startsWith("demo-")) throw new Error("sample-or-missing-campaign");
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
    if (dl309 && dl309 < new Date().toISOString().slice(0, 10)) throw new Error("campaign-deadline-passed");
    const snap = await tx.get(ref);
    if (snap.exists() && !/withdraw|reject|declin/i.test(String(snap.data().status || "")))
      throw new Error("duplicate-application");
    // i236 allowlist producer: legacy brandUid/caller extras never stored
    tx.set(ref, { campaignId, campaignTitle: String(f.campaignTitle || "Campaign").slice(0,160),
      pitch: String(f.pitch || "").slice(0,2000), price: 0, // i248 rate is Iftopia-set per million counted views; promoter never declares a price
      platformLink: String(f.platformLink || "").slice(0,300), // i273 required form link actually stored, capped
      expectedViews: typeof f.expectedViews === "number" ? f.expectedViews : 0,
      deliveryDate: String(f.deliveryDate || "").slice(0,40), briefVersion: String(f.briefVersion || "").slice(0,80),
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
export async function usernameTaken(username: string): Promise<boolean | null> {
  try {
    const { db } = await import("@/lib/firebase");
    const { collection, getDocs, query, where, limit } = await import("firebase/firestore");
    const snap = await timeout(getDocs(query(collection(db, "creators"), where("username", "==", username), limit(1))), 4000);
    return !snap.empty;
  } catch { return null; }
}

// Iteration 98: username availability must not claim "free" from the
// reserved list alone — check Firestore, ignoring the owner's own doc.
export async function usernameTakenByOther98(username: string, uid?: string): Promise<boolean | null> {
  try {
    const { db } = await import("@/lib/firebase");
    const { collection, getDocs, query, where, limit } = await import("firebase/firestore");
    const snap = await timeout(getDocs(query(collection(db, "creators"), where("username", "==", username), limit(5))), 4000);
    return snap.docs.some((x) => x.id !== uid);
  } catch { return null; }
}

// ---- Iteration 4: profile/packages persistence, pipeline, orders, admin ----
export type ProfileForm = { name: string; username?: string; category: string; district?: string; bio: string; facebook: string; tiktok: string; youtube: string; instagram?: string; portfolio?: PortfolioItem[]; tagline?: string; dob?: string; gender?: string; x?: string; payoutMethod?: string; payoutNumber?: string; [k: string]: unknown };
export type PkgForm = { name: string; price: number; days: number; desc: string; rights?: RightsMap; revisions?: number };

export async function saveCreatorProfile(uid: string, f: ProfileForm, visible: boolean | null, pct: number) {
  const { db } = await import("@/lib/firebase");
  const { doc, setDoc, serverTimestamp } = await import("firebase/firestore");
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
  const userDoc: Record<string, unknown> = { profile: f, profileComplete: pct };
  if (visible !== null) userDoc.publicVisible = visible;
  const { writeBatch } = await import("firebase/firestore"); const b247 = writeBatch(db); // i247 atomic: creators+users never diverge on partial failure
  b247.set(doc(db, "creators", uid), creatorDoc, { merge: true });
  b247.set(doc(db, "users", uid), userDoc, { merge: true });
  await timeout(b247.commit(), 8000);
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
  const { db } = await import("@/lib/firebase");
  const { doc, setDoc, serverTimestamp } = await import("firebase/firestore");
  const { writeBatch } = await import("firebase/firestore"); const b232 = writeBatch(db); // i232 atomic
  b232.set(doc(db, "users", uid), { verificationStatus: "pending", verificationRequestedAt: serverTimestamp() }, { merge: true });
  b232.set(doc(db, "creators", uid), { verificationStatus: "pending" }, { merge: true });
  await timeout(b232.commit(), 8000);
}
export async function savePackages(uid: string, rawPkgs: PkgForm[]) {
  const pkgs = rawPkgs.map((p) => ({ ...p, revisions: normaliseRevisionsIncluded(p.revisions) }));
  const { db } = await import("@/lib/firebase");
  const { doc, setDoc, serverTimestamp } = await import("firebase/firestore");
  const fromPrice = pkgs.length ? Math.min(...pkgs.map((p) => p.price || 0)) : 0;
  const { writeBatch } = await import("firebase/firestore"); const b247p = writeBatch(db); // i247 atomic packages
  b247p.set(doc(db, "creators", uid), { packages: pkgs, fromPrice, updatedAt: serverTimestamp() }, { merge: true });
  b247p.set(doc(db, "users", uid), { packages: pkgs }, { merge: true });
  await timeout(b247p.commit(), 8000);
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
export type AppDoc = { id: string; campaignId: string; campaignTitle: string; creatorUid: string; creatorName: string; status: string; quote: number; expectedViews: string; reason?: string; pitch?: string; orderId?: string; platformLink?: string; deliveryDate?: string; shortlisted308?: boolean };
function mapApp(id: string, d: Record<string, unknown>): AppDoc {
  const s = (k: string, fb = "") => (typeof d[k] === "string" ? (d[k] as string) : fb);
  return { id, campaignId: s("campaignId"), campaignTitle: s("campaignTitle", "Campaign"), creatorUid: s("creatorUid"), creatorName: s("creatorName", "Creator"), status: s("status", "applied"), quote: typeof d.quote === "number" ? d.quote : typeof d.price === "number" ? d.price : 0, expectedViews: String(d.expectedViews ?? ""), reason: s("reason") || s("rejectionReason"), pitch: s("pitch"), orderId: s("orderId"), platformLink: s("platformLink"), deliveryDate: s("deliveryDate"), shortlisted308: d.shortlisted308 === true };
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
  const { doc, updateDoc, serverTimestamp } = await import("firebase/firestore");
  await timeout(updateDoc(doc(db, "applications", id), { status, updatedAt: serverTimestamp() }), 8000);
}

// i239 admin selection: slot reservation + selected + exactly one order +
// two-way application/order link + audit in ONE transaction. Applying
// never consumes a slot; concurrent selections serialize on campaign doc.
export async function selectApplication239(adminUid: string, applicationId: string): Promise<string> {
  const { db } = await import("@/lib/firebase");
  const { doc, runTransaction, serverTimestamp } = await import("firebase/firestore");
  const appRef = doc(db, "applications", applicationId);
  const orderId = `ord-${applicationId}`.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 140);
  const orderRef = doc(db, "orders", orderId);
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
    if (typeof camp.deadlineDate === "string" && camp.deadlineDate && camp.deadlineDate < new Date().toISOString().slice(0, 10))
      throw new Error("campaign-deadline-passed"); // i309
    const capacity = Number.isFinite(Number(camp.creatorsNeeded)) ? Math.floor(Number(camp.creatorsNeeded)) : 0;
    const selected = Number.isInteger(camp.selectedCount239) ? Number(camp.selectedCount239)
      : Number.isFinite(Number(camp.selected)) ? Math.floor(Number(camp.selected)) : 0; // i309 legacy selected counts too
    if (capacity <= 0 || selected >= capacity) throw new Error("campaign-full");
    const orderSnap = await tx.get(orderRef);
    if (orderSnap.exists()) throw new Error("order-already-exists");
    tx.update(campRef, { selectedCount239: selected + 1, updatedAt: serverTimestamp() });
    tx.update(appRef, { status: "selected", orderId, selectedAt: serverTimestamp(), updatedAt: serverTimestamp() });
    tx.set(orderRef, { applicationId, campaignId: String(app.campaignId), campaignTitle: String(app.campaignTitle || camp.title || "Campaign"),
      title: String(camp.title || app.campaignTitle || "Logo promotion order"), creatorUid: String(app.creatorUid),
      creatorName: String(app.creatorName || "Promoter"), status: "selected", amountCents: 0,
      ratePerMillionCents239: Number.isInteger(camp.ratePerMillionCents) && Number(camp.ratePerMillionCents) > 0 ? Number(camp.ratePerMillionCents) : Number.isFinite(Number(camp.ratePerMillion)) ? Math.round(Number(camp.ratePerMillion) * 100) : 0, // i309 legacy decimal rate
      countedViews: 0, proofLink: "", capCents309: capacity > 0 && Number.isFinite(Number(camp.budget)) ? Math.floor(Number(camp.budget) * 100 / capacity) : 0, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }); // i309 per-slot cap snapshot
    tx.set(doc(db, "auditLogs", `audit-select-${applicationId}`.slice(0,140)),
      { actorUid: adminUid, actor: "admin", action: "application.select239", target: applicationId,
        detail: `order ${orderId} slot ${selected + 1}/${capacity}`, createdAt: serverTimestamp() });
  }), 8000);
  return orderId;
}
export type OrderDoc = { id: string; title: string; withName: string; status: string; amount: number; creatorUid: string; proofLink: string; creatorUsername: string; rights?: RightsMap; rightsFrozenAt?: string; proof?: ProofState; deliveryDate?: string; ratePerMillion?: number; countedViews?: number; campaignId?: string; applicationId?: string; amountCents?: number; revisionsIncluded: number; revisions: RevisionRequest[]; extensions: ExtensionRequest[]; campaignTitle?: string; adminNote?: string; adminFlag?: string; viewLedger308?: { date: string; views: number; note: string }[]; cancelRequestStatus?: string; capCents309?: number };
function mapOrder(id: string, d: Record<string, unknown>): OrderDoc {
  const s = (k: string, fb = "") => (typeof d[k] === "string" ? (d[k] as string) : fb);
  return { id, title: s("packageName", s("title", "Logo promotion order")), withName: s("creatorName", "Creator"), status: s("status", "demo-pending-payment"), amount: Number.isInteger(d.amountCents) ? Number(d.amountCents) / 100 : typeof d.amount === "number" ? d.amount : 0, amountCents: Number.isInteger(d.amountCents) ? Number(d.amountCents) : undefined, applicationId: s("applicationId") || undefined, creatorUid: s("creatorUid"), proofLink: s("proofLink"), creatorUsername: s("creatorUsername"), rights: d.rights ? normalizeRights(d.rights) : undefined, rightsFrozenAt: s("rightsFrozenAt"), proof: (d.proof as ProofState) || undefined, deliveryDate: s("deliveryDate") || undefined, ratePerMillion: typeof d.ratePerMillion === "number" && Number.isFinite(d.ratePerMillion) && d.ratePerMillion > 0 ? d.ratePerMillion
      : Number.isInteger(d.ratePerMillionCents239) && Number(d.ratePerMillionCents239) > 0 ? Number(d.ratePerMillionCents239) / 100 : undefined, // i308 order stores cents239
      countedViews: typeof d.countedViews === "number" && Number.isFinite(d.countedViews) ? Math.max(0, d.countedViews) : undefined, campaignId: s("campaignId") || undefined, revisionsIncluded: normaliseRevisionsIncluded(d.revisionsIncluded), revisions: normaliseRevisions(d.revisionRequests), extensions: normaliseExtensions(d.extensionRequests), campaignTitle: s("campaignTitle") || undefined,
    adminNote: s("adminNote") || undefined, adminFlag: s("adminFlag") || undefined,
    cancelRequestStatus: s("cancelRequestStatus") || undefined,
    capCents309: Number.isInteger(d.capCents309) ? Math.max(0, Number(d.capCents309)) : undefined,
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
  if ("status" in clean && !["Proof submitted","proof_submitted","Revision requested","Dispute open"].includes(String(clean.status)))
    throw new Error("order-status-not-promoter-settable");
  if (!Object.keys(clean).length) throw new Error("order-patch-not-allowed");
  const { db } = await import("@/lib/firebase");
  const { doc, updateDoc, serverTimestamp } = await import("firebase/firestore");
  await timeout(updateDoc(doc(db, "orders", id), { ...clean, updatedAt: serverTimestamp() }), 8000);
}

export type PendingUser = { uid: string; name: string; username: string; category: string; location: string; status: string };
export async function fetchPendingUsers(): Promise<PendingUser[]> {
  const { db } = await import("@/lib/firebase");
  const { collection, getDocs, query, where, limit } = await import("firebase/firestore");
  const snap = await timeout(getDocs(query(collection(db, "creators"), where("verificationStatus", "in", ["pending", "appeal_pending"]), limit(100)))); // i308 appeals join the queue
  return snap.docs.map((x) => { const d = x.data(); return { uid: x.id, name: String(d.name || "Creator"), username: String(d.username || ""), category: String(d.category || ""), location: String(d.location || ""), status: d.verificationStatus === "appeal_pending" ? "Appeal pending" : "Pending review" }; });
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
export type AdminCampaign = { id: string; title: string; brand: string; budget: number; status: string; category?: string; desc?: string; creatorsNeeded?: number; selected?: number; applied?: number; ratePerMillion?: number; platform?: string; deadlineDate?: string; funded?: boolean; assetPack?: import("@/lib/control").AssetPack; rights?: RightsMap };
export async function fetchAdminCampaigns(): Promise<AdminCampaign[]> {
  const { db } = await import("@/lib/firebase");
  const { collection, getDocs, query, limit } = await import("firebase/firestore");
  const snap = await timeout(getDocs(query(collection(db, "campaigns"), limit(100))));
  return snap.docs.map((x) => { const d = x.data(); const m = mapCampaign(x.id, d); return { id: x.id, title: m.title, brand: m.brand, budget: m.budget, status: String(d.status || "draft"), category: m.category, desc: m.desc, creatorsNeeded: m.creatorsNeeded, selected: m.selected, applied: m.applied, ratePerMillion: m.ratePerMillion, platform: m.platform, deadlineDate: m.deadlineDate, funded: m.funded, assetPack: m.assetPack, rights: m.rights }; });
}
export async function setCampaignStatus(id: string, status: string) {
  const { db } = await import("@/lib/firebase");
  const { doc, updateDoc, serverTimestamp } = await import("firebase/firestore");
  await timeout(updateDoc(doc(db, "campaigns", id), { status, updatedAt: serverTimestamp() }), 8000);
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
      href: typeof d.href === "string" && d.href.startsWith("/") ? d.href : "/dashboard",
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
      href: typeof d.href === "string" && d.href.startsWith("/") ? d.href : "/dashboard",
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

export type TicketDoc = { id: string; subject: string; category: string; status: string; body: string; ownerUid: string; replies: { from: string; text: string }[] };
function mapTicket(id: string, d: Record<string, unknown>): TicketDoc {
  const s = (k: string, fb = "") => (typeof d[k] === "string" ? (d[k] as string) : fb);
  return { id, subject: s("subject", "Support ticket"), category: s("category", "General"), status: s("status", "open"),
    body: s("body"), ownerUid: s("ownerUid"),
    replies: Array.isArray(d.replies) ? (d.replies as { from: string; text: string }[]) : [] };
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
    const q = field ? query(collection(db, "tickets"), where(field, "==", uid), limit(100))
      : query(collection(db, "tickets"), limit(100));
    const snap = await timeout(getDocs(q));
    return snap.docs.map((x) => mapTicket(x.id, x.data()));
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
export const fetchAdminTickets = () => queryTickets(null, "", true);
export async function replyTicket(id: string, _from: string, text: string) {
  // i234 sender identity is derived from Firebase Auth, never caller text:
  // a promoter cannot spoof "Support"/admin, admin replies carry admin uid.
  const { auth, db } = await import("@/lib/firebase");
  const me = auth.currentUser; if (!me) throw new Error("not-signed-in");
  const clean239 = text.trim().slice(0, 4000);
  if (!clean239) throw new Error("empty-reply");
  const { doc, runTransaction, serverTimestamp } = await import("firebase/firestore");
  const ref239 = doc(db, "tickets", id);
  await timeout(runTransaction(db, async (tx) => { // i239 append exactly one, duplicate text still appends
    const snap = await tx.get(ref239); if (!snap.exists()) throw new Error("ticket-not-found");
    const replies = Array.isArray(snap.data().replies) ? snap.data().replies : [];
    tx.update(ref239, { replies: [...replies, { from: me.displayName || me.email || "Promoter", fromUid: me.uid,
      text: clean239, at: new Date().toISOString() }], updatedAt: serverTimestamp() });
  }), 8000);
}
export async function setTicketStatus(id: string, status: string) {
  const { db } = await import("@/lib/firebase");
  const { doc, updateDoc, serverTimestamp } = await import("firebase/firestore");
  await timeout(updateDoc(doc(db, "tickets", id), { status, updatedAt: serverTimestamp() }), 8000);
}

export type ReviewDoc = { id: string; name: string; stars: number; text: string; when: string };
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

export type DisputeDoc = { id: string; orderId: string; reason: string; detail: string; evidenceLink: string; status: string; raisedBy: string };
export async function createDisputeDoc(uid: string, f: Record<string, unknown>): Promise<string> {
  const orderId = String(f.orderId || ""), reason = String(f.reason || "").trim().slice(0, 160),
    detail = String(f.detail || "").trim().slice(0, 4000);
  if (!orderId || !reason || !detail) throw new Error("invalid-dispute");
  const { db } = await import("@/lib/firebase");
  const { doc, runTransaction, serverTimestamp } = await import("firebase/firestore");
  const id = `disp-${uid}-${orderId}`.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 140); // i239 one open dispute per promoter+order
  const ref = doc(db, "disputes", id);
  await timeout(runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    if (snap.exists() && String(snap.data().status || "open") === "open") return; // idempotent retry
    if (snap.exists()) throw new Error("dispute-already-decided");
    tx.set(ref, { orderId, reason, detail, evidenceLink: String(f.evidenceLink || "").slice(0, 500),
      raisedBy: uid, status: "open", createdAt: serverTimestamp() });
  }), 8000);
  return id;
}
export async function fetchAdminDisputes(): Promise<DisputeDoc[]> {
  const { db } = await import("@/lib/firebase");
  const { collection, getDocs, query, limit } = await import("firebase/firestore");
  const snap = await timeout(getDocs(query(collection(db, "disputes"), limit(100))));
  return snap.docs.map((x) => { const d = x.data(); const s = (k: string) => String(d[k] || "");
    return { id: x.id, orderId: s("orderId"), reason: s("reason"), detail: s("detail"),
      evidenceLink: s("evidenceLink"), status: s("status") || "open", raisedBy: s("raisedBy") }; });
}
export async function setDisputeStatus(id: string, status: string) {
  const { db } = await import("@/lib/firebase");
  const { doc, updateDoc, serverTimestamp } = await import("firebase/firestore");
  await timeout(updateDoc(doc(db, "disputes", id), { status, updatedAt: serverTimestamp() }), 8000);
}

// i250 shared ledger cents: integer amountCents is canonical; legacy
// decimal amount converts ONCE here, never re-rounded per page.
export const centsOf250 = (d: { amountCents?: unknown; amount?: unknown }): number =>
  Number.isInteger(d.amountCents) ? Math.max(0, Number(d.amountCents))
  : Math.round(Math.max(0, Number.isFinite(Number(d.amount)) ? Number(d.amount) : 0) * 100);
export type PayoutDoc = { id: string; amount: number; amountCents?: number; method: string; account: string; status: string; createdAt?: string; reference?: string; holderName?: string; ownerUid?: string }; // i152 no fee field: no invented fee, gross is the amount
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
  if (["approved", "pending payment", "payment pending", "completed", "complete", "proof approved"].includes(v)) return "available";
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
  // i234 atomic reservation: ONE Firestore transaction reads the payout
  // doc + users/{uid} reservation counter and writes both, so concurrent
  // tabs/devices serialize — duplicate key = one doc, and the reserved
  // total can never pass the reconciled gross passed from Earnings.
  // Canonical money is integer amountCents ONLY (no decimal amount field;
  // legacy docs still read via amount fallback). True server-authoritative
  // balance still needs Cloud Functions (Blaze) — counter is honest-client
  // concurrency protection, admin verifies before paying.
  const { validDest150, holderOk150, normDest150 } = await import("@/lib/wallet150");
  const method234 = String(f.method || "");
  const amountCents234 = Number.isInteger(f.amountCents) ? Number(f.amountCents)
    : Math.round(Number(f.amount) * 100);
  const account234 = normDest150(method234, String(f.account || ""));
  if (!["bKash", "Nagad", "Binance"].includes(method234) || !Number.isInteger(amountCents234) || amountCents234 <= 0
      || !validDest150(method234, account234)
      || (method234 !== "Binance" && !holderOk150(f.holderName)))
    throw new Error("invalid-payout-request");
  const grossCents234 = Number.isInteger(f.grossCents234) ? Number(f.grossCents234) : null;
  if (grossCents234 === null || grossCents234 < 0 || !/^[A-Za-z0-9_-]{16,80}$/.test(key))
    throw new Error("invalid-payout-request"); // i239 gross snapshot mandatory, never unlimited
  const heldCents234 = Number.isInteger(f.heldCents234) ? Number(f.heldCents234) : 0;
  const { db } = await import("@/lib/firebase");
  const { doc, runTransaction, serverTimestamp } = await import("firebase/firestore");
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
          || (d.reference || "") !== (typeof f.reference === "string" ? f.reference.slice(0, 40) : "")
          || (Number.isInteger(d.grossCents234) && d.grossCents234 !== grossCents234)) // i250 full payload mismatch
        throw new Error("payout-idempotency-mismatch"); // i239 same key, different payload
      const ca = d.createdAt as { toDate?: () => Date } | string | undefined;
      const cents234 = Number.isInteger(d.amountCents) ? Number(d.amountCents) : Math.round(Number(d.amount || 0) * 100);
      existedDoc = { id, amount: cents234 / 100, amountCents: cents234, method: String(d.method || ""),
        account: String(d.account || ""), status: String(d.status || "requested"),
        createdAt: typeof ca === "string" ? ca : ca?.toDate ? ca.toDate().toISOString() : undefined,
        reference: typeof d.reference === "string" ? d.reference : undefined,
        holderName: typeof d.holderName === "string" ? d.holderName : undefined };
      return; }
    const uSnap = await tx.get(userRef);
    const counter = uSnap.exists() && Number.isInteger(uSnap.data().payoutReservedCents234)
      ? Number(uSnap.data().payoutReservedCents234) : heldCents234;
    // Counter above the caller's held snapshot = a concurrent reservation
    // the caller had not seen; reserve on top of the higher figure.
    const base = Math.max(counter, heldCents234);
    if (base + amountCents234 > grossCents234)
      throw new Error("insufficient-available");
    tx.set(ref, { amountCents: amountCents234, method: method234, account: account234,
      ...(typeof f.holderName === "string" && f.holderName ? { holderName: f.holderName.slice(0, 80) } : {}),
      ...(typeof f.reference === "string" && f.reference ? { reference: f.reference.slice(0, 40) } : {}),
      ownerUid: uid, status: "requested", idempotencyKey: key, grossCents234, createdAt: serverTimestamp() }); // i250 gross snapshot stored
    tx.set(userRef, { payoutReservedCents234: base + amountCents234 }, { merge: true });
  }), 8000);
  return existedDoc ? { id, existed: true, doc: existedDoc } : { id, existed: false };
}
export async function updatePayoutStatus98(id: string, status: string) {
  // i234 failed transition releases the reservation counter atomically.
  const { db } = await import("@/lib/firebase");
  const { doc, runTransaction, serverTimestamp } = await import("firebase/firestore");
  const ref = doc(db, "payoutRequests", id);
  if (!["requested","processing","approved","paid","failed","returned","rejected","cancelled","canceled"].includes(status.toLowerCase()))
    throw new Error("invalid-payout-status"); // i250 closed status enum
  await timeout(runTransaction(db, async (tx) => {
    // i250 ALL reads before ANY write (Firestore transaction rule; the
    // old order read users/ after updating payout = guaranteed failure).
    const snap = await tx.get(ref); if (!snap.exists()) throw new Error("payout-not-found");
    const d = snap.data();
    const wasFailed = ["failed", "returned", "rejected", "cancelled", "canceled"].includes(String(d.status || "").toLowerCase());
    const nowFailed = ["failed", "returned", "rejected", "cancelled", "canceled"].includes(status.toLowerCase());
    // i268 paid is terminal: leaving paid would release the reservation
    // after money already went out (double-spend). Failed -> active must
    // RE-reserve atomically, or the resurrected payout is unreserved.
    if (String(d.status || "").toLowerCase() === "paid" && status.toLowerCase() !== "paid")
      throw new Error("payout-terminal-paid268");
    if (wasFailed && !nowFailed) throw new Error("payout-terminal-failed309"); // i309 failed is terminal: balance already returned, resurrecting can double-pay
    const release250 = !wasFailed && nowFailed && typeof d.ownerUid === "string";
    const rereserve268 = wasFailed && !nowFailed && typeof d.ownerUid === "string";
    const uRef = (release250 || rereserve268) ? doc(db, "users", d.ownerUid as string) : null;
    const uSnap = uRef ? await tx.get(uRef) : null;
    tx.update(ref, { status, updatedAt: serverTimestamp() });
    if (uRef && (release250 || rereserve268)) {
      const counter = uSnap?.exists() && Number.isInteger(uSnap.data().payoutReservedCents234) ? Number(uSnap.data().payoutReservedCents234) : 0;
      tx.set(uRef, { payoutReservedCents234: release250 ? Math.max(0, counter - centsOf250(d)) : counter + centsOf250(d) }, { merge: true });
    }
  }), 8000);
}

// ---- Iteration 7: site config, admin bootstrap claims, public health ----
// siteConfig/announcement: public read, admin write (rules file updated;
// redeploy rules in Firebase console for server-wide banner + claims).
export async function fetchAnnouncement(): Promise<{on:boolean;text:string}|null> {
  try {
    const { db } = await import("@/lib/firebase");
    const { doc, getDoc } = await import("firebase/firestore");
    const snap = await timeout(getDoc(doc(db, "siteConfig", "announcement")), 4000);
    if (snap.exists()) { const d=snap.data(); return { on: d.on===true, text: String(d.text||"") }; }
  } catch { /* local fallback in UI */ }
  return null;
}
export async function saveAnnouncement(on:boolean, text:string) {
  const { db } = await import("@/lib/firebase");
  const { doc, setDoc, serverTimestamp } = await import("firebase/firestore");
  await timeout(setDoc(doc(db,"siteConfig","announcement"),{on,text,updatedAt:serverTimestamp()},{merge:true}),8000);
}
// Admin bootstrap: a signed-in user may only REQUEST admin (adminClaims/{uid}).
// Nobody can self-assign role=admin; an existing admin (or one console field
// for the very first admin, done by Muse) approves. Approving writes role.
export async function requestAdminClaim(uid:string,email:string,name:string){
  const { db } = await import("@/lib/firebase");
  const { doc, setDoc, serverTimestamp } = await import("firebase/firestore");
  await timeout(setDoc(doc(db,"adminClaims",uid),{uid,email,name,status:"pending",requestedAt:serverTimestamp()},{merge:true}),8000);
}
export async function fetchMyAdminClaim(uid:string):Promise<string>{
  try{ const { db } = await import("@/lib/firebase");
    const { doc, getDoc } = await import("firebase/firestore");
    const s=await timeout(getDoc(doc(db,"adminClaims",uid)),4000);
    return s.exists()?String(s.data().status||"pending"):"none";
  }catch{ return "unknown"; }
}
export type AdminClaim={uid:string;email:string;name:string;status:string};
export async function fetchAdminClaims():Promise<AdminClaim[]>{
  try{ const { db } = await import("@/lib/firebase");
    const { collection,getDocs,query,limit } = await import("firebase/firestore");
    const snap=await timeout(getDocs(query(collection(db,"adminClaims"),limit(50))));
    return snap.docs.map(x=>{const d=x.data();return{uid:x.id,email:String(d.email||""),name:String(d.name||""),status:String(d.status||"pending")}});
  }catch{ return []; }
}
export async function decideAdminClaim(uid:string,approve:boolean){
  const { db } = await import("@/lib/firebase");
  const { doc, setDoc, serverTimestamp } = await import("firebase/firestore");
  await timeout(setDoc(doc(db,"adminClaims",uid),{status:approve?"approved":"rejected",decidedAt:serverTimestamp()},{merge:true}),8000);
  if(approve) await timeout(setDoc(doc(db,"users",uid),{role:"admin"},{merge:true}),8000);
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
  status: string; reporterUid: string; when: string };
function mapReport(id: string, d: Record<string, unknown>): ReportDoc {
  const s = (k: string) => String(d[k] || "");
  return { id, targetType: s("targetType"), targetId: s("targetId"), targetName: s("targetName"),
    reason: s("reason"), detail: s("detail"), evidenceLink: s("evidenceLink"), contact: s("contact"),
    blockRequested: d.blockRequested === true, status: s("status") || "open", reporterUid: s("reporterUid"),
    when: (d.createdAt as { toDate?: () => Date })?.toDate ? (d.createdAt as { toDate: () => Date }).toDate().toLocaleDateString("en-GB") : "" };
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
export async function fetchAdminReports(): Promise<ReportDoc[]> {
  const { db } = await import("@/lib/firebase");
  const { collection, getDocs, query, limit } = await import("firebase/firestore");
  const snap = await timeout(getDocs(query(collection(db, "reports"), limit(100))));
  return snap.docs.map((x) => mapReport(x.id, x.data()));
}
export async function setReportStatus(id: string, status: string) {
  const { db } = await import("@/lib/firebase");
  const { doc, writeBatch, serverTimestamp } = await import("firebase/firestore");
  const batch = writeBatch(db); // i287 keep private report + public status in step
  batch.update(doc(db, "reports", id), { status, updatedAt: serverTimestamp() });
  batch.set(doc(db, "reportStatus", id), { status, updatedAt: serverTimestamp() }, { merge: true });
  await timeout(batch.commit(), 8000);
}
// Audit log: every admin action is recorded who/when/what. Local copy always;
// Firestore `auditLogs` best-effort (admin-only create/read in rules file).
export type AuditEntry = { id: string; actor: string; action: string; target: string; detail: string; when: string };
const AUDIT_KEY = "bhuiyan-audit";
export function localAudit(): AuditEntry[] {
  try { return JSON.parse(localStorage.getItem(AUDIT_KEY) || "[]") as AuditEntry[]; } catch { return []; }
}
export async function logAudit(actorUid: string, actor: string, action: string, target: string, detail = "") {
  const entry: AuditEntry = { id: "a" + Date.now().toString(36), actor, action, target, detail, when: new Date().toISOString() };
  try { localStorage.setItem(AUDIT_KEY, JSON.stringify([entry, ...localAudit()].slice(0, 200))); } catch { /* device full */ }
  try { await addDocTo("auditLogs", { actorUid, actor: actor.slice(0,80), action: action.slice(0,80), target: target.slice(0,160), detail: detail.slice(0,500) }); } catch { /* local copy kept; rules redeploy pending */ } // i239 caps match rules
  return entry;
}
export async function fetchAuditLogs(): Promise<AuditEntry[]> {
  const local = localAudit();
  try {
    const { db } = await import("@/lib/firebase");
    const { collection, getDocs, query, limit } = await import("firebase/firestore");
    const snap = await timeout(getDocs(query(collection(db, "auditLogs"), limit(100))));
    const remote = snap.docs.map((x) => { const d = x.data(); const s = (k: string) => String(d[k] || "");
      return { id: x.id, actor: s("actor"), action: s("action"), target: s("target"), detail: s("detail"),
        when: (d.createdAt as { toDate?: () => Date })?.toDate ? (d.createdAt as { toDate: () => Date }).toDate().toISOString() : "" }; });
    const seen = new Set(remote.map((e) => e.action + e.target + e.when.slice(0, 16)));
    return [...remote, ...local.filter((e) => !seen.has(e.action + e.target + e.when.slice(0, 16)))]
      .sort((a, b) => b.when.localeCompare(a.when));
  } catch { return local; }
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
  const { db } = await import("@/lib/firebase");
  const { doc, setDoc } = await import("firebase/firestore");
  await timeout(setDoc(doc(db, "users", uid), patch, { merge: true }), 8000);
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
export async function saveMyPayoutMethods(uid: string, list: PayoutMethod[]) {
  await patchMyUserDoc(uid, { payoutMethods: normalisePayoutMethods(list) });
}

// Iteration 16 addendum (Qwen): verification appeal + brand verification
// request on the owner's users/{uid} doc (deployed rules permit).
export async function requestVerificationAppeal(uid: string, reason: string) {
  if (reason.trim().length < 10) throw new Error("appeal-reason-too-short268"); // i268 evidence-bearing appeal only
  await patchMyUserDoc(uid, {
    verificationStatus: "appeal_pending",
    verificationAppeal: { reason: reason.trim().slice(0, 500), at: new Date().toISOString() },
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
  if (JSON.stringify(merged) !== JSON.stringify(server))
    await patchMyUserDoc(uid, { payoutWallet177: merged });
  return merged;
}
export async function savePayoutWallet177(uid: string, next: Wallet150): Promise<Wallet150> {
  // Read-merge-write: a save from a stale tab/device cannot drop a
  // method added elsewhere (tombstones still win by timestamp).
  const d = await myUserDoc(uid);
  const merged = mergeWallet177(next, sanitizeWallet177(d.payoutWallet177));
  await patchMyUserDoc(uid, { payoutWallet177: merged });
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
      holderName: typeof d.holderName === "string" ? d.holderName : undefined }; }) };
  } catch { return { items: [], ok: false }; }
}

// Iteration 150: fetch honesty — error is not "no profile".
export async function fetchMyCreator150(uid: string): Promise<{ data: Record<string, unknown> | null; ok: boolean }> {
  try {
    const { db } = await import("@/lib/firebase");
    const { doc, getDoc } = await import("firebase/firestore");
    const snap = await timeout(getDoc(doc(db, "creators", uid)));
    const u = await timeout(getDoc(doc(db, "users", uid)));
    if (!snap.exists()) return { data: u.exists() ? u.data() : null, ok: true };
    const data = { ...snap.data() };
    // i152 verification may live on users/{uid} (partial write / appeal):
    // surface the most advanced status, never re-offer a pending request.
    // i268 approved is terminal-good, never outranked by pending
    const rank = (v: unknown) => v === "verified" || v === "approved" || v === true ? 3 : /pending|review|appeal/i.test(String(v || "")) ? 2 : /reject|declin/i.test(String(v || "")) ? 1 : 0;
    const uStatus = u.exists() ? u.data().verificationStatus : undefined;
    if (rank(uStatus) > rank(data.verificationStatus) && data.verified !== true) data.verificationStatus = uStatus;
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
};
const briefVersion308 = (f: CampaignForm308) =>
  "bv" + Math.abs([...(f.title + f.desc + f.ratePerMillion)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7)).toString(36);
function campaignDoc308(f: CampaignForm308): Record<string, unknown> {
  const title = f.title.trim().slice(0, 160), brand = f.brand.trim().slice(0, 100);
  if (!title || !brand) throw new Error("campaign-title-brand-required");
  if (!Number.isFinite(f.budget) || !(f.budget > 0) || !Number.isInteger(f.creatorsNeeded) || f.creatorsNeeded < 1
      || !Number.isFinite(f.ratePerMillion) || Math.round(f.ratePerMillion * 100) < 1)
    throw new Error("campaign-numbers-required"); // admin enters real budget/slots/rate (i309 finite, whole slots, rate at least 1 cent)
  const dl309 = (f.deadlineDate || "").slice(0, 10);
  if (dl309 && !/^\d{4}-\d{2}-\d{2}$/.test(dl309)) throw new Error("campaign-deadline-invalid");
  if (f.status === "live") { // i309 a live campaign must be complete and in date
    if (!f.desc.trim()) throw new Error("campaign-brief-required-live");
    if (!dl309 || dl309 < new Date().toISOString().slice(0, 10)) throw new Error("campaign-deadline-required-live");
    if (!f.assetPack?.logoLink?.trim()) throw new Error("campaign-logo-required-live");
  }
  const pack = normaliseAssetPack(f.assetPack);
  if (f.assetPack && (f.assetPack.logoLink || f.assetPack.colour || f.assetPack.tagline || f.assetPack.donts) && !pack)
    throw new Error("campaign-assetpack-invalid"); // i309 never silently drop/break the logo pack
  return {
    title, brand, category: f.category.slice(0, 80), desc: f.desc.trim().slice(0, 4000),
    budget: Math.round(f.budget * 100) / 100, creatorsNeeded: f.creatorsNeeded,
    ratePerMillion: f.ratePerMillion,
    ratePerMillionCents: Math.round(f.ratePerMillion * 100), // i308 both forms: selectApplication239 reads cents
    platform: f.platform.slice(0, 80), deadlineDate: f.deadlineDate.slice(0, 10),
    deadline: f.deadlineDate ? f.deadlineDate : "Open",
    funded: f.funded === true,
    status: ["draft", "live", "paused", "closed", "completed", "cancelled"].includes(f.status) ? f.status : "draft",
    briefVersion: briefVersion308(f),
    ...(pack ? { assetPack: pack } : {}),
    ...(f.rights ? { rights: normalizeRights(f.rights) } : {}),
  };
}
export async function adminCreateCampaign308(f: CampaignForm308): Promise<string> {
  const { db } = await import("@/lib/firebase");
  const { collection, addDoc, serverTimestamp } = await import("firebase/firestore");
  const ref = await timeout(addDoc(collection(db, "campaigns"),
    { ...campaignDoc308(f), selectedCount239: 0, applied: 0, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }), 8000);
  return ref.id;
}
export async function adminUpdateCampaign308(id: string, f: CampaignForm308, selectedCount: number) {
  const { db } = await import("@/lib/firebase");
  const { doc, runTransaction, serverTimestamp } = await import("firebase/firestore");
  const data309 = campaignDoc308(f);
  await timeout(runTransaction(db, async (tx) => { // i309 re-read selected count, never trust stale UI
    const snap = await tx.get(doc(db, "campaigns", id));
    if (!snap.exists()) throw new Error("campaign-not-found");
    const d = snap.data();
    const sel309 = Number.isInteger(d.selectedCount239) ? Number(d.selectedCount239)
      : Number.isFinite(Number(d.selected)) ? Math.floor(Number(d.selected)) : selectedCount;
    if (f.creatorsNeeded < sel309) throw new Error("slots-below-selected");
    tx.update(doc(db, "campaigns", id), { ...data309, updatedAt: serverTimestamp() });
  }), 8000);
}
// i308 applied count: promoters cannot write campaigns (admin-only rules),
// so the counter cannot be incremented on apply. Admin UI computes the
// real applied count from the applications list instead of trusting it.
export async function fetchAdminApplications308(): Promise<AppDoc[]> {
  const { db } = await import("@/lib/firebase");
  const { collection, getDocs, query, limit } = await import("firebase/firestore");
  const snap = await timeout(getDocs(query(collection(db, "applications"), limit(300))));
  return snap.docs.map((x) => mapApp(x.id, x.data()));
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
export async function fetchAdminOrders308(): Promise<OrderDoc[]> {
  const { db } = await import("@/lib/firebase");
  const { collection, getDocs, query, limit } = await import("firebase/firestore");
  const snap = await timeout(getDocs(query(collection(db, "orders"), limit(300))));
  return snap.docs.map((x) => mapOrder(x.id, x.data()));
}
export async function adminUpdateOrder308(id: string, patch: Record<string, unknown>) {
  const allowed = new Set(["status", "countedViews", "amountCents", "adminNote", "adminFlag",
    "viewLedger308", "deliveryDate", "extensionRequests", "cancelRequestStatus", "proofApprovedAt308"]);
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(patch)) if (allowed.has(k)) clean[k] = v;
  if (!Object.keys(clean).length) throw new Error("order-patch-not-allowed");
  const { db } = await import("@/lib/firebase");
  const { doc, updateDoc, serverTimestamp } = await import("firebase/firestore");
  await timeout(updateDoc(doc(db, "orders", id), { ...clean, updatedAt: serverTimestamp() }), 8000);
}
// i308 counted views + amount: admin confirms real counted views; amount
// is integer cents, capped by caller at budget/creatorsNeeded. Ledger
// entry appended every time; correction allowed only before paid.
export async function setCountedViews308(order: OrderDoc, views: number, amountCents: number, note: string, approve: boolean, capCents309 = 0) {
  if (!Number.isInteger(views) || views < 0 || !Number.isInteger(amountCents) || amountCents < 0)
    throw new Error("invalid-views-amount");
  if (amountCents > 0 && views === 0) throw new Error("amount-needs-views309"); // i309 no money for zero counted views
  const { db } = await import("@/lib/firebase");
  const { doc, runTransaction, serverTimestamp } = await import("firebase/firestore");
  await timeout(runTransaction(db, async (tx) => { // i309 fresh state + ledger, never stale UI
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
    const cap309 = Number.isInteger(d.capCents309) && Number(d.capCents309) > 0 ? Number(d.capCents309) : capCents309;
    if (cap309 > 0 && amountCents > cap309) throw new Error("amount-above-cap309"); // per-slot cap is a hard cap
    const prevLedger = Array.isArray(d.viewLedger308) ? d.viewLedger308 : [];
    const ledger = [...prevLedger,
      { date: new Date().toISOString().slice(0, 10), views, note: note.trim().slice(0, 300) }].slice(-50);
    tx.update(doc(db, "orders", order.id), {
      countedViews: views, amountCents, viewLedger308: ledger,
      ...(note.trim() ? { adminNote: note.trim().slice(0, 500) } : {}),
      // i309 "pending payment" is the available/withdrawable state in
      // Earnings+Wallet; plain "approved" there means still pending.
      ...(approve ? { status: "pending payment", proofApprovedAt308: new Date().toISOString() } : {}),
      updatedAt: serverTimestamp(),
    });
  }), 8000);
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
  await timeout(runTransaction(db, async (tx) => { // i309 cancel only a pending request, never available/paid money; slot freed
    const snap = await tx.get(doc(db, "orders", order.id));
    if (!snap.exists()) throw new Error("order-not-found");
    const d = snap.data();
    if (d.cancelRequestStatus !== "requested") throw new Error("cancel-not-pending309");
    const money309 = orderMoneyState98(String(d.status || ""));
    if (approve && (money309 === "paid" || money309 === "available")) throw new Error("order-money-released309");
    const campRef309 = approve && typeof d.campaignId === "string" && d.campaignId ? doc(db, "campaigns", d.campaignId) : null;
    const campSnap309 = campRef309 ? await tx.get(campRef309) : null;
    const appRef309 = approve && typeof d.applicationId === "string" && d.applicationId ? doc(db, "applications", d.applicationId) : null;
    const appSnap309 = appRef309 ? await tx.get(appRef309) : null;
    tx.update(doc(db, "orders", order.id), {
      cancelRequestStatus: approve ? "approved" : "rejected",
      ...(approve ? { status: "cancelled" } : {}),
      updatedAt: serverTimestamp(),
    });
    if (campRef309 && campSnap309?.exists()) {
      const sel309 = Number.isInteger(campSnap309.data().selectedCount239) ? Number(campSnap309.data().selectedCount239) : 0;
      tx.update(campRef309, { selectedCount239: Math.max(0, sel309 - 1), updatedAt: serverTimestamp() });
    }
    if (appRef309 && appSnap309?.exists() && appSnap309.data().status === "selected")
      tx.update(appRef309, { status: "withdrawn", updatedAt: serverTimestamp() });
  }), 8000);
}
export async function fetchAdminPayouts308(): Promise<PayoutDoc[]> {
  const { db } = await import("@/lib/firebase");
  const { collection, getDocs, query, limit } = await import("firebase/firestore");
  const snap = await timeout(getDocs(query(collection(db, "payoutRequests"), limit(300))));
  return snap.docs.map((x) => { const d = x.data(); const ca = d.createdAt as { toDate?: () => Date } | string | undefined; return {
    id: x.id, amountCents: Number.isInteger(d.amountCents) ? Number(d.amountCents) : undefined,
    amount: centsOf250(d) / 100, method: String(d.method || ""), account: String(d.account || ""),
    status: String(d.status || "requested"), ownerUid: String(d.ownerUid || ""),
    createdAt: typeof ca === "string" ? ca : ca?.toDate ? ca.toDate().toISOString() : undefined,
    reference: typeof d.reference === "string" ? d.reference : undefined,
    holderName: typeof d.holderName === "string" ? d.holderName : undefined }; });
}
// i308 admin notification producer (rules: notifications create is admin-only)
export async function createNotification308(ownerUid: string, icon: string, text: string, href = "/dashboard") {
  if (!ownerUid || !text.trim()) return;
  const { db } = await import("@/lib/firebase");
  const { collection, addDoc, serverTimestamp } = await import("firebase/firestore");
  await timeout(addDoc(collection(db, "notifications"), {
    ownerUid, icon: icon.slice(0, 8), text: text.trim().slice(0, 300),
    href: href.startsWith("/") && href.length <= 120 ? href : "/dashboard",
    read: false, createdAt: serverTimestamp(),
  }), 8000);
}
export type AdminUser308 = { uid: string; name: string; username: string; category: string; location: string;
  verified: boolean; verificationStatus: string; publicVisible: boolean; platforms: string[];
  socials: Record<string, string>; followers: string; bio: string };
export async function fetchAdminUsers308(): Promise<AdminUser308[]> {
  const { db } = await import("@/lib/firebase");
  const { collection, getDocs, query, limit } = await import("firebase/firestore");
  const snap = await timeout(getDocs(query(collection(db, "creators"), limit(300))));
  return snap.docs.map((x) => { const d = x.data(); return {
    uid: x.id, name: String(d.name || "Promoter"), username: String(d.username || ""),
    category: String(d.category || ""), location: String(d.location || ""),
    verified: d.verified === true, verificationStatus: String(d.verificationStatus || ""),
    publicVisible: d.publicVisible === true,
    platforms: Array.isArray(d.platforms) ? (d.platforms as string[]) : [],
    socials: (d.socials && typeof d.socials === "object") ? (d.socials as Record<string, string>) : {},
    followers: String(d.followers || "—"), bio: String(d.bio || "") }; });
}
export async function setPublicVisible308(uid: string, visible: boolean) {
  const { db } = await import("@/lib/firebase");
  const { doc, writeBatch, getDoc } = await import("firebase/firestore");
  if (visible) { // i309 only verified promoters can be shown publicly
    const snap = await timeout(getDoc(doc(db, "creators", uid)));
    if (!snap.exists() || snap.data().verified !== true) throw new Error("promoter-not-verified309");
  }
  const b = writeBatch(db);
  b.set(doc(db, "creators", uid), { publicVisible: visible }, { merge: true });
  b.set(doc(db, "users", uid), { publicVisible: visible }, { merge: true });
  await timeout(b.commit(), 8000);
}
export type DeletionReq308 = { uid: string; reason: string; at: string; status: string };
export async function fetchDeletionRequests308(): Promise<DeletionReq308[]> {
  const { db } = await import("@/lib/firebase");
  const { collection, getDocs, query, where, limit } = await import("firebase/firestore");
  const snap = await timeout(getDocs(query(collection(db, "users"),
    where("deletionRequest.status", "==", "requested"), limit(100))));
  return snap.docs.map((x) => { const r = (x.data().deletionRequest || {}) as Record<string, unknown>;
    return { uid: x.id, reason: String(r.reason || ""), at: String(r.at || ""), status: String(r.status || "") }; });
}
export async function markDeletionHandled308(uid: string) {
  // Auth-account deletion itself stays in Firebase console (no server here)
  const { db } = await import("@/lib/firebase");
  const { doc, setDoc } = await import("firebase/firestore");
  const { getDoc, writeBatch } = await import("firebase/firestore");
  const snap309 = await timeout(getDoc(doc(db, "users", uid)));
  const prev309 = (snap309.data()?.deletionRequest || {}) as Record<string, unknown>;
  const b309 = writeBatch(db); // i309 keep reason/at, and unpublish the profile
  b309.set(doc(db, "users", uid),
    { deletionRequest: { ...prev309, status: "handled", handledAt: new Date().toISOString() }, publicVisible: false }, { merge: true });
  b309.set(doc(db, "creators", uid), { publicVisible: false }, { merge: true });
  await timeout(b309.commit(), 8000);
}
export type ContactMsg308 = { id: string; topic: string; email: string; reference: string; message: string; status: string; senderUid: string };
export async function fetchAdminContactMessages308(): Promise<ContactMsg308[]> {
  const { db } = await import("@/lib/firebase");
  const { collection, getDocs, query, limit } = await import("firebase/firestore");
  const snap = await timeout(getDocs(query(collection(db, "contactMessages"), limit(200))));
  return snap.docs.map((x) => { const d = x.data(); return { id: x.id, topic: String(d.topic || ""),
    email: String(d.email || ""), reference: String(d.reference || ""), message: String(d.message || ""),
    status: String(d.status || "open"), senderUid: String(d.senderUid || "") }; });
}
export async function setContactStatus308(id: string, status: string) {
  const { db } = await import("@/lib/firebase");
  const { doc, updateDoc, serverTimestamp } = await import("firebase/firestore");
  await timeout(updateDoc(doc(db, "contactMessages", id), { status, updatedAt: serverTimestamp() }), 8000);
}
export type AdminReview308 = ReviewDoc & { creatorUsername: string };
export async function fetchAdminReviews308(): Promise<AdminReview308[]> {
  const { db } = await import("@/lib/firebase");
  const { collection, getDocs, query, limit } = await import("firebase/firestore");
  const snap = await timeout(getDocs(query(collection(db, "reviews"), limit(200))));
  return snap.docs.map((x) => { const d = x.data(); return { id: x.id,
    name: String(d.brandName || d.name || "Review"), stars: typeof d.stars === "number" ? d.stars : 5,
    text: String(d.text || ""), creatorUsername: String(d.creatorUsername || ""),
    when: (d.createdAt as { toDate?: () => Date })?.toDate ? (d.createdAt as { toDate: () => Date }).toDate().toLocaleDateString("en-GB") : "" }; });
}
export async function deleteReview308(id: string) {
  const { db } = await import("@/lib/firebase");
  const { doc, deleteDoc } = await import("firebase/firestore");
  await timeout(deleteDoc(doc(db, "reviews", id)), 8000);
}
// i308 dispute decision also updates the order (promoter-only model:
// release earnings to the promoter, or close without release)
export async function resolveDispute308(disputeId: string, orderId: string, releaseToPromoter: boolean) {
  const { db } = await import("@/lib/firebase");
  const { doc, runTransaction, serverTimestamp } = await import("firebase/firestore");
  await timeout(runTransaction(db, async (tx) => { // i309 open disputes only, paid orders untouched
    const dSnap = await tx.get(doc(db, "disputes", disputeId));
    if (!dSnap.exists()) throw new Error("dispute-not-found");
    if (String(dSnap.data().status || "") !== "open") throw new Error("dispute-already-resolved309");
    const oRef = orderId ? doc(db, "orders", orderId) : null;
    const oSnap = oRef ? await tx.get(oRef) : null;
    if (oSnap?.exists() && orderMoneyState98(String(oSnap.data().status || "")) === "paid")
      throw new Error("order-already-paid");
    tx.update(doc(db, "disputes", disputeId),
      { status: releaseToPromoter ? "resolved-promoter" : "resolved-closed", updatedAt: serverTimestamp() });
    if (oRef && oSnap?.exists()) tx.update(oRef, {
      // release = pending payment (available in Earnings/Wallet);
      // close without release = cancelled (excluded, never frozen forever)
      status: releaseToPromoter ? "pending payment" : "cancelled",
      adminNote: releaseToPromoter ? "Dispute resolved: earnings released." : "Dispute closed without release.",
      updatedAt: serverTimestamp(),
    });
  }), 8000);
}
