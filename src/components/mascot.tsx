"use client";
// Mascot AI chat (Toufiq-confirmed, replaces Messages/support entry):
// chameleon avatar, instant FAQ answers bn/en/hi/ne by keyword match,
// escalate to admin via support ticket / guest report. No fake AI claim:
// answers are the platform FAQ, unknown questions escalate.
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useLang, type Lang } from "@/lib/i18n";
import { MASCOT_FINAL178 } from "@/lib/mascot-final178";
import { IFTO179_VIDEO, IFTO179_POSTER } from "@/lib/mascot-splash179";
import { LineIcon } from "@/components/line-icon";
import { IFTO196_FLOAT } from "@/lib/mascot-float196"; // i196 floating live mascot eye fix
type QA = { keys: string[]; href?: string; a: Record<Lang, string> };
const FAQ: QA[] = [
  { href: "/calculator", keys: ["pay", "price", "rate", "million", "অর্থ", "পেমেন্ট", "रेट", "भुक्तानी", "दर"], a: {
    en: "Iftopia pays per million counted views at a rate agreed per campaign before work starts. The calculator shows the maths with your own rate — no platform rate is locked yet.",
    bn: "Iftopia কাজ শুরুর আগে ঠিক করা রেটে প্রতি মিলিয়ন গণনা করা ভিউতে পেমেন্ট করে। ক্যালকুলেটরে নিজের রেট দিয়ে হিসাব দেখো — প্ল্যাটফর্ম রেট এখনো lock হয়নি।",
    hi: "Iftopia काम शुरू होने से पहले तय दर पर प्रति मिलियन गिने व्यूज़ का भुगतान करते हैं। कैलकुलेटर में अपनी दर से हिसाब देखें — प्लेटफ़ॉर्म दर अभी तय नहीं है।",
    ne: "Iftopia ले काम सुरु हुनुअघि तय दरमा प्रति मिलियन गनिएको भ्युको भुक्तानी गर्छ। क्यालकुलेटरमा आफ्नो दरले हिसाब हेर्नुहोस् — प्लेटफर्म दर अझै तय छैन।" } },
  { href: "/get-started", keys: ["verif", "badge", "ভেরিফাই", "सत्यापन", "प्रमाणीकरण"], a: {
    en: "Complete your profile, add real platform + portfolio links, then submit for review. Verification, completion % and public visibility are three separate states.",
    bn: "প্রোফাইল সম্পূর্ণ করো, আসল প্ল্যাটফর্ম + পোর্টফোলিও লিংক দাও, তারপর রিভিউতে জমা দাও। ভেরিফিকেশন, সম্পূর্ণতা আর দৃশ্যমানতা তিনটি আলাদা অবস্থা।",
    hi: "प्रोफ़ाइल पूरी करें, असली प्लेटफ़ॉर्म + पोर्टफ़ोलियो लिंक दें, फिर समीक्षा के लिए भेजें। सत्यापन, पूर्णता और दृश्यता तीन अलग स्थितियाँ हैं।",
    ne: "प्रोफाइल पूरा गर्नुहोस्, वास्तविक प्लेटफर्म + पोर्टफोलियो लिङ्क दिनुहोस्, त्यसपछि समीक्षाका लागि पठाउनुहोस्। प्रमाणीकरण, पूर्णता र दृश्यता तीन फरक अवस्था हुन्।" } },
  { href: "/dashboard/earnings", keys: ["payout", "withdraw", "bkash", "nagad", "পেআউট", "তুল", "निकासी", "झिक"], a: {
    en: "Approved earnings move to your wallet; withdraw to bKash, Nagad or Binance from Earnings. All rails are displayed; availability is confirmed at order time.",
    bn: "অনুমোদিত আয় ওয়ালেটে যায়; Earnings থেকে bKash, Nagad বা Binance-এ তোলো। সব rail দেখানো আছে; প্রাপ্যতা অর্ডারের সময় নিশ্চিত হয়।",
    hi: "स्वीकृत कमाई वॉलेट में जाती है; Earnings से bKash, Nagad या Binance में निकालें। सभी रेल दिखाए गए हैं; उपलब्धता ऑर्डर पर तय होती है।",
    ne: "स्वीकृत कमाइ वालेटमा जान्छ; Earnings बाट bKash, Nagad वा Binance मा झिक्नुहोस्। सबै रेल देखाइएका छन्; उपलब्धता अर्डरमा तय हुन्छ।" } },
  { href: "/refund-policy", keys: ["dispute", "refund", "বিরোধ", "রিফান্ড", "विवाद", "रिफ़ंड"], a: {
    en: "Open the order room first — live link + clear message solves most issues. Still stuck? Raise a dispute with evidence; held money freezes until a decision. Escalate below if urgent.",
    bn: "আগে অর্ডার রুম খোলো — লাইভ লিংক + স্পষ্ট মেসেজে বেশিরভাগ মিটে যায়। না মিটলে প্রমাণসহ বিরোধ খোলো; সিদ্ধান্ত না হওয়া পর্যন্ত অর্থ freeze থাকে।",
    hi: "पहले ऑर्डर रूम खोलें — लाइव लिंक + स्पष्ट संदेश से ज़्यादातर मामले सुलझते हैं। न सुलझे तो प्रमाण सहित विवाद खोलें; निर्णय तक राशि रुकी रहती है।",
    ne: "पहिले अर्डर रुम खोल्नुहोस् — लाइभ लिङ्क + स्पष्ट सन्देशले धेरैजसो मिल्छ। नमिले प्रमाणसहित विवाद खोल्नुहोस्; निर्णय नहुँदासम्म रकम रोकिन्छ।" } },
  { href: "/dashboard/campaigns", keys: ["campaign", "apply", "ক্যাম্পেইন", "आवेदन", "क्याम्पेन"], a: {
    en: "Iftopia posts every campaign — companies deal with Iftopia personally, there is no brand account. Browse campaigns, check the dollar rate, then apply with your platform link.",
    bn: "সব campaign Iftopia-ই দেয় — company সরাসরি Iftopia-এর সাথে কথা বলে, brand account নেই। Campaign দেখো, dollar rate দেখো, তারপর platform link দিয়ে apply করো।",
    hi: "हर campaign Iftopia ही देता है — company सीधे Iftopia से बात करती है, brand account नहीं है। Campaign देखें, dollar rate देखें, फिर platform link से apply करें।",
    ne: "हरेक campaign Iftopia ले नै दिन्छ — company सिधै Iftopia सँग कुरा गर्छ, brand account छैन। Campaign हेर्नुहोस्, dollar rate हेर्नुहोस्, त्यसपछि platform link ले apply गर्नुहोस्।" } },
  { href: "/view-verification", keys: ["order", "logo", "proof", "views", "অর্ডার", "লোগো", "ভিউ", "ऑर्डर", "लोगो", "अर्डर"], a: {
    en: "When Iftopia selects you, you get the logo, post with it in your video, then submit the live link as proof from My Orders. Counted views are checked per campaign; payment in US dollars ($) follows approval.",
    bn: "Iftopia বেছে নিলে logo পাবা, ভিডিওতে logo রেখে post করে My Orders থেকে live link proof দিবা। Counted views campaign অনুযায়ী check হয়; approve হলে US dollar ($)-এ payment।",
    hi: "Iftopia चुने तो logo मिलेगा, video में logo रखकर post करें और My Orders से live link proof दें। Counted views campaign अनुसार check होते हैं; approve होने पर US dollar ($) में payment।",
    ne: "Iftopia ले छानेपछि logo पाउनुहुन्छ, video मा logo राखेर post गर्नुहोस् र My Orders बाट live link proof दिनुहोस्। Counted views campaign अनुसार check हुन्छ; approve भएपछि US dollar ($)-मा payment।" } },
  { href: "/get-started", keys: ["signup", "join", "creator", "brand", "সাইন", "যোগ", "साइन", "जोडिन"], a: {
    en: "Tap Get Started and create your promoter account — one account type only. Finish your profile, add platform links and a work sample, then apply to Iftopia campaigns.",
    bn: "Get Started চাপো আর promoter account বানাও — একটাই account type। Profile শেষ করো, platform link আর work sample দাও, তারপর Iftopia campaign-এ apply করো।",
    hi: "Get Started दबाएँ और promoter account बनाएँ — एक ही account type। Profile पूरी करें, platform link और work sample दें, फिर Iftopia campaign में apply करें।",
    ne: "Get Started थिच्नुहोस् र promoter account बनाउनुहोस् — एउटै account type। Profile पूरा गर्नुहोस्, platform link र work sample दिनुहोस्, त्यसपछि Iftopia campaign मा apply गर्नुहोस्।" } },
  { href: "/pricing", keys: ["advance", "deposit", "অগ্রিম", "अग्रिम"], a: {
    en: "Companies settle terms with Iftopia personally before a campaign opens. As a promoter you only see the campaign dollar rate and your own payout status — no checkout, no advance from you.",
    bn: "Campaign খোলার আগে company Iftopia-এর সাথে ব্যক্তিগতভাবে terms ঠিক করে। Promoter হিসেবে তুমি শুধু campaign-এর dollar rate আর নিজের payout status দেখবা — কোনো checkout নেই, তোমার কোনো advance নেই।",
    hi: "अग्रिम % मालिक का निर्णय है, अभी open — checkout में selectable preview और due-now + due-later विभाजन confirm से पहले दिखेगा। Preview में कोई charge नहीं।",
    ne: "अग्रिम % मालिकको निर्णय हो, अझै open — checkout मा selectable preview र due-now + due-later विभाजन confirm अघि देखिन्छ। Preview मा कुनै charge छैन।" } },
  { href: "/pricing", keys: ["fee", "charge", "commission", "ফি", "शुल्क"], a: {
    en: "Every fee figure names its base beside it; illustrative examples are labelled and the terms snapshot at checkout wins. Final fee policy is owner/counsel-open.",
    bn: "প্রতিটি ফি এর পাশে তার base লেখা থাকে; illustrative উদাহরণ labelled, checkout এর terms snapshot ই চূড়ান্ত। ফি নীতি owner/counsel-open।",
    hi: "हर शुल्क के पास उसका base लिखा होता है; illustrative उदाहरण labelled हैं, checkout का terms snapshot अंतिम है। शुल्क नीति owner/counsel-open है।",
    ne: "हरेक शुल्कसँग त्यसको base लेखिएको हुन्छ; illustrative उदाहरण labelled छन्, checkout को terms snapshot अन्तिम हो। शुल्क नीति owner/counsel-open छ।" } },
  { href: "/view-verification", keys: ["counted", "keep-live", "keep live", "revision", "গণনা", "गिने", "गनिएको"], a: {
    en: "Counted views = highest dated verified count on the live post minus invalid removals, within the campaign cap/threshold. Keep the post live for the agreed window; revision rounds are in the package/order terms.",
    bn: "গণনা করা ভিউ = লাইভ পোস্টের সর্বোচ্চ dated verified count থেকে invalid বাদ, ক্যাম্পেইন cap/threshold এর মধ্যে। ঠিক করা সময় পোস্ট live রাখো; revision rounds package/order terms এ থাকে।",
    hi: "गिने व्यूज़ = लाइव पोस्ट की सबसे ऊँची dated verified count से invalid घटाकर, कैंपेन cap/threshold के भीतर। तय समय तक पोस्ट live रखें; revision rounds package/order terms में होते हैं।",
    ne: "गनिएको भ्यु = लाइभ पोस्टको सबैभन्दा उच्च dated verified count बाट invalid घटाएर, क्याम्पेन cap/threshold भित्र। तय समयसम्म पोस्ट live राख्नुहोस्; revision rounds package/order terms मा हुन्छ।" } },
  { href: "/privacy", keys: ["privacy", "data", "delete", "ডেটা", "डेटा"], a: {
    en: "I only remember this chat on your device — clear it below anytime. Account data export/deletion lives in Settings; held money and dispute evidence are never deleted.",
    bn: "আমি শুধু তোমার ডিভাইসে এই চ্যাট মনে রাখি — নিচে যেকোনো সময় মুছে ফেলো। Account data export/deletion Settings এ; held money আর dispute evidence কখনো delete হয় না।",
    hi: "मुझे केवल आपके डिवाइस पर यह चैट याद है — नीचे कभी भी मिटाएँ। Account data export/deletion Settings में है; held money और dispute evidence कभी delete नहीं होते।",
    ne: "मलाई तपाईंको डिभाइसमा यो च्याट मात्र याद छ — तल जुनसुकै बेला मेटाउनुहोस्। Account data export/deletion Settings मा छ; held money र dispute evidence कहिल्यै delete हुँदैन।" } },
  { href: "/dashboard", keys: ["next step", "work", "পরের step", "अगला step", "अर्को step", "compare", "finish my profile", "profile কীভাবে", "profile कैसे", "profile कसरी"], a: {
    en: "Open Work: needs action first, then active, then done. To compare creators, check category, district, platform, average views and the per-million rate together — average views are not a guarantee. Finish your profile from You/Profile, one section at a time.",
    bn: "Work খোলো: আগে needs action, তারপর active, তারপর done। Creator compare করতে category, district, platform, average views আর per-million rate একসাথে দেখো — average views guarantee নয়। Profile একটা একটা section করে শেষ করো।",
    hi: "Work खोलें: पहले needs action, फिर active, फिर done। Creators compare करने के लिए category, district, platform, average views और per-million rate साथ देखें — average views guarantee नहीं है। Profile एक-एक section करके पूरी करें।",
    ne: "Work खोल्नुहोस्: पहिले needs action, त्यसपछि active, त्यसपछि done। Creators compare गर्न category, district, platform, average views र per-million rate सँगै हेर्नुहोस् — average views guarantee होइन। Profile एक-एक section गरेर पूरा गर्नुहोस्।" } },
];
FAQ.push({ href: "/get-started", keys: ["how does", "কীভাবে কাজ", "कैसे काम", "कसरी काम", "create a campaign", "বানাতে সাহায্য", "बनाने में मदद", "बनाउन मद्दत"], a: {
  en: "Simple: 1) Iftopia posts a campaign, 2) you apply and get selected, 3) you carry the logo in your video and submit the live link as proof; counted views are checked and paid per million in US dollars ($).",
  bn: "সহজ: 1) Iftopia campaign দেয়, 2) তুমি apply করে selected হও, 3) ভিডিওতে logo রেখে live link proof দাও; counted views check করে প্রতি million-এ US dollar ($)-এ payment।",
  hi: "सरल: 1) Iftopia campaign देता है, 2) आप apply करके selected होते हैं, 3) video में logo रखकर live link proof दें; counted views check करके प्रति million US dollar ($) में payment।",
  ne: "सरल: 1) Iftopia ले campaign दिन्छ, 2) तपाईं apply गरेर selected हुनुहुन्छ, 3) video मा logo राखेर live link proof दिनुहोस्; counted views check गरेर प्रति million US dollar ($)-मा payment।" } });

