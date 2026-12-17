"use client";
// i232 real recovery route: /forgot-password was captured by the
// [username] creator-profile route. Reserved + middleware REAL list
// updated so this page is served, never a profile.
// i271 localised en/bn/hi/ne + two-step confirm (parity with login
// i257); neutral enumeration-safe result and 60s cooldown kept.
import Link from "next/link";
import { useState } from "react";
import { useLang } from "@/lib/i18n";

const L271: Record<string, Record<string, string>> = {
  en: { h: "Forgot your password?", sub: "Enter the email you signed up with and we will send a secure reset link. Iftopia never asks for your password or any code by chat or phone.", email: "Email", send: "Send reset link", sending: "Sending…", back: "← Back to log in", enter: "Enter your email first.", wait: "Please wait a minute before requesting another reset link.", neutral: "If an account matches that email, password reset instructions will be sent. Check your inbox and spam folder.", confirm: "Send a password reset link to", yes: "Yes, send it", cancel: "Cancel", invalid: "Enter a valid email address." },
  bn: { h: "পাসওয়ার্ড ভুলে গেছেন?", sub: "যে ইমেইল দিয়ে সাইন আপ করেছেন তা লিখুন, আমরা নিরাপদ রিসেট লিংক পাঠাবো। Iftopia কখনো chat বা ফোনে পাসওয়ার্ড বা কোনো code চায় না।", email: "ইমেইল", send: "রিসেট লিংক পাঠান", sending: "পাঠানো হচ্ছে…", back: "← লগইনে ফিরুন", enter: "আগে আপনার ইমেইল লিখুন।", wait: "আরেকটি রিসেট লিংক চাওয়ার আগে এক মিনিট অপেক্ষা করুন।", neutral: "ওই ইমেইলের অ্যাকাউন্ট থাকলে পাসওয়ার্ড রিসেটের নির্দেশ পাঠানো হবে। ইনবক্স ও স্প্যাম ফোল্ডার দেখুন।", confirm: "রিসেট লিংক পাঠাবো এই ইমেইলে:", yes: "হ্যাঁ, পাঠান", cancel: "বাতিল", invalid: "সঠিক ইমেইল ঠিকানা লিখুন।" },
  hi: { h: "पासवर्ड भूल गए?", sub: "जिस ईमेल से साइन अप किया था वह लिखें, हम सुरक्षित रीसेट लिंक भेजेंगे। Iftopia कभी chat या फ़ोन पर पासवर्ड या कोई code नहीं माँगता।", email: "ईमेल", send: "रीसेट लिंक भेजें", sending: "भेजा जा रहा है…", back: "← लॉग इन पर वापस", enter: "पहले अपना ईमेल लिखें।", wait: "एक और रीसेट लिंक माँगने से पहले एक मिनट प्रतीक्षा करें।", neutral: "यदि उस ईमेल से खाता मिलता है, तो पासवर्ड रीसेट निर्देश भेजे जाएँगे। इनबॉक्स और स्पैम फ़ोल्डर देखें।", confirm: "रीसेट लिंक इस ईमेल पर भेजें:", yes: "हाँ, भेजें", cancel: "रद्द करें", invalid: "सही ईमेल पता लिखें।" },
  ne: { h: "पासवर्ड बिर्सनुभयो?", sub: "साइन अप गरेको इमेल लेख्नुहोस्, हामी सुरक्षित रिसेट लिङ्क पठाउनेछौं। Iftopia ले कहिल्यै chat वा फोनमा पासवर्ड वा कुनै code माग्दैन।", email: "इमेल", send: "रिसेट लिङ्क पठाउनुहोस्", sending: "पठाउँदैछ…", back: "← लग इनमा फर्कनुहोस्", enter: "पहिले आफ्नो इमेल लेख्नुहोस्।", wait: "अर्को रिसेट लिङ्क माग्नुअघि एक मिनेट पर्खनुहोस्।", neutral: "त्यो इमेलसँग खाता मिलेमा पासवर्ड रिसेट निर्देशन पठाइनेछ। इनबक्स र स्प्याम फोल्डर हेर्नुहोस्।", confirm: "रिसेट लिङ्क यस इमेलमा पठाउने:", yes: "हो, पठाउनुहोस्", cancel: "रद्द गर्नुहोस्", invalid: "सही इमेल ठेगाना लेख्नुहोस्।" },
};

export default function ForgotPasswordPage() {
  const { lang } = useLang(); const d = L271[lang] || L271.en;
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false); const [cool262, setCool262] = useState(0);
  const [arm271, setArm271] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setMsg("");
    if (!email.trim()) { setErr(d.enter); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setErr(d.invalid); return; } // i286 inline localised validation, no native English bubble
    if (cool262 > Date.now()) { setMsg(d.wait); return; }
    if (!arm271) { setArm271(true); return; }
    setArm271(false); setBusy(true);
    try {
      const { auth } = await import("@/lib/firebase");
      const { sendPasswordResetEmail } = await import("firebase/auth");
      await sendPasswordResetEmail(auth, email.trim());
    } catch { /* i262 enumeration-safe neutral answer either way */ }
    finally { setBusy(false); setCool262(Date.now() + 60000); setMsg(d.neutral); }
  }
  return (
    <section className="sec"><div className="wrap" style={{ maxWidth: 520 }}>
      <Link href="/" className="auth293-home"><img src="/api/img224/mascot?v=234" alt="" width={26} height={22} />Iftopia<span aria-hidden>←</span></Link>{/* i293 same logo/back-home chrome as login/signup */}
      <h1>{d.h}</h1>
      <p style={{ color: "var(--gray)", lineHeight: 1.7 }}>{d.sub}</p>
      {msg && <div className="ok" role="status">{msg}</div>}
      {err && <div className="err" role="alert" id="fp-err286">{err}</div>}
      <form onSubmit={submit} noValidate>
        <div className="field"><label className="lbl" htmlFor="fp-email">{d.email}</label>
          <input id="fp-email" className="input" type="email" required autoComplete="email" maxLength={160}
            aria-invalid={!!err} aria-describedby={err ? "fp-err286" : undefined} value={email} onChange={(e) => { setEmail(e.target.value); setArm271(false); setMsg(""); setErr(""); }} placeholder="you@example.com" /></div>
        {arm271 && <div className="ok" role="status">{d.confirm} {email.trim()}? <button type="submit" className="btn btn-ghost" style={{ padding: "6px 14px", minHeight: 44 }} disabled={busy}>{d.yes}</button> <button type="button" className="btn btn-ghost" style={{ padding: "6px 14px", minHeight: 44 }} onClick={() => setArm271(false)}>{d.cancel}</button></div>}
        <button className="btn btn-lime" style={{ width: "100%", minHeight: 52, background: "var(--purple)", color: "#ffffff" }} disabled={busy}>
          {busy ? d.sending : d.send}</button>
      </form>
      <p style={{ marginTop: 18 }}><Link href="/login" style={{ color: "var(--purple)", fontWeight: 700 }}>{d.back}</Link></p>
    </div></section>
  );
}
