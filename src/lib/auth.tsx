"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
export type Role = "creator" | "admin"; // i236 promoter-only, legacy brand docs read as creator
// i304 owner account: this verified Gmail is the sole admin (login = admin),
// in addition to the Firestore role="admin" path. No application process.
const OWNER_ADMIN_EMAIL304 = "mdmahuu811@gmail.com";
const isOwnerAdmin304 = (email: string | null, verified: boolean) =>
  verified && (email || "").trim().toLowerCase() === OWNER_ADMIN_EMAIL304;

// i311 central device-state clear: next account on a shared device never
// inherits tickets/proof/applied/withdrawn/saved/chat/wallet/profile keys.
const DEVICE_KEYS311 = ["bhuiyan-applied", "bhuiyan-withdrawn98", "bhuiyan-saved",
  "bhuiyan-saved-campaigns", "bhuiyan-saved-searches", "bhuiyan-tickets83",
  "bhuiyan-proof87", "bhuiyan-payout-methods", "bhuiyan-wallet131", "bhuiyan-profile",
  "bhuiyan-iftopia-chats206", "bhuiyan-campaign-draft", "bhuiyan-blocked",
  "bhuiyan-my-reports", "bhuiyan-recent", "bhuiyan-recent-searches", "bhuiyan-offers",
  "bhuiyan-holds", "bhuiyan-packages", "bhuiyan-digest-prefs", "bhuiyan-notif-prefs",
  "bhuiyan-audit", "bhuiyan-announcement"] // i314 admin audit/announcement never survive sign-out;
