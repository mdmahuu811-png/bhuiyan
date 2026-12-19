"use client";
import Link from "next/link";
import { LineIcon } from "@/components/line-icon";
import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { safeNext, useAuth } from "@/lib/auth";
import { destNotice257 } from "@/lib/dest257";
import { useLang } from "@/lib/i18n";
import { AuthMascot401 } from "@/components/mascot-video300"; // i300 no native play overlay // i201 phone white fringe + ground strip removed
import { toast } from "@/components/widgets";
import { AuthSkeleton295 } from "@/components/auth295"; // i295 logo first paint

function Inner() {
  const router = useRouter(); const params = useSearchParams();
  const rawNext274 = params.get("next"); const next = safeNext(rawNext274, "/dashboard/settings"); // i402 owner: login lands direct Settings (deep link next preserved); signup lands Browse Campaigns
  const { user: signedIn311, loading: authLoading311 } = useAuth();
  const submittingRef311 = useRef(false);
  useEffect(() => { if (!authLoading311 && signedIn311 && !submittingRef311.current) router.replace(next); }, [authLoading311, signedIn311, next, router]); // i311 signed-in redirect, never races profile save
  const showDest274 = !!rawNext274 && safeNext(rawNext274) === rawNext274; // i274
  const { t, lang } = useLang(); // i120 demo-account button removed
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [resetArm257, setResetArm257] = useState(false);
  const [show, setShow] = useState(false); const [remember120, setRemember120] = useState(false); const [err, setErr] = useState(""); const [ok, setOk] = useState(""); const [busy, setBusy] = useState(false); // i271 remember never pre-ticked on shared device
  const L285 = ({ en:{account:"Account",newHere:"New here?",create:"Create an account",email:"Email",password:"Password",pwPh:"Your password",wait:"Please wait…",or:"OR",google:"Continue with Google",badLogin:"Could not log in. Check your email and password, or sign up if you are new.",badGoogle:"Google login did not complete. Please try again.",needEmail:"Enter your email first, then tap reset.",resetAsk:(e:string)=>`Send a password reset link to ${e}?`,yes:"Yes, send it",cancel:"Cancel"},
    bn:{account:"অ্যাকাউন্ট",newHere:"নতুন এখানে?",create:"অ্যাকাউন্ট তৈরি করুন",email:"ইমেইল",password:"পাসওয়ার্ড",pwPh:"আপনার পাসওয়ার্ড",wait:"অপেক্ষা করুন…",or:"অথবা",google:"Google দিয়ে চালিয়ে যান",badLogin:"লগইন হয়নি। ইমেইল ও পাসওয়ার্ড যাচাই করুন, নতুন হলে সাইন আপ করুন।",badGoogle:"Google লগইন সম্পূর্ণ হয়নি। আবার চেষ্টা করুন।",needEmail:"আগে আপনার ইমেইল লিখুন, তারপর রিসেট চাপুন।",resetAsk:(e:string)=>`রিসেট লিংক পাঠাবো এই ইমেইলে: ${e}?`,yes:"হ্যাঁ, পাঠান",cancel:"বাতিল"},
    hi:{account:"खाता",newHere:"यहाँ नए हैं?",create:"खाता बनाएँ",email:"ईमेल",password:"पासवर्ड",pwPh:"आपका पासवर्ड",wait:"कृपया प्रतीक्षा करें…",or:"या",google:"Google से जारी रखें",badLogin:"लॉग इन नहीं हुआ। अपना ईमेल और पासवर्ड जाँचें, या नए हैं तो साइन अप करें।",badGoogle:"Google लॉग इन पूरा नहीं हुआ। फिर कोशिश करें।",needEmail:"पहले अपना ईमेल लिखें, फिर रीसेट दबाएँ।",resetAsk:(e:string)=>`इस ईमेल पर पासवर्ड रीसेट लिंक भेजें: ${e}?`,yes:"हाँ, भेजें",cancel:"रद्द करें"},
    ne:{account:"खाता",newHere:"यहाँ नयाँ हुनुहुन्छ?",create:"खाता बनाउनुहोस्",email:"इमेल",password:"पासवर्ड",pwPh:"तपाईंको पासवर्ड",wait:"कृपया पर्खनुहोस्…",or:"वा",google:"Google बाट जारी राख्नुहोस्",badLogin:"लग इन भएन। आफ्नो इमेल र पासवर्ड जाँच्नुहोस्, वा नयाँ हुनुहुन्छ भने साइन अप गर्नुहोस्।",badGoogle:"Google लग इन पूरा भएन। फेरि प्रयास गर्नुहोस्।",needEmail:"पहिले आफ्नो इमेल लेख्नुहोस्, त्यसपछि रिसेट थिच्नुहोस्।",resetAsk:(e:string)=>`यो इमेलमा पासवर्ड रिसेट लिङ्क पठाउने: ${e}?`,yes:"हो, पठाउनुहोस्",cancel:"रद्द गर्नुहोस्"}} as Record<string,any>)[lang]; // i285 login shell localised en/bn/hi/ne (was en/bn only)
  useEffect(() => { try { const v = localStorage.getItem("bhuiyan-remember120"); if (v) setEmail(v); } catch {} }, []);
  useEffect(() => { // i323 phone Google redirect return (popup fails in many mobile/PWA browsers)
    (async () => { let pending402 = false; try { pending402 = sessionStorage.getItem("bhuiyan-google-redirect402") === "1"; sessionStorage.removeItem("bhuiyan-google-redirect402"); } catch {} // i402 stale banner: redirect error only after a real redirect attempt, one-shot cleared
      try { const { auth } = await import("@/lib/firebase"); const { getRedirectResult } = await import("firebase/auth");
      const r = await getRedirectResult(auth); if (r?.user) router.replace(next); } catch (e:any) { if (!pending402) return; const c=String(e?.code||""); setErr(c.includes("popup") ? "Google window was blocked or closed — try again, or log in with email and password." : c.includes("unauthorized-domain") ? "This web address is not allowed for Google login yet — tell Iftopia support." : L285.badGoogle); } })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps // i291 remember-me checkbox always starts OFF (even when a saved email is prefilled) — user must opt in each login; email only, never password
  async function submit(e: React.FormEvent) {
    e.preventDefault(); submittingRef311.current = true; setErr(""); setOk(""); setShow(false); setBusy(true); // i398 ok+err never together // i285 password never stays visible through submit
    try {
      const { auth } = await import("@/lib/firebase");
      const { signInWithEmailAndPassword, setPersistence, browserLocalPersistence } = await import("firebase/auth"); await setPersistence(auth, browserLocalPersistence).catch(() => {});
      await signInWithEmailAndPassword(auth, email.trim(), password); // i122 spaces around email never fail login
      try { remember120 ? localStorage.setItem("bhuiyan-remember120", email.trim()) : localStorage.removeItem("bhuiyan-remember120"); } catch {}
      // i188  no Welcome back notification on login
      router.push(next);
    } catch (e:any) { const c=String(e?.code||""); setErr(c.includes("network") ? "Network problem — check your internet and try again." : c.includes("too-many") ? "Too many tries — wait a few minutes, then try again." : c.includes("unauthorized-domain") ? "This web address is not allowed for login yet — tell Iftopia support." : L285.badLogin); } // i323 real reason, not generic
    finally { setBusy(false); submittingRef311.current = false; } // i398
  }
  async function google() {
    submittingRef311.current = true; setErr(""); setShow(false); setBusy(true);
    try {
      const { auth } = await import("@/lib/firebase");
      const { GoogleAuthProvider, signInWithPopup, signInWithRedirect, setPersistence, browserLocalPersistence } = await import("firebase/auth"); await setPersistence(auth, browserLocalPersistence).catch(() => {});
      const standalone323 = window.matchMedia("(display-mode: standalone)").matches || (navigator as any).standalone === true;
      const mobile323 = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      if (standalone323 || mobile323) { try { sessionStorage.setItem("bhuiyan-google-redirect402", "1"); } catch {} await signInWithRedirect(auth, new GoogleAuthProvider()); return; } // i323 popup blocked/closed on phones
      await signInWithPopup(auth, new GoogleAuthProvider());
      router.push(next);
    } catch (e:any) { const c=String(e?.code||""); setErr(c.includes("popup") ? "Google window was blocked or closed — try again, or log in with email and password." : c.includes("unauthorized-domain") ? "This web address is not allowed for Google login yet — tell Iftopia support." : L285.badGoogle); }
    finally { setBusy(false); submittingRef311.current = false; } // i398
  }
  const resetNeutral257 = { en: "If an account matches that email, password reset instructions will be sent. Check your inbox and spam folder.", bn: "ওই ইমেইলের অ্যাকাউন্ট থাকলে পাসওয়ার্ড রিসেটের নির্দেশ পাঠানো হবে। ইনবক্স ও স্প্যাম ফোল্ডার দেখুন।", hi: "यदि उस ईमेल से खाता मिलता है, तो पासवर्ड रीसेट निर्देश भेजे जाएँगे। इनबॉक्स और स्पैम फ़ोल्डर देखें।", ne: "त्यो इमेलसँग खाता मिलेमा पासवर्ड रिसेट निर्देशन पठाइनेछ। इनबक्स र स्प्याम फोल्डर हेर्नुहोस्।" }[lang] || "If an account matches that email, password reset instructions will be sent. Check your inbox and spam folder.";
  async function forgot() { // i257 two-step confirm, enumeration-safe neutral result either way
    if (!email.trim()) { setErr(L285.needEmail); return; }
    if (!resetArm257) { setErr(""); setOk(""); setResetArm257(true); return; }
    setResetArm257(false); setErr(""); setBusy(true);
    try {
      const { auth } = await import("@/lib/firebase");
      const { sendPasswordResetEmail } = await import("firebase/auth");
      await sendPasswordResetEmail(auth, email.trim());
    } catch { /* neutral below: never reveal whether the account exists */ }
    setOk(resetNeutral257);
    setBusy(false);
  }
  return (
    <div className="auth auth51 auth299 auth302 auth303 auth304">
      <div className="auth-side auth189-side auth298-side">
        <span className="login189-stage"><AuthMascot401 /></span><h1>{t("welcome51")}</h1><p>{t("simple51Note")}</p>
      </div>
      <form className="auth-form auth119-form auth122-form" onSubmit={submit}>
        <Link href="/" className="auth293-home"><img src="/api/img224/mascot?v=234" alt="" width={26} height={22} />Iftopia<span aria-hidden>←</span></Link>{/* i293 logo/back-home chrome, auth never isolated */}
        <nav className="auth119-tabs" aria-label={L285.account}><span aria-current="page" className="on">{t("login")}</span><Link href={`/signup?next=${encodeURIComponent(next)}`}>{t("signup119")}</Link></nav>{/* i227 links are navigation, not tabs (no tabpanel/keyboard tab pattern) */}
        <h2>{t("login")}</h2>
        <p className="sub">{L285.newHere} <Link href={`/signup?next=${encodeURIComponent(next)}`} style={{ color: "var(--purple)", fontWeight: 700 }}>{L285.create}</Link></p>
        {showDest274 && <div className="ok" role="status">↩ {destNotice257(next, lang, "login")}</div>}
        {err && <div className="err" role="alert" ref={(el)=>{ el?.scrollIntoView({block:"center",behavior:"smooth"}); }}>{err}</div>}{ok && <div className="ok">{ok}</div>}
        <div className="field"><label className="lbl" htmlFor="email">{L285.email}</label>
          <input id="email" className="input" type="email" inputMode="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} required autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setResetArm257(false); }} placeholder="you@example.com" /></div>
        <div className="field"><label className="lbl" htmlFor="password">{L285.password}</label>
          <div className="pw82">
            <input id="password" className="input" type={show ? "text" : "password"} required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={L285.pwPh} />
            <button type="button" className="pw82-eye" aria-pressed={show} aria-label={show ? t("hidePassword") : t("showPassword")} onClick={() => setShow(!show)}><LineIcon name="eye" size={18} /></button>
          </div>
        </div>
        <div className="login122-row">
          <label className="login120-remember"><input type="checkbox" checked={remember120} onChange={(e) => setRemember120(e.target.checked)} /> {t("remember120")}</label>
          <button type="button" className="login122-forgot" onClick={forgot} disabled={busy}>{t("forgot")}</button>
        </div>{/* i122 remember + forgot in one row */}
        <p style={{ color: "var(--gray)", fontSize: 12, margin: "2px 0 0" }}>{({ en: "Remember me saves only your email on this device — never your password. Turn it off on a shared device.", bn: "Remember me শুধু এই device-এ আপনার ইমেইল রাখে — পাসওয়ার্ড কখনো নয়। Shared device-এ বন্ধ রাখুন।", hi: "Remember me केवल इस device पर आपका ईमेल रखता है — पासवर्ड कभी नहीं। Shared device पर बंद रखें।", ne: "Remember me ले यस device मा तपाईंको इमेल मात्र राख्छ — पासवर्ड कहिल्यै होइन। Shared device मा बन्द राख्नुहोस्।" } as Record<string, string>)[lang] || "Remember me saves only your email on this device — never your password. Turn it off on a shared device."}</p>
        {resetArm257 && <div className="ok" role="status">{L285.resetAsk(email.trim())} <button type="button" className="btn btn-ghost" style={{ padding: "6px 14px", minHeight: 44 }} onClick={forgot} disabled={busy}>{L285.yes}</button> <button type="button" className="btn btn-ghost" style={{ padding: "6px 14px", minHeight: 44 }} onClick={() => setResetArm257(false)}>{L285.cancel}</button></div>}
        <button className="btn btn-purple" style={{ width: "100%" }} disabled={busy}>{busy ? <><img src="/api/img224/mascot?v=234" alt="" width={22} height={18} style={{ verticalAlign: -4, marginRight: 8 }} />{L285.wait}</> : t("login")}</button>
        <div className="divider">{L285.or}</div>
        <button type="button" className="btn btn-ghost" style={{ width: "100%" }} onClick={google} disabled={busy}><span className="g298" aria-hidden="true">G</span>{L285.google}</button>
      </form>
    </div>
  );
}
export default function LoginPage() { return <Suspense fallback={<AuthSkeleton295 />}><Inner /></Suspense>; }
