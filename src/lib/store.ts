// Firestore wiring with graceful demo fallback (iteration 3).
// Reads: creators/campaigns collections when present; else labelled demo data.
// Writes throw on failure so UI can show honest demo/error states.
import { creators as demoCreators, campaigns as demoCampaigns, type Creator, type Campaign } from "@/lib/data";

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
    verified: d.verified === true, hue: n("hue", 261), tagline: s("tagline", "Logo promotion creator."),
    avgViews: n("avgViews", 0) || undefined,
  };
}
function mapCampaign(id: string, d: Record<string, unknown>): Campaign {
  const s = (k: string, fb: string) => (typeof d[k] === "string" && d[k] ? (d[k] as string) : fb);
  const n = (k: string, fb: number) => (typeof d[k] === "number" ? (d[k] as number) : fb);
  return {
    id, title: s("title", "Campaign"), brand: s("brand", "Brand"), category: s("category", "Comedy & Entertainment"),
    budget: n("budget", 0), creatorsNeeded: n("creatorsNeeded", 1), applied: n("applied", 0),
    deadline: s("deadline", "Open"), desc: s("desc", s("brief", "")), funded: d.funded === true,
    brandUid: s("brandUid", ""), platform: s("platform", "Facebook"),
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
export async function fetchCreator(username: string): Promise<{ item: Creator | null; live: boolean }> {
  const demo = demoCreators.find((c) => c.username === username || c.id === username) || null;
  try {
    const { db } = await import("@/lib/firebase");
    const { collection, getDocs, query, where, limit } = await import("firebase/firestore");
    const snap = await timeout(getDocs(query(collection(db, "creators"), where("username", "==", username), limit(1))));
    if (!snap.empty) return { item: mapCreator(snap.docs[0].id, snap.docs[0].data()), live: true };
  } catch { /* demo fallback */ }
  return { item: demo, live: false };
}
export async function fetchCampaigns(): Promise<{ items: Campaign[]; live: boolean }> {
  try {
    const { db } = await import("@/lib/firebase");
    const { collection, getDocs, query, limit } = await import("firebase/firestore");
    const snap = await timeout(getDocs(query(collection(db, "campaigns"), limit(100))));
    const items = snap.docs.map((x) => mapCampaign(x.id, x.data()));
    if (items.length) return { items: [...items, ...demoCampaigns], live: true };
  } catch { /* demo fallback */ }
  return { items: demoCampaigns, live: false };
}
export async function fetchCampaign(id: string): Promise<{ item: Campaign | null; live: boolean }> {
  const demo = demoCampaigns.find((c) => c.id === id) || null;
  if (demo) return { item: demo, live: false };
  try {
    const { db } = await import("@/lib/firebase");
    const { doc, getDoc } = await import("firebase/firestore");
    const snap = await timeout(getDoc(doc(db, "campaigns", id)));
    if (snap.exists()) return { item: mapCampaign(snap.id, snap.data()), live: true };
  } catch { /* not found */ }
  return { item: null, live: false };
}

async function addDocTo(col: string, data: Record<string, unknown>): Promise<string> {
  const { db } = await import("@/lib/firebase");
  const { collection, addDoc, serverTimestamp } = await import("firebase/firestore");
  const ref = await timeout(addDoc(collection(db, col), { ...data, createdAt: serverTimestamp() }), 8000);
  return ref.id;
}
export const createCampaignDoc = (uid: string, f: Record<string, unknown>) =>
  addDocTo("campaigns", { ...f, brandUid: uid, applied: 0, funded: false, status: "pending-review", demoPayment: true });
export const submitApplicationDoc = (uid: string, f: Record<string, unknown>) =>
  addDocTo("applications", { ...f, creatorUid: uid, status: "applied" });
export const createOrderDoc = (uid: string, f: Record<string, unknown>) =>
  addDocTo("orders", { ...f, brandUid: uid, status: "demo-pending-payment", demoPayment: true });
export const saveSearchDoc = (uid: string, f: Record<string, unknown>) =>
  addDocTo("savedSearches", { ...f, ownerUid: uid });

export async function sendMessageDoc(uid: string, threadKey: string, threadName: string, text: string) {
  const { db } = await import("@/lib/firebase");
  const { doc, setDoc, collection, addDoc, serverTimestamp } = await import("firebase/firestore");
  const threadId = `${uid}_${threadKey}`.replace(/[^a-zA-Z0-9_-]/g, "");
  await timeout(setDoc(doc(db, "threads", threadId), {
    ownerUid: uid, participants: [uid], name: threadName, lastMessage: text, updatedAt: serverTimestamp(),
  }, { merge: true }), 8000);
  await timeout(addDoc(collection(db, "threads", threadId, "messages"), {
    senderUid: uid, text, createdAt: serverTimestamp(),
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
export async function fetchThreadMessages(threadId: string): Promise<{ me: boolean; text: string }[]> {
  try {
    const { db } = await import("@/lib/firebase");
    const { collection, getDocs, query, limit } = await import("firebase/firestore");
    const snap = await timeout(getDocs(query(collection(db, "threads", threadId, "messages"), limit(100))));
    return snap.docs.map((x) => ({ me: true, text: String(x.data().text || "") })).filter((m) => m.text);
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
