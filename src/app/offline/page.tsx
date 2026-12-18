"use client";
// i279 rounds451-455: offline truth — the service worker caches only this
// page (plus static assets), not saved copies of site pages, and dashboard
// data is never cached. Nothing submitted offline is accepted by Iftopia.
import Link from "next/link";
import { useEffect, useState } from "react";
import { MASCOT_FINAL178 } from "@/lib/mascot-url224"; // i393 offline mascot
import { useLang } from "@/lib/i18n";
const L279: Record<string, { h: string; p: string; home: string; calc: string; back: string; retry: string; need: string }> = {
  en: { h: "You are offline", p: "This offline page is saved on your device, but live campaigns, promoter profiles and your dashboard need a connection. Anything you submit while offline is not received by Iftopia — reconnect and send it again.", home: "Home", calc: "Views calculator", back: "You appear to be back online — reload to continue.", retry: "Reload", need: "Home and the calculator need a connection; while offline they will bring you back to this page." },
  bn: { h: "আপনি অফলাইনে আছেন", p: "এই অফলাইন পেজটি আপনার ডিভাইসে সেভ আছে, কিন্তু live campaign, promoter profile আর আপনার dashboard-এর জন্য connection লাগবে। অফলাইনে যা জমা দেবেন তা Iftopia পায় না — আবার connect করে পাঠান।", home: "হোম", calc: "Views calculator", back: "মনে হচ্ছে আবার অনলাইন হয়েছেন — চালিয়ে যেতে reload করুন।", retry: "Reload", need: "হোম আর calculator-এর জন্য connection লাগবে; অফলাইনে এগুলো আবার এই পেজেই ফিরিয়ে আনবে।" },
  hi: { h: "आप ऑफ़लाइन हैं", p: "यह ऑफ़लाइन पेज आपके डिवाइस पर सेव है, लेकिन live campaign, promoter profile और आपके dashboard के लिए connection चाहिए। ऑफ़लाइन जमा की गई कोई भी चीज़ Iftopia को नहीं मिलती — फिर से connect करके भेजें।", home: "होम", calc: "Views calculator", back: "लगता है आप फिर ऑनलाइन हैं — जारी रखने के लिए reload करें।", retry: "Reload", need: "होम और calculator के लिए connection चाहिए; ऑफ़लाइन में ये आपको इसी पेज पर वापस लाएँगे।" },
  ne: { h: "तपाईं अफलाइन हुनुहुन्छ", p: "यो अफलाइन पृष्ठ तपाईंको डिभाइसमा सेभ छ, तर live campaign, promoter profile र तपाईंको dashboard का लागि connection चाहिन्छ। अफलाइन बुझाएको कुनै पनि कुरा Iftopia ले पाउँदैन — फेरि connect गरेर पठाउनुहोस्।", home: "होम", calc: "Views calculator", back: "तपाईं फेरि अनलाइन हुनुहुन्छ जस्तो छ — जारी राख्न reload गर्नुहोस्।", retry: "Reload", need: "होम र calculator का लागि connection चाहिन्छ; अफलाइनमा यी तपाईंलाई यही पृष्ठमा फर्काउँछन्।" },
};
export default function P() {
  const { lang } = useLang(); const d = L279[lang] || L279.en;
  const [online, setOnline] = useState(false);
  useEffect(() => { const f = () => setOnline(navigator.onLine); f();
    window.addEventListener("online", f); window.addEventListener("offline", f);
    return () => { window.removeEventListener("online", f); window.removeEventListener("offline", f); }; }, []);
  return (<div className="wrap empty"><div className="big big72"><img src={MASCOT_FINAL178} alt="" width={72} height={58} /></div>{/* i393 mascot, not generic globe */}<h1>{d.h}</h1>
    <p role="status">{d.p}</p>
    <div className="offline293" role="status">{online && <p>{d.back}</p>}<button className="btn btn-lime" onClick={() => { if (online) window.location.href = "/"; else window.location.reload(); }}>{d.retry}</button>{/* i398 online reload looped /offline itself */}</div>{/* i393 retry always available */}{/* i293 reload is its own button row, never inline mid-sentence */}
    <p style={{ color: "var(--gray)", fontSize: 13 }}>{d.need}</p>
    <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
      <Link className="btn btn-purple" href="/">{d.home}</Link>
      <Link className="btn btn-ghost" href="/calculator">{d.calc}</Link>
    </div></div>);
}
