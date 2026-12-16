"use client";
// i232 real recovery route: /forgot-password was captured by the
// [username] creator-profile route. Reserved + middleware REAL list
// updated so this page is served, never a profile.
import Link from "next/link";
import { useState } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setMsg("");
    if (!email.trim()) { setErr("Enter your email first."); return; }
    setBusy(true);
    try {
      const { auth } = await import("@/lib/firebase");
      const { sendPasswordResetEmail } = await import("firebase/auth");
      await sendPasswordResetEmail(auth, email.trim());
      setMsg("If an account uses this email, a password reset link is on its way — check your inbox and spam folder.");
    } catch { setErr("Could not send the reset email. Check the address and try again."); }
    finally { setBusy(false); }
  }
  return (
    <section className="sec"><div className="wrap" style={{ maxWidth: 520 }}>
      <h1>Forgot your password?</h1>
      <p style={{ color: "var(--gray)", lineHeight: 1.7 }}>
        Enter the email you signed up with and we will send a secure reset link.
        Iftopia never asks for your password or any code by chat or phone.
      </p>
      {msg && <div className="ok" role="status">{msg}</div>}
      {err && <div className="err" role="alert">{err}</div>}
      <form onSubmit={submit}>
        <div className="field"><label className="lbl" htmlFor="fp-email">Email</label>
          <input id="fp-email" className="input" type="email" required autoComplete="email"
            value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></div>
        <button className="btn btn-lime" style={{ width: "100%", minHeight: 52 }} disabled={busy}>
          {busy ? "Sending…" : "Send reset link"}</button>
      </form>
      <p style={{ marginTop: 18 }}><Link href="/login" style={{ color: "var(--purple)", fontWeight: 700 }}>← Back to log in</Link></p>
    </div></section>
  );
}
