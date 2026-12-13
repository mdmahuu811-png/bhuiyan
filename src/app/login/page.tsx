"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    try {
      const { auth } = await import("@/lib/firebase");
      const { signInWithEmailAndPassword } = await import("firebase/auth");
      await signInWithEmailAndPassword(auth, email, password);
      router.push("/dashboard");
    } catch {
      setErr("Could not log in. Check your email and password, or sign up if you are new.");
    } finally { setBusy(false); }
  }
  async function google() {
    setErr(""); setBusy(true);
    try {
      const { auth } = await import("@/lib/firebase");
      const { GoogleAuthProvider, signInWithPopup } = await import("firebase/auth");
      await signInWithPopup(auth, new GoogleAuthProvider());
      router.push("/dashboard");
    } catch {
      setErr("Google login did not complete. Please try again.");
    } finally { setBusy(false); }
  }

  return (
    <div className="auth">
      <div className="auth-side">
        <h1>Welcome back to <em>bhuiyan</em></h1>
        <p>Your campaigns, orders, messages and wallet are waiting.</p>
        <ul>
          <li>Held payment protection on every job</li>
          <li>Verified creators across 64 districts</li>
          <li>Payouts to bKash, Nagad, Rocket &amp; Upay</li>
        </ul>
      </div>
      <form className="auth-form" onSubmit={submit}>
        <h2>Log in</h2>
        <p className="sub">New here? <Link href="/signup" style={{ color: "var(--purple)", fontWeight: 700 }}>Create an account</Link></p>
        {err && <div className="err">{err}</div>}
        <div className="field">
          <label className="lbl" htmlFor="email">Email</label>
          <input id="email" className="input" type="email" required value={email}
            onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </div>
        <div className="field">
          <label className="lbl" htmlFor="password">Password</label>
          <input id="password" className="input" type="password" required value={password}
            onChange={(e) => setPassword(e.target.value)} placeholder="Your password" />
        </div>
        <button className="btn btn-purple" style={{ width: "100%" }} disabled={busy}>
          {busy ? "Please wait…" : "Log in"}
        </button>
        <div className="divider">OR</div>
        <button type="button" className="btn btn-ghost" style={{ width: "100%" }} onClick={google} disabled={busy}>
          Continue with Google
        </button>
      </form>
    </div>
  );
}
