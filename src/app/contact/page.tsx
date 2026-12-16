"use client";
// i233 inline localized errors instead of native browser validation
// bubbles; required fields marked; demo honesty kept.
import { useRef, useState } from "react";
import Link from "next/link";
import { PageHero } from "@/components/ui";
import { useLang } from "@/lib/i18n";

export default function P() {
  const { lang } = useLang(); const bn = lang === "bn";
  const [done, setDone] = useState(false); const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState(""); const [msg, setMsg] = useState("");
  const [topic, setTopic] = useState("General question"); const [reference, setReference] = useState("");
  const keyRef = useRef(""); if (!keyRef.current) keyRef.current = Math.random().toString(36).slice(2) + Date.now().toString(36);
  const [err, setErr] = useState<Record<string, string>>({});
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      next.email = bn ? "সঠিক ইমেইল লিখুন।" : "Enter a valid email address.";
    if (msg.trim().length < 10)
      next.msg = bn ? "কমপক্ষে ১০ অক্ষরে সমস্যাটা লিখুন।" : "Write at least 10 characters so we can help.";
    setErr(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      const { submitContactMessage } = await import("@/lib/store");
      await submitContactMessage({ topic, email, reference, message: msg, idempotencyKey: keyRef.current });
      setDone(true); // success only after real Firestore save (i235)
    } catch {
      setErr({ form: bn ? "পাঠানো যায়নি — লেখা রয়ে গেছে, আবার চেষ্টা করুন।" : "Could not send — your text is kept, please try again." });
    } finally { setBusy(false); }
  }
  return (<><PageHero title="Contact us" sub="We aim to reply within 24–48 hours on working days, in English or Bangla — an aim, not a guarantee; support hours are being finalised." />
    <section className="sec"><div className="wrap" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(300px,100%),1fr))", gap: 24, alignItems: "start" }}>
      <div className="panel"><h3>Reach us</h3><p style={{ color: "var(--gray)", lineHeight: 1.9 }}>Email support via the form<br />Dhaka, Bangladesh<br />Sat–Thu, 10am–8pm (Asia/Dhaka)<br />English · বাংলা · हिन्दी · नेपाली</p>
        <p style={{ color: "var(--gray)" }}>Order problem? Open the order room first — evidence there resolves disputes fastest. <Link href="/help" style={{ color: "var(--purple)", fontWeight: 800 }}>Help centre →</Link></p></div>
      <div className="panel"><h3>Send a message</h3>
        {done ? <div className="ok" role="status">Message received. We will reply to your email.</div> :
          <form noValidate onSubmit={submit}>
            <p style={{ color: "var(--gray)", fontSize: 13 }}>* {bn ? "অবশ্যই লাগবে" : "Required"}</p>
            <div className="field"><label className="lbl" htmlFor="contact-topic218">Topic</label>
              <select id="contact-topic218" className="input" value={topic} onChange={(e) => setTopic(e.target.value)}><option>General question</option><option>Order / payment problem</option><option>Verification</option><option>Report a problem</option><option>Partnership</option></select></div>
            <div className="field"><label className="lbl" htmlFor="contact-email218">Email *</label>
              <input id="contact-email218" autoComplete="email" className="input" type="email" value={email}
                aria-invalid={!!err.email} aria-describedby={err.email ? "contact-email-err" : undefined}
                onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
              {err.email && <p id="contact-email-err" className="err" role="alert">{err.email}</p>}</div>
            <div className="field"><label className="lbl" htmlFor="contact-ref218">Order / campaign reference (optional)</label>
              <input id="contact-ref218" className="input" placeholder="ORD-1001" value={reference} onChange={(e) => setReference(e.target.value)} /></div>
            <div className="field"><label className="lbl" htmlFor="contact-msg218">Message *</label>
              <textarea id="contact-msg218" className="input" rows={5} value={msg}
                aria-invalid={!!err.msg} aria-describedby={err.msg ? "contact-msg-err" : undefined}
                onChange={(e) => setMsg(e.target.value)} maxLength={4000} />
              <p style={{ color: "var(--gray)", fontSize: 12 }}>{msg.trim().length}/4000{" · "}{bn ? "কমপক্ষে ১০ অক্ষর" : "at least 10 characters"}</p>
              {err.msg && <p id="contact-msg-err" className="err" role="alert">{err.msg}</p>}</div>
            {err.form && <p className="err" role="alert">{err.form}</p>}
            <button className="btn btn-purple" style={{ width: "100%", minHeight: 52 }} disabled={busy}>{busy ? (bn ? "পাঠানো হচ্ছে…" : "Sending…") : "Send message"}</button>
          </form>}</div>
    </div></section></>);
}
