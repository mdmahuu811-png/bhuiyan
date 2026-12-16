"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
export type Role = "creator" | "admin"; // i236 promoter-only, legacy brand docs read as creator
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
          if (!u) { setUser(null); setLoading(false); return; }
          setUser({ uid: u.uid, email: u.email, name: u.displayName || u.email || "Member", photoURL: u.photoURL, emailVerified: u.emailVerified, providers: u.providerData.map((x) => x.providerId) }); // i149 real sign-in method
          try {
            const snap = await Promise.race([getDoc(doc(db, "users", u.uid)), new Promise<never>((_, rej) => setTimeout(() => rej(new Error("timeout")), 5000))]);
            const r = (snap as { data: () => Record<string, unknown> | undefined }).data()?.role;
            setRole(r === "admin" ? "admin" : "creator"); // i236 never trust legacy brand role
          } catch { /* role defaults to creator until profile doc readable */ }
          setLoading(false);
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
  if (!n) return fallback;
  const path = n.split(/[?#]/)[0];
  return n.startsWith("/") && !n.startsWith("//") && !GENERIC_NEXT56.has(path) ? n : fallback;
};
