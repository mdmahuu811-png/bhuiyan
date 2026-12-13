"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const router = useRouter();
  const [role, setRole] = useState<"creator" | "brand">("creator");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function saveProfile(uid: string) {
    try {
      const { db } = await import("@/lib/firebase");
      const { doc, setDoc, serverTimestamp } = await import("firebase/firestore");
      await setDoc(doc(db, "users", uid), {
        name, email, role, verified: false, profileComplete: 10, createdAt: serverTimestamp(),
      }, { merge: true });
    } catch { /* profile doc completes in onboarding (phase 2) */ }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    try {
      const { auth } = await import("@/lib/firebase");
      const { createUserWithEmailAndPassword, updateProfile } = await import("firebase/auth");
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name });
      await saveProfile(cred.user.uid);
      router.push("/dashboard");
    } catch (ex: unknown) {
      const code = (ex as { code?: string })?.code ?? "";
      setErr(code.includes("email-already-in-use")
        ? "This email already has an account. Please log in instead."
        : code.includes("weak-password")
          ? "Password is too weak — use at least 6 characters."
          : "Could not create your account. Please check your details and try again.");
    } finally { setBusy(false); }
  }
  async function google() {
    setErr(""); setBusy(true);
    try {
      const { auth } = await import("@/lib/firebase");
      const { GoogleAuthProvider, signInWithPopup } = await import("firebase/auth");
      const cred = await signInWithPopup(auth, new GoogleAuthProvider());
      await saveProfile(cred.user.uid);
      router.push("/dashboard");
    } catch {
      setErr("Google signup did not complete. Please try again.");
    } finally { setBusy(false); }
  }

  return (
    <div className="auth">
      <div className="auth-side">
        <h1>Join <em>bhuiyan</em> today</h1>
        <p>Brands get seen. Creators get paid. One account works for both.</p>
        <ul>
          <li>Free to join — no card needed</li>
          <li>Payment held safely until approval</li>
          <li>Withdraw to bKash, Nagad, Rocket, Upay</li>
          <li>Support in Bangla &amp; English</li>
        </ul>
      </div>
      <form className="auth-form" onSubmit={submit}>
        <h2>Create your account</h2>
        <p className="sub">Already have an account? <Link href="/login" style={{ color: "var(--purple)", fontWeight: 700 }}>Log in</Link></p>
        <div className="role-grid" role="radiogroup" aria-label="Account type">
          <button type="button" className={`role ${role === "creator" ? "on" : ""}`} onClick={() => setRole("creator")}>
            <b>🎬 I&apos;m a Creator</b>
            <span>Earn by placing brand logos in my videos.</span>
          </button>
          <button type="button" className={`role ${role === "brand" ? "on" : ""}`} onClick={() => setRole("brand")}>
            <b>🏢 I&apos;m a Brand</b>
            <span>Promote my logo through verified creators.</span>
          </button>
        </div>
        {err && <div className="err">{err}</div>}
        <div className="field">
          <label className="lbl" htmlFor="name">{role === "brand" ? "Business / your name" : "Full name"}</label>
          <input id="name" className="input" required value={name}
            onChange={(e) => setName(e.target.value)} placeholder="Your name" />
        </div>
        <div className="field">
          <label className="lbl" htmlFor="email">Email</label>
          <input id="email" className="input" type="email" required value={email}
            onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </div>
        <div className="field">
          <label className="lbl" htmlFor="password">Password</label>
          <input id="password" className="input" type="password" required minLength={6} value={password}
            onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" />
        </div>
        <button className="btn btn-lime" style={{ width: "100%" }} disabled={busy}>
          {busy ? "Creating account…" : `Join as a ${role === "brand" ? "Brand" : "Creator"}`}
        </button>
        <div className="divider">OR</div>
        <button type="button" className="btn btn-ghost" style={{ width: "100%" }} onClick={google} disabled={busy}>
          Continue with Google
        </button>
        <p style={{ color: "var(--gray)", fontSize: 13, lineHeight: 1.6 }}>
          By joining you agree to our Terms of Service and Privacy Policy.
        </p>
      </form>
    </div>
  );
}