const DEVICE_PREFIX311 = ["bhuiyan-iftopia-chats206-", "bhuiyan-proof-", "bhuiyan-brief-"];
export function clearDeviceAccountState(uid?: string | null) {
  try {
    DEVICE_KEYS311.forEach((k) => localStorage.removeItem(k));
    Object.keys(localStorage).filter((k) =>
      DEVICE_PREFIX311.some((pre) => k.startsWith(pre))
      || (uid && (k === `bhuiyan-wallet131:${uid}` || k === `bhuiyan-profile:${uid}` || k === `bhuiyan-profile-pct:${uid}`))
    ).forEach((k) => localStorage.removeItem(k));
    if (uid) localStorage.setItem("bhuiyan-chat-sealed238", uid); // delayed chat write cannot recreate history
  } catch { /* private mode */ }
  try { sessionStorage.removeItem("bhuiyan-demo"); } catch {}
}
type AuthState = { user: { uid: string; email: string | null; name: string; photoURL?: string | null; emailVerified?: boolean; providers?: string[] } | null; role: Role; loading: boolean; demo: boolean; setDemo: (v: boolean) => void };
const Ctx = createContext<AuthState>({ user: null, role: "creator", loading: true, demo: false, setDemo: () => {} });
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthState["user"]>(null);
  const [role, setRole] = useState<Role>("creator");
  const [loading, setLoading] = useState(true);
  const [demo, setDemoState] = useState(false);
  useEffect(() => { setDemoState(sessionStorage.getItem("bhuiyan-demo") === "1"); }, []);
  const setDemo = (v: boolean) => { setDemoState(v); v ? sessionStorage.setItem("bhuiyan-demo", "1") : sessionStorage.removeItem("bhuiyan-demo"); };
  useEffect(() => {
    let unsub = () => {};
    let gen252 = 0; let prevUid311: string | null | undefined = undefined; // i311 account transitions // i252 account-switch: stale in-flight role fetch must never apply to the next account
    // i212: auth must never hang forever (logged-out dashboard sat
    // on loading / crashed instead of reaching the login gate).
    // If Firebase restore has not settled in 9s, release loading so
    // DashShell shows Log in / Get started; a late session still
    // arrives via onAuthStateChanged and replaces the gate.
    const release212 = setTimeout(() => setLoading(false), 9000);
    (async () => {
      try {
        const { auth, db } = await import("@/lib/firebase");
        const { onAuthStateChanged } = await import("firebase/auth");
        const { doc, getDoc } = await import("firebase/firestore");
        // i174 deep-link race: wait for persisted session restore
        // before any null decision, else signed-in user opening
        // /dashboard/wallet directly got bounced to /login.
        try { await Promise.race([(auth as { authStateReady?: () => Promise<void> }).authStateReady?.() ?? Promise.resolve(), new Promise((r) => setTimeout(r, 4000))]); } catch {}
        unsub = onAuthStateChanged(auth, async (u) => {
          const myGen252 = ++gen252;
          if (!u) { if (prevUid311) clearDeviceAccountState(prevUid311); prevUid311 = null; // i311 sign-out clears device state (not first-load null)
            setUser(null); setRole("creator"); setLoading(false); if (prevUid311) { setDemoState(false); try { sessionStorage.removeItem("bhuiyan-demo"); } catch {} } return; } // i314 first-load null keeps demo preview; i309 demo cleared only on real sign-out/account switch
          if (prevUid311 && prevUid311 !== u.uid) clearDeviceAccountState(prevUid311); // i311 uid A->B
          prevUid311 = u.uid;
          try { if (localStorage.getItem("bhuiyan-chat-sealed238") === u.uid)
            localStorage.removeItem("bhuiyan-chat-sealed238"); } catch {} // i312 same user back: chat saving unsealed
          setDemoState(false); try { sessionStorage.removeItem("bhuiyan-demo"); } catch {} // i311 demo cleared on real sign-in
          const owner304 = isOwnerAdmin304(u.email, u.emailVerified);
          setRole(owner304 ? "admin" : "creator"); // i252 never carry previous account role across a switch; i304 owner email applies to current user only
          setUser({ uid: u.uid, email: u.email, name: u.displayName || u.email || "Member", photoURL: u.photoURL, emailVerified: u.emailVerified, providers: u.providerData.map((x) => x.providerId) }); // i149 real sign-in method
          for (let attempt309 = 0; attempt309 < 2; attempt309++) { // i309 one retry: a slow profile read must not demote an admin for the session
            try {
              const snap = await Promise.race([getDoc(doc(db, "users", u.uid)), new Promise<never>((_, rej) => setTimeout(() => rej(new Error("timeout")), 5000))]);
              const r = (snap as { data: () => Record<string, unknown> | undefined }).data()?.role;
              if (myGen252 === gen252) setRole(r === "admin" || owner304 ? "admin" : "creator"); // i236/i252 stale fetch discarded; i304 owner email stays admin
              break;
            } catch { if (attempt309 === 0) await new Promise((r) => setTimeout(r, 1500)); }
          }
          if (myGen252 === gen252) setLoading(false);
        });
      } catch { setLoading(false); }
    })();
    return () => { clearTimeout(release212); unsub(); };
  }, []);
  return <Ctx.Provider value={{ user, role, loading, demo, setDemo }}>{children}</Ctx.Provider>;
}
export const useAuth = () => useContext(Ctx);
// Owner bug 2026-12-14 16:18: generic next ("/", login, signup,
 // get-started, empty) must land on Work (/dashboard), never back on
 // the guest marketing home. Only meaningful deep links are preserved.
const GENERIC_NEXT56 = new Set(["", "/", "/login", "/signup", "/get-started", "/dashboard"]);
export const safeNext = (n: string | null, fallback = "/dashboard/campaigns") => {
  if (!n || n.length > 512) return fallback; // i274 bounded next
  const path = n.split(/[?#]/)[0];
  // i271 open-redirect hardening: backslash, control/space and encoded
  // slash forms can be normalised by browsers into protocol-relative URLs.
  let decoded271 = path; try { decoded271 = decodeURIComponent(path); } catch { return fallback; }
  const bad271 = /[\\\s\u0000-\u001f]/.test(n) || /[\\\s\u0000-\u001f]/.test(decoded271) || decoded271.startsWith("//") || decoded271.startsWith("/\\"); // i274 encoded backslash/control checked after decoding too
  return n.startsWith("/") && !n.startsWith("//") && !bad271 && !GENERIC_NEXT56.has(path) && !GENERIC_NEXT56.has(decoded271) ? n : fallback;
};
