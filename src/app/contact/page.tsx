"use client";
// i233 inline localized errors instead of native browser validation
// bubbles; required fields marked; demo honesty kept.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PageHero } from "@/components/ui";
import { useLang } from "@/lib/i18n";

export default function P() {
  const { lang } = useLang();
  const L271 = { en: { title: "Contact us", sub: "We aim to reply within 24–48 hours, in English or Bangla — an aim, not a guarantee; support hours are being finalised.", reach: "Reach us", via: "Email support via the form", hours: "Support hours are being finalised — no fixed hours are promised yet.", iface: "Interface: English · বাংলা · हिन्दी · नेपाली", replies: "Replies: English or Bangla for now", order: "Order problem? Open your order in My Work first — the proof and reason shown there help resolve it fastest.", help: "Help centre →", sendH: "Send a message", done: "Message received. We aim to reply to your email within 24–48 hours — an aim, not a guarantee.", topic: "Topic", topics: ["General question", "Order / payment problem", "Verification", "Report a problem", "Other"], email: "Email *", ref: "Order / campaign reference (optional)", msg: "Message *", send: "Send message", sending: "Sending…", req: "Required", min: "at least 10 characters", badEmail: "Enter a valid email address.", badMsg: "Write at least 10 characters so we can help.", fail: "Could not send — your text is kept, please try again." },
    bn: { title: "যোগাযোগ করুন", sub: "২৪–৪৮ ঘণ্টার মধ্যে English বা বাংলায় reply দেওয়ার লক্ষ্য রাখি — এটি লক্ষ্য, guarantee নয়; support hours এখনো final হচ্ছে।", reach: "আমাদের কাছে পৌঁছান", via: "Form দিয়ে email support", hours: "Support hours এখনো final হচ্ছে — নির্দিষ্ট সময়ের প্রতিশ্রুতি এখনো দেওয়া হচ্ছে না।", iface: "Interface: English · বাংলা · हिन्दी · नेपाली", replies: "Reply: আপাতত English বা বাংলা", order: "Order-এ সমস্যা? আগে My Work-এ আপনার order খুলুন — সেখানে দেখানো proof ও reason দ্রুত সমাধানে সাহায্য করে।", help: "Help centre →", sendH: "Message পাঠান", done: "Message পৌঁছেছে। ২৪–৪৮ ঘণ্টার মধ্যে আপনার email-এ reply দেওয়ার লক্ষ্য রাখি — এটি লক্ষ্য, guarantee নয়।", topic: "বিষয়", topics: ["সাধারণ প্রশ্ন", "Order / payment সমস্যা", "Verification", "সমস্যা report করুন", "অন্যান্য"], email: "ইমেইল *", ref: "Order / campaign reference (ঐচ্ছিক)", msg: "Message *", send: "Message পাঠান", sending: "পাঠানো হচ্ছে…", req: "অবশ্যই লাগবে", min: "কমপক্ষে ১০ অক্ষর", badEmail: "সঠিক ইমেইল লিখুন।", badMsg: "কমপক্ষে ১০ অক্ষরে সমস্যাটা লিখুন।", fail: "পাঠানো যায়নি — লেখা রয়ে গেছে, আবার চেষ্টা করুন।" },
    hi: { title: "संपर्क करें", sub: "24–48 घंटों के भीतर English या Bangla में reply देने का लक्ष्य है — यह लक्ष्य है, guarantee नहीं; support hours अभी final हो रहे हैं।", reach: "हमसे संपर्क", via: "Form से email support", hours: "Support hours अभी final हो रहे हैं — निश्चित समय का वादा अभी नहीं है।", iface: "Interface: English · বাংলা · हिन्दी · नेपाली", replies: "Reply: अभी English या Bangla", order: "Order समस्या? पहले My Work में अपना order खोलें — वहाँ दिखा proof और reason सबसे तेज़ समाधान में मदद करता है।", help: "Help centre →", sendH: "Message भेजें", done: "Message मिल गया। 24–48 घंटों के भीतर आपके email पर reply देने का लक्ष्य है — यह लक्ष्य है, guarantee नहीं।", topic: "विषय", topics: ["सामान्य प्रश्न", "Order / payment समस्या", "Verification", "समस्या report करें", "अन्य"], email: "ईमेल *", ref: "Order / campaign reference (वैकल्पिक)", msg: "Message *", send: "Message भेजें", sending: "भेजा जा रहा है…", req: "आवश्यक", min: "कम से कम 10 अक्षर", badEmail: "सही ईमेल लिखें।", badMsg: "कम से कम 10 अक्षरों में समस्या लिखें।", fail: "भेजा नहीं जा सका — आपका text सुरक्षित है, फिर कोशिश करें।" },
    ne: { title: "सम्पर्क गर्नुहोस्", sub: "24–48 घण्टाभित्र English वा Bangla मा reply दिने लक्ष्य छ — यो लक्ष्य हो, guarantee होइन; support hours अझै final हुँदैछ।", reach: "हामीसँग पुग्नुहोस्", via: "Form मार्फत email support", hours: "Support hours अझै final हुँदैछ — निश्चित समयको वाचा अझै छैन।", iface: "Interface: English · বাংলা · हिन्दी · नेपाली", replies: "Reply: अहिलेका लागि English वा Bangla", order: "Order समस्या? पहिले My Work मा आफ्नो order खोल्नुहोस् — त्यहाँ देखिएको proof र reason ले छिटो समाधानमा मद्दत गर्छ।", help: "Help centre →", sendH: "Message पठाउनुहोस्", done: "Message प्राप्त भयो। 24–48 घण्टाभित्र तपाईंको email मा reply दिने लक्ष्य छ — यो लक्ष्य हो, guarantee होइन।", topic: "विषय", topics: ["सामान्य प्रश्न", "Order / payment समस्या", "Verification", "समस्या report गर्नुहोस्", "अन्य"], email: "इमेल *", ref: "Order / campaign reference (वैकल्पिक)", msg: "Message *", send: "Message पठाउनुहोस्", sending: "पठाउँदैछ…", req: "आवश्यक", min: "कम्तीमा 10 अक्षर", badEmail: "सही इमेल लेख्नुहोस्।", badMsg: "कम्तीमा 10 अक्षरमा समस्या लेख्नुहोस्।", fail: "पठाउन सकिएन — तपाईंको text सुरक्षित छ, फेरि प्रयास गर्नुहोस्।" } }[lang] || { title: "Contact us", sub: "We aim to reply within 24–48 hours, in English or Bangla — an aim, not a guarantee; support hours are being finalised.", reach: "Reach us", via: "Email support via the form", hours: "Support hours are being finalised — no fixed hours are promised yet.", iface: "Interface: English · বাংলা · हिन्दी · नेपाली", replies: "Replies: English or Bangla for now", order: "Order problem? Open your order in My Work first — the proof and reason shown there help resolve it fastest.", help: "Help centre →", sendH: "Send a message", done: "Message received. We aim to reply to your email within 24–48 hours — an aim, not a guarantee.", topic: "Topic", topics: ["General question", "Order / payment problem", "Verification", "Report a problem", "Other"], email: "Email *", ref: "Order / campaign reference (optional)", msg: "Message *", send: "Send message", sending: "Sending…", req: "Required", min: "at least 10 characters", badEmail: "Enter a valid email address.", badMsg: "Write at least 10 characters so we can help.", fail: "Could not send — your text is kept, please try again." };
  const [done, setDone] = useState(false); const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState(""); const [msg, setMsg] = useState("");
  const [topic, setTopic] = useState("General question"); const [reference, setReference] = useState("");
  const keyRef = useRef(""); if (!keyRef.current) keyRef.current = Math.random().toString(36).slice(2) + Date.now().toString(36);
  const [err, setErr] = useState<Record<string, string>>({});
  const doneRef285 = useRef<HTMLDivElement>(null);
  useEffect(() => { if (done) doneRef285.current?.focus(); }, [done]); // i285 success is announced/focused, not silently swapped in
  const again285 = ({ en: "Send another message", bn: "আরেকটি message পাঠান", hi: "एक और message भेजें", ne: "अर्को message पठाउनुहोस्" } as Record<string, string>)[lang] || "Send another message";
  function again() { keyRef.current = Math.random().toString(36).slice(2) + Date.now().toString(36); setMsg(""); setReference(""); setErr({}); setDone(false); } // i285 fresh idempotency key per message
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      next.email = L271.badEmail;
    if (msg.trim().length < 10)
      next.msg = L271.badMsg;
    setErr(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      const { submitContactMessage } = await import("@/lib/store");
      await submitContactMessage({ topic, email, reference, message: msg, idempotencyKey: keyRef.current });
      window.dispatchEvent(new Event("iftopia-form-saved402")); setDone(true); // success only after real Firestore save (i235)
    } catch {
      setErr({ form: L271.fail });
    } finally { setBusy(false); }
  }
  return (<><PageHero title={L271.title} sub={L271.sub} />
    <section className="sec"><div className="wrap" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(300px,100%),1fr))", gap: 24, alignItems: "start" }}>
      <div className="panel"><h3>{L271.reach}</h3><p style={{ color: "var(--gray)", lineHeight: 1.9 }}>{L271.via}<br />Dhaka, Bangladesh<br />{L271.hours}<br />{L271.iface}<br />{L271.replies}</p>
        <p style={{ color: "var(--gray)" }}>{L271.order} <Link href="/help" style={{ color: "var(--purple)", fontWeight: 800 }}>{L271.help}</Link></p></div>
      <div className="panel"><h3>{L271.sendH}</h3>
        {done ? <div><div className="ok" role="status" tabIndex={-1} ref={doneRef285}>{L271.done}</div><button type="button" className="btn btn-ghost" style={{ marginTop: 14, minHeight: 44 }} onClick={again}>{again285}</button></div> :
          <form noValidate onSubmit={submit}>
            <p style={{ color: "var(--gray)", fontSize: 13 }}>* {L271.req}</p>
            <div className="field"><label className="lbl" htmlFor="contact-topic218">{L271.topic}</label>
              <select id="contact-topic218" className="input" value={topic} onChange={(e) => setTopic(e.target.value)}>{["General question", "Order / payment problem", "Verification", "Report a problem", "Other"].map((v, i) => <option key={v} value={v}>{L271.topics[i]}</option>)}</select>{/* i271 stored topic values stay the rules allowlist; labels localised */}</div>
            <div className="field"><label className="lbl" htmlFor="contact-email218">{L271.email}</label>
              <input id="contact-email218" autoComplete="email" inputMode="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} className="input" type="email" maxLength={160} value={email}
                aria-invalid={!!err.email} aria-describedby={err.email ? "contact-email-err" : undefined}
                onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
              {err.email && <p id="contact-email-err" className="err" role="alert">{err.email}</p>}</div>
            <div className="field"><label className="lbl" htmlFor="contact-ref218">{L271.ref}</label>
              <input id="contact-ref218" className="input" maxLength={80} value={reference} onChange={(e) => setReference(e.target.value)} /></div>
            <div className="field"><label className="lbl" htmlFor="contact-msg218">{L271.msg}</label>
              <textarea id="contact-msg218" className="input" rows={5} value={msg}
                aria-invalid={!!err.msg} aria-describedby={err.msg ? "contact-msg-count285 contact-msg-err" : "contact-msg-count285"}
                onChange={(e) => setMsg(e.target.value)} maxLength={4000} />
              <p id="contact-msg-count285" style={{ color: "var(--gray)", fontSize: 12 }}>{`${msg.length} / 4000 · ${L271.min}`}</p>{/* i285 counter counts what maxLength counts, one template string */}
              {err.msg && <p id="contact-msg-err" className="err" role="alert">{err.msg}</p>}</div>
            {err.form && <p className="err" role="alert">{err.form}</p>}
            <button className="btn btn-purple" style={{ width: "100%", minHeight: 52 }} disabled={busy}>{busy ? L271.sending : L271.send}</button>
          </form>}</div>
    </div></section></>);
}