FAQ.push({ href: "/get-started", keys: ["same account", "same login", "একই account", "same account চলবে", "app use", "web and app"], a: {
  en: "Yes — one account for both. Web now, Android app next, same login, same Work, same Iftopia.",
  bn: "হ্যাঁ — দুই জায়গাতেই একটাই account। এখন web, এরপর Android app, same login, same Work, same Iftopia।",
  hi: "हाँ — दोनों के लिए एक ही account। अभी web, फिर Android app, same login, same Work, same Iftopia।",
  ne: "हो — दुवैका लागि एउटै account। अहिले web, त्यसपछि Android app, same login, same Work, same Iftopia।" } });
FAQ.push({ href: "/trust", keys: ["demo and what is real", "কোনটা demo", "क्या demo", "के demo", "identity checked"], a: {
  en: "Identity checked means identity only, not content, audience or performance. Average views are an estimate, never a guarantee.",
  bn: "Identity checked মানে শুধু identity, content/audience/performance নয়। Average views আনুমানিক, guarantee নয়।",
  hi: "Identity checked का मतलब सिर्फ identity है, content/audience/performance नहीं। Average views अनुमानित हैं, guarantee नहीं।",
  ne: "Identity checked भनेको identity मात्र हो, content/audience/performance होइन। Average views अनुमानित हो, guarantee होइन।" } });
