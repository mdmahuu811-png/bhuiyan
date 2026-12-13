"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { safeNext, useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { toast } from "@/components/widgets";

function Inner() {
  const router = useRouter(); const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const { setDemo } = useAuth(); const { t, lang } = useLang();
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [show, setShow] = useState(false); const [err, setErr] = useState(""); const [ok, setOk] = useState(""); const [busy, setBusy] = useState(false);
  const bn = lang === "bn";
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    try {
      const { auth } = await import("@/lib/firebase");
      const { signInWithEmailAndPassword } = await import("firebase/auth");
      await signInWithEmailAndPassword(auth, email, password);
      toast(bn ? "স্বাগতম!" : "Welcome back!");
      router.push(next);
    } catch { setErr(bn ? "লগইন হয়নি। ইমেইল ও পাসওয়ার্ড যাচাই করুন, নতুন হলে সাইন আপ করুন।" : "Could not log in. Check your email and password, or sign up if you are new."); }
    finally { setBusy(false); }
  }
  async function google() {
    setErr(""); setBusy(true);
    try {
      const { auth } = await import("@/lib/firebase");
      const { GoogleAuthProvider, signInWithPopup } = await import("firebase/auth");
      await signInWithPopup(auth, new GoogleAuthProvider());
      router.push(next);
    } catch { setErr(bn ? "Google লগইন সম্পূর্ণ হয়নি। আবার চেষ্টা করুন।" : "Google login did not complete. Please try again."); }
    finally { setBusy(false); }
  }
  async function forgot() {
    if (!email) { setErr(bn ? "আগে আপনার ইমেইল লিখুন, তারপর রিসেট চাপুন।" : "Enter your email first, then tap reset."); return; }
    setErr(""); setBusy(true);
    try {
      const { auth } = await import("@/lib/firebase");
      const { sendPasswordResetEmail } = await import("firebase/auth");
      await sendPasswordResetEmail(auth, email);
      setOk(bn ? "পাসওয়ার্ড রিসেট ইমেইল পাঠানো হয়েছে — ইনবক্স দেখুন।" : "Password reset email sent — check your inbox.");
    } catch { setErr(bn ? "রিসেট ইমেইল পাঠানো যায়নি। ইমেইল যাচাই করুন।" : "Could not send reset email. Check the address."); }
    finally { setBusy(false); }
  }
  return (
    <div className="auth">
      <div className="auth-side">
        <h1>Welcome back to <em>bhuiyan</em></h1>
        <p>Your campaigns, orders, messages and wallet are waiting.</p>
        <ul><li>Held payment protection on every job</li><li>Verified creators across 64 districts</li><li>Payouts to bKash, Nagad, Rocket &amp; Upay</li></ul>
      </div>
      <form className="auth-form" onSubmit={submit}>
        <h2>{t("login")}</h2>
        <p className="sub">New here? <Link href={`/signup?next=${encodeURIComponent(next)}`} style={{ color: "var(--purple)", fontWeight: 700 }}>Create an account</Link></p>
        {params.get("next") && <div className="ok">↩ {t("loginToContinue")}</div>}
        {err && <div className="err" role="alert">{err}</div>}{ok && <div className="ok">{ok}</div>}
        <div className="field"><label className="lbl" htmlFor="email">Email</label>
          <input id="email" className="input" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></div>
        <div className="field"><label className="lbl" htmlFor="password">Password</label>
          <div style={{ display: "flex", gap: 8 }}>
            <input id="password" className="input" type={show ? "text" : "password"} required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" />
            <button type="button" className="btn btn-ghost" aria-pressed={show} onClick={() => setShow(!show)}>{show ? "🙈" : "👁"}</button>
          </div>
          <button type="button" onClick={forgot} disabled={busy} style={{ background: "none", border: 0, color: "var(--purple)", fontWeight: 700, padding: "8px 0", cursor: "pointer" }}>{t("forgot")}</button>
        </div>
        <button className="btn btn-purple" style={{ width: "100%" }} disabled={busy}>{busy ? "Please wait…" : t("login")}</button>
        <div className="divider">OR</div>
        <button type="button" className="btn btn-ghost" style={{ width: "100%" }} onClick={google} disabled={busy}>Continue with Google</button>
        <button type="button" className="btn btn-ghost" style={{ width: "100%", marginTop: 10 }}
          onClick={() => { setDemo(true); router.push(next.startsWith("/dashboard") ? next : "/dashboard"); }}>◐ {t("viewDemo")}</button>
      </form>
    </div>
  );
}
export default function LoginPage() { return <Suspense><Inner /></Suspense>; }
