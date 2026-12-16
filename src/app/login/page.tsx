"use client";
import Link from "next/link";
import { LineIcon } from "@/components/line-icon";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { safeNext } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { IFTO201_VIDEO, IFTO201_POSTER } from "@/lib/mascot-login201"; // i201 phone white fringe + ground strip removed
import { toast } from "@/components/widgets";

function Inner() {
  const router = useRouter(); const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const { t, lang } = useLang(); // i120 demo-account button removed
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [show, setShow] = useState(false); const [remember120, setRemember120] = useState(true); const [err, setErr] = useState(""); const [ok, setOk] = useState(""); const [busy, setBusy] = useState(false);
  const bn = lang === "bn";
  useEffect(() => { try { const v = localStorage.getItem("bhuiyan-remember120"); if (v) { setEmail(v); setRemember120(true); } } catch {} }, []); // i120 remember-me restores email only, never password
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    try {
      const { auth } = await import("@/lib/firebase");
      const { signInWithEmailAndPassword } = await import("firebase/auth");
      await signInWithEmailAndPassword(auth, email.trim(), password); // i122 spaces around email never fail login
      try { remember120 ? localStorage.setItem("bhuiyan-remember120", email.trim()) : localStorage.removeItem("bhuiyan-remember120"); } catch {}
      // i188  no Welcome back notification on login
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
      await sendPasswordResetEmail(auth, email.trim());
      setOk(bn ? "পাসওয়ার্ড রিসেট ইমেইল পাঠানো হয়েছে — ইনবক্স দেখুন।" : "Password reset email sent — check your inbox.");
    } catch { setErr(bn ? "রিসেট ইমেইল পাঠানো যায়নি। ইমেইল যাচাই করুন।" : "Could not send reset email. Check the address."); }
    finally { setBusy(false); }
  }
  return (
    <div className="auth auth51">
      <div className="auth-side auth189-side">
        <span className="login189-stage"><video className="login189-video" src={IFTO201_VIDEO} poster={IFTO201_POSTER} autoPlay muted loop playsInline preload="auto" aria-hidden width={170} height={170} /></span><h1>{t("welcome51")}</h1><p>{t("simple51Note")}</p>
      </div>
      <form className="auth-form auth119-form auth122-form" onSubmit={submit}>
        <nav className="auth119-tabs" aria-label="Account"><span aria-current="page" className="on">{t("login")}</span><Link href={`/signup?next=${encodeURIComponent(next)}`}>{t("signup119")}</Link></nav>{/* i227 links are navigation, not tabs (no tabpanel/keyboard tab pattern) */}
        <h2>{t("login")}</h2>
        <p className="sub">New here? <Link href={`/signup?next=${encodeURIComponent(next)}`} style={{ color: "var(--purple)", fontWeight: 700 }}>Create an account</Link></p>
        {params.get("next") && <div className="ok">↩ {t("loginToContinue")}</div>}
        {err && <div className="err" role="alert">{err}</div>}{ok && <div className="ok">{ok}</div>}
        <div className="field"><label className="lbl" htmlFor="email">Email</label>
          <input id="email" className="input" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></div>
        <div className="field"><label className="lbl" htmlFor="password">Password</label>
          <div className="pw82">
            <input id="password" className="input" type={show ? "text" : "password"} required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" />
            <button type="button" className="pw82-eye" aria-pressed={show} aria-label={show ? t("hidePassword") : t("showPassword")} onClick={() => setShow(!show)}><LineIcon name="eye" size={18} /></button>
          </div>
        </div>
        <div className="login122-row">
          <label className="login120-remember"><input type="checkbox" checked={remember120} onChange={(e) => setRemember120(e.target.checked)} /> {t("remember120")}</label>
          <button type="button" className="login122-forgot" onClick={forgot} disabled={busy}>{t("forgot")}</button>
        </div>{/* i122 remember + forgot in one row */}
        <button className="btn btn-purple" style={{ width: "100%" }} disabled={busy}>{busy ? <><img src="/api/img224/mascot?v=234" alt="" width={22} height={18} style={{ verticalAlign: -4, marginRight: 8 }} />Please wait…</> : t("login")}</button>
        <div className="divider">OR</div>
        <button type="button" className="btn btn-ghost" style={{ width: "100%" }} onClick={google} disabled={busy}>Continue with Google</button>
      </form>
    </div>
  );
}
export default function LoginPage() { return <Suspense><Inner /></Suspense>; }