const FALLBACK: Record<Lang, string> = {
  en: "I do not have that answer yet — try asking in different words.",
  bn: "এই উত্তরটা আমার কাছে এখনো নেই — অন্য কথায় জিজ্ঞেস করে দেখো।",
  hi: "यह जवाब मेरे पास अभी नहीं है — दूसरे शब्दों में पूछकर देखें।",
  ne: "यो जवाफ मसँग अहिले छैन — अर्को शब्दमा सोधेर हेर्नुहोस्।",
};
export function IftopiaChat({ full = false, onClose }: { full?: boolean; onClose?: () => void }) {
  const { t, lang } = useLang();
  const [q, setQ] = useState("");
  const [msgs, setMsgs] = useState<{ from: "me" | "mascot"; text: string; href?: string }[]>([]);
  const [typing, setTyping] = useState(false);
  const pathname = usePathname();
  const [reduce180, setReduce180] = useState(false);
  useEffect(() => { setReduce180(window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  function ask(text: string) {
    const s = text.trim(); if (!s) return;
    const hit = FAQ.find((f) => f.keys.some((k) => s.toLowerCase().includes(k)));
    setMsgs((m) => [...m, { from: "me", text: s }]); setTyping(true);
    setTimeout(() => { setMsgs((m) => [...m, { from: "mascot", text: hit ? hit.a[lang] : FALLBACK[lang], href: hit?.href }]); setTyping(false); }, 1100); // i194 Mino pattern: typing visible before answer
    setQ("");
  }
  const [listening194, setListening194] = useState(false);
  function voice194() { // i194 Mino pattern: real voice input where browser supports it
    const SR = (window as unknown as { SpeechRecognition?: new () => { lang: string; interimResults: boolean; onresult: ((e: { results: { length: number; [i: number]: { [j: number]: { transcript: string } } } }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null; start: () => void } }).SpeechRecognition
      || (window as unknown as { webkitSpeechRecognition?: new () => { lang: string; interimResults: boolean; onresult: ((e: { results: { length: number; [i: number]: { [j: number]: { transcript: string } } } }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null; start: () => void } }).webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.lang = lang === "bn" ? "bn-BD" : lang === "hi" ? "hi-IN" : lang === "ne" ? "ne-NP" : "en-US";
    rec.interimResults = true; // i199 Mino pattern: words appear while speaking
    rec.onresult = (e) => { const text = e.results[e.results.length-1][0].transcript; setQ(text); };
    rec.onend = () => setListening194(false);
    rec.onerror = () => setListening194(false);
    setListening194(true); rec.start();
  }
  const chips = pathname?.startsWith("/dashboard") ? [t("chipHow56"), t("chip61"), t("chipTrust57")]
    : pathname?.startsWith("/campaigns") ? [t("chipApply55"), t("chipRate55")]
    : pathname?.startsWith("/creators") ? [t("chipRate55"), t("chipCompare54")]
    : pathname?.startsWith("/pricing") || pathname?.startsWith("/calculator") || pathname?.startsWith("/checkout") ? [t("chipAdvance"), t("chipFee")]
    : [t("chipHow56"), t("chipTrust57"), t("chip61")];
  return (
    <section className={`mascot-chat mascot51 mascot54 ifto58 ifto59${full ? " ifto58-full" : ""}`} aria-label={t("mascotChat")}>
      {!full && <header className="ifto64-head"><span className="ifto64-logo ifto180-logo"><img src={MASCOT_FINAL178} alt="" width={34} height={34} /></span>
        <b>{t("mascotChat")}</b><span className="hdr-ifto-end"><span className="ai-pill-menu ifto64-ai">AI</span></span>
        {onClose && <button type="button" aria-label="Close" onClick={onClose}>✕</button>}</header>}
      {msgs.length === 0 && <div className="ifto59-empty">
        <span className="ifto59-stage ifto180-stage">{reduce180 ? <img src={IFTO179_POSTER} alt="" width={190} height={190} /> : <video src={IFTO179_VIDEO} poster={IFTO179_POSTER} autoPlay muted loop playsInline preload="auto" aria-hidden width={190} height={190} />}</span>
        <p>{t("hello58")}</p><small>{t("sub59")}</small>
      </div>}
      <div className="mascot-msgs">
        {msgs.map((m, i) => <div key={i} className={`mascot-msg ${m.from}`}>{m.text}{m.href && <> <Link href={m.href}>{t("mascotRelated")} →</Link></>}</div>)}
        {typing && <div className="mascot-msg ifto194-typing" role="status" aria-label="Iftopia typing"><img src={MASCOT_FINAL178} alt="" width={26} height={26} /><span>{lang === "bn" ? "Iftopia উত্তর টাইপ করতেছে" : lang === "hi" ? "Iftopia उत्तर टाइप कर रहा है" : lang === "ne" ? "Iftopia उत्तर टाइप गर्दैछ" : "Iftopia is typing"}</span><span className="ifto194-dots" aria-hidden><i /><i /><i /></span></div>}
      </div>
      {msgs.length === 0 && <div className="mascot-chips ifto59-suggest">
        {chips.slice(0, 4).map((c) => <button key={c} type="button" onClick={() => ask(c)}>{c}</button>)}
      </div>}
      <form className="ifto58-composer ifto199-composer" onSubmit={(e) => { e.preventDefault(); ask(q); }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("ask58")} aria-label={t("ask58")} />
        <button type="button" className={`ifto194-mic${listening194 ? " on" : ""}`} aria-label={lang === "bn" ? "ভয়েসে বলো" : "Voice input"} aria-pressed={listening194} onClick={voice194}><LineIcon name="mic" size={19} /></button>
        <button type="submit" className={q.trim() ? "ifto194-send-on" : "ifto194-send-off"} aria-label={t("mascotSend")} disabled={!q.trim()}>↑</button>
      </form>
    </section>
  );
}
export function MascotCoach() {
  const { t } = useLang();
  const pathname = usePathname();
  // i205 Toufiq: phone-এ floating mascot-এর পিছনে black box. Root cause:
  // alpha WebM (VP9) Safari/iOS-এ transparent হয় না, video element black
  // box হয়ে যায়. Fix: default transparent cutout image (কোনো box নেই,
  // সব phone-এ), live alpha video শুধু যেখানে সত্যিই transparent চলে
  // (Chrome/Android/desktop), Safari/iOS-এ কখনো না.
  const [live205, setLive205] = useState(false);
  useEffect(() => {
    const ua = navigator.userAgent;
    const ios205 = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const safari205 = /Safari/.test(ua) && !/Chrome|Chromium|CriOS|Edg|OPR/.test(ua);
    const reduce205 = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setLive205(!ios205 && !safari205 && !reduce205);
  }, []);
  const dense = pathname && /^\/(login|signup|report|terms|privacy|refund-policy|creator-rules|dashboard\/admin|dashboard\/messages|dashboard\/iftopia)/.test(pathname);
  if (dense) return null;
  // i187 Toufiq: floating mascot stays, click opens proper Iftopia tab
  // (like Wallet/Earnings/Orders), never a popup.
  return (
    <div className="mascot-coach">
      <Link href="/dashboard/iftopia" className="ifto-float68 ifto180-float ifto187-float ifto194-float ifto205-float" aria-label={`${t("float68")}, AI`} title={t("float68")}>{live205
        ? <video src={IFTO196_FLOAT} autoPlay muted loop playsInline preload="auto" aria-hidden width={42} height={42} />
        : <img src={MASCOT_FINAL178} alt="" aria-hidden width={42} height={42} />}<span className="ifto180-ai" aria-hidden>AI</span></Link>
    </div>
  );
}

/** Coach hint (Mino system): personality at help moments only, never dense grids. */
export function MascotHint({ textKey }: { textKey: string }) {
  const { t } = useLang();
  return <div className="mascot-hint"><img src={MASCOT_FINAL178} alt="" width={72} height={76} loading="lazy" /><p>{t(textKey)}</p></div>;
}
