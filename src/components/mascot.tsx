"use client";
// Mascot AI chat (Toufiq-confirmed, replaces Messages/support entry):
// chameleon avatar, instant FAQ answers bn/en/hi/ne by keyword match,
// escalate to admin via support ticket / guest report. No fake AI claim:
// answers are the platform FAQ, unknown questions escalate.
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useLang, type Lang } from "@/lib/i18n";
import { MASCOT_POSE_WAVING, MASCOT_POSE_THINKING } from "@/lib/mascot";
type QA = { keys: string[]; a: Record<Lang, string> };
const FAQ: QA[] = [
  { keys: ["pay", "price", "rate", "million", "টাকা", "পেমেন্ট", "रेट", "भुक्तानी", "दर"], a: {
    en: "Brands pay per million counted views at a rate agreed per campaign before work starts. The calculator shows the maths with your own rate — no platform rate is locked yet.",
    bn: "ব্র্যান্ডরা কাজ শুরুর আগে ঠিক করা রেটে প্রতি মিলিয়ন গণনা করা ভিউতে পেমেন্ট করে। ক্যালকুলেটরে নিজের রেট দিয়ে হিসাব দেখো — প্ল্যাটফর্ম রেট এখনো lock হয়নি।",
    hi: "ब्रांड काम शुरू होने से पहले तय दर पर प्रति मिलियन गिने व्यूज़ का भुगतान करते हैं। कैलकुलेटर में अपनी दर से हिसाब देखें — प्लेटफ़ॉर्म दर अभी तय नहीं है।",
    ne: "ब्रान्डले काम सुरु हुनुअघि तय दरमा प्रति मिलियन गनिएको भ्युको भुक्तानी गर्छ। क्यालकुलेटरमा आफ्नो दरले हिसाब हेर्नुहोस् — प्लेटफर्म दर अझै तय छैन।" } },
  { keys: ["verif", "badge", "ভেরিফাই", "सत्यापन", "प्रमाणीकरण"], a: {
    en: "Complete your profile, add real platform + portfolio links, then submit for review. Verification, completion % and public visibility are three separate states.",
    bn: "প্রোফাইল সম্পূর্ণ করো, আসল প্ল্যাটফর্ম + পোর্টফোলিও লিংক দাও, তারপর রিভিউতে জমা দাও। ভেরিফিকেশন, সম্পূর্ণতা আর দৃশ্যমানতা তিনটি আলাদা অবস্থা।",
    hi: "प्रोफ़ाइल पूरी करें, असली प्लेटफ़ॉर्म + पोर्टफ़ोलियो लिंक दें, फिर समीक्षा के लिए भेजें। सत्यापन, पूर्णता और दृश्यता तीन अलग स्थितियाँ हैं।",
    ne: "प्रोफाइल पूरा गर्नुहोस्, वास्तविक प्लेटफर्म + पोर्टफोलियो लिङ्क दिनुहोस्, त्यसपछि समीक्षाका लागि पठाउनुहोस्। प्रमाणीकरण, पूर्णता र दृश्यता तीन फरक अवस्था हुन्।" } },
  { keys: ["payout", "withdraw", "bkash", "nagad", "পেআউট", "তুল", "निकासी", "झिक"], a: {
    en: "Approved earnings move to your wallet; withdraw to bKash, Nagad, Rocket, Upay or bank from Earnings. All rails are displayed; availability is confirmed at order time.",
    bn: "অনুমোদিত আয় ওয়ালেটে যায়; Earnings থেকে bKash, Nagad, Rocket, Upay বা ব্যাংকে তোলো। সব rail দেখানো আছে; প্রাপ্যতা অর্ডারের সময় নিশ্চিত হয়।",
    hi: "स्वीकृत कमाई वॉलेट में जाती है; Earnings से bKash, Nagad, Rocket, Upay या बैंक में निकालें। सभी रेल दिखाए गए हैं; उपलब्धता ऑर्डर पर तय होती है।",
    ne: "स्वीकृत कमाइ वालेटमा जान्छ; Earnings बाट bKash, Nagad, Rocket, Upay वा बैङ्कमा झिक्नुहोस्। सबै रेल देखाइएका छन्; उपलब्धता अर्डरमा तय हुन्छ।" } },
  { keys: ["dispute", "refund", "বিরোধ", "রিফান্ড", "विवाद", "रिफ़ंड"], a: {
    en: "Open the order room first — live link + clear message solves most issues. Still stuck? Raise a dispute with evidence; held money freezes until a decision. Escalate below if urgent.",
    bn: "আগে অর্ডার রুম খোলো — লাইভ লিংক + স্পষ্ট মেসেজে বেশিরভাগ মিটে যায়। না মিটলে প্রমাণসহ বিরোধ খোলো; সিদ্ধান্ত না হওয়া পর্যন্ত টাকা freeze থাকে।",
    hi: "पहले ऑर्डर रूम खोलें — लाइव लिंक + स्पष्ट संदेश से ज़्यादातर मामले सुलझते हैं। न सुलझे तो प्रमाण सहित विवाद खोलें; निर्णय तक राशि रुकी रहती है।",
    ne: "पहिले अर्डर रुम खोल्नुहोस् — लाइभ लिङ्क + स्पष्ट सन्देशले धेरैजसो मिल्छ। नमिले प्रमाणसहित विवाद खोल्नुहोस्; निर्णय नहुँदासम्म रकम रोकिन्छ।" } },
  { keys: ["campaign", "apply", "ক্যাম্পেইন", "आवेदन", "क्याम्पेन"], a: {
    en: "Brands create a campaign in the wizard and deposit the advance to go live. Creators check eligibility, then apply with platform link, expected views and quote.",
    bn: "ব্র্যান্ডরা উইজার্ডে ক্যাম্পেইন বানিয়ে অগ্রিম জমা দিলে লাইভ হয়। ক্রিয়েটররা যোগ্যতা দেখে প্ল্যাটফর্ম লিংক, প্রত্যাশিত ভিউ ও দাম দিয়ে আবেদন করে।",
    hi: "ब्रांड विज़ार्ड में कैंपेन बनाकर अग्रिम जमा करें तो लाइव होता है। क्रिएटर पात्रता देखकर प्लेटफ़ॉर्म लिंक, अपेक्षित व्यूज़ और दाम के साथ आवेदन करें।",
    ne: "ब्रान्डले विजार्डमा क्याम्पेन बनाएर अग्रिम जम्मा गरे लाइभ हुन्छ। क्रिएटरले योग्यता हेरेर प्लेटफर्म लिङ्क, अपेक्षित भ्यु र मूल्यसहित आवेदन गर्छ।" } },
  { keys: ["order", "logo", "proof", "views", "অর্ডার", "লোগো", "ভিউ", "ऑर्डर", "लोगो", "अर्डर"], a: {
    en: "Order room: brand shares the logo, creator posts with it and submits the live link + proof. Counted views are agreed per campaign; money releases after approval.",
    bn: "অর্ডার রুম: ব্র্যান্ড লোগো দেয়, ক্রিয়েটর লোগোসহ পোস্ট করে লাইভ লিংক + প্রমাণ জমা দেয়। গণনা করা ভিউ ক্যাম্পেইন অনুযায়ী ঠিক হয়; অনুমোদনের পর টাকা ছাড়ে।",
    hi: "ऑर्डर रूम: ब्रांड लोगो देता है, क्रिएटर लोगो सहित पोस्ट करके लाइव लिंक + प्रमाण देता है। गिने व्यूज़ कैंपेन अनुसार तय होते हैं; स्वीकृति के बाद राशि जारी होती है।",
    ne: "अर्डर रुम: ब्रान्डले लोगो दिन्छ, क्रिएटरले लोगोसहित पोस्ट गरेर लाइभ लिङ्क + प्रमाण दिन्छ। गनिएको भ्यु क्याम्पेन अनुसार तय हुन्छ; स्वीकृतिपछि रकम जारी हुन्छ।" } },
  { keys: ["signup", "join", "creator", "brand", "সাইন", "যোগ", "साइन", "जोडिन"], a: {
    en: "Tap Get Started, choose Creator or Brand, and finish your profile. Creators add platform links; brands create their first campaign in the wizard.",
    bn: "Get Started চাপো, Creator বা Brand বেছে প্রোফাইল শেষ করো। ক্রিয়েটররা প্ল্যাটফর্ম লিংক দাও; ব্র্যান্ডরা উইজার্ডে প্রথম ক্যাম্পেইন বানাও।",
    hi: "Get Started दबाएँ, Creator या Brand चुनकर प्रोफ़ाइल पूरी करें। क्रिएटर प्लेटफ़ॉर्म लिंक दें; ब्रांड विज़ार्ड में पहला कैंपेन बनाएँ।",
    ne: "Get Started थिच्नुहोस्, Creator वा Brand छानेर प्रोफाइल पूरा गर्नुहोस्। क्रिएटरले प्लेटफर्म लिङ्क दिनुहोस्; ब्रान्डले विजार्डमा पहिलो क्याम्पेन बनाउनुहोस्।" } },
];
const FALLBACK: Record<Lang, string> = {
  en: "I do not have that answer yet — escalate to admin below and a human will reply.",
  bn: "এই উত্তরটা আমার কাছে এখনো নেই — নিচে admin এর কাছে পাঠাও, মানুষ উত্তর দেবে।",
  hi: "यह जवाब मेरे पास अभी नहीं है — नीचे admin को भेजें, इंसान जवाब देगा।",
  ne: "यो जवाफ मसँग अहिले छैन — तल admin लाई पठाउनुहोस्, मानिसले जवाफ दिन्छ।",
};
export function MascotCoach() {
  const { t, lang } = useLang();
  const [open, setOpen] = useState(false); const [q, setQ] = useState("");
  const [msgs, setMsgs] = useState<{ from: "me" | "mascot"; text: string }[]>([]);
  const [bounce, setBounce] = useState(0); const [typing, setTyping] = useState(false);
  const pathname = usePathname();
  const dense = pathname && /^\/(login|signup|report|terms|privacy|refund-policy|creator-rules|dashboard\/admin)/.test(pathname);
  useEffect(() => { try { const k = "bhuiyan:guest:v1"; const cur = JSON.parse(localStorage.getItem(k) || "{}"); localStorage.setItem(k, JSON.stringify({ ...cur, lang, tipDate: new Date().toISOString().slice(0, 10), memory: "device-only" })); } catch {} }, [lang]);
  const checkout = pathname?.startsWith("/checkout");
  if (dense) return null; // Tier0/absence: no mascot on auth; checkout = Ask pill only, never celebratory
  function ask(text: string) {
    const s = text.trim(); if (!s) return;
    const hit = FAQ.find((f) => f.keys.some((k) => s.toLowerCase().includes(k)));
    setMsgs((m) => [...m, { from: "me", text: s }]); setTyping(true);
    setTimeout(() => { setMsgs((m) => [...m, { from: "mascot", text: hit ? hit.a[lang] : FALLBACK[lang] }]); setTyping(false); }, 550);
    setQ(""); setBounce(bounce + 1);
  }
  return (
    <div className="mascot-coach">
      {open && (
        <section className="mascot-chat" aria-label={t("mascotChat")}>
          <header><img src={MASCOT_POSE_WAVING} alt="" width={44} height={34} />
            <div><b>{t("mascotChat")}</b><div className="mascot-chat-sub">{t("mascotChatSub")}</div></div>
            <button type="button" aria-label="Close" onClick={() => setOpen(false)}>✕</button></header>
          <div className="mascot-msgs">
            <div className="mascot-msg mascot">{new Date().getHours() < 12 ? "☀️ " : new Date().getHours() < 18 ? "🌤️ " : "🌙 "}{t("mascotHello")}</div><div className="mascot-msg mascot">{t("mascotDailyTip")}</div><p className="mascot-trust">{t("mascotMemory")}</p>
            {msgs.map((m, i) => <div key={i} className={`mascot-msg ${m.from}`}>{m.text}</div>)}{typing && <div className="mascot-msg" role="status" aria-label="Mascot AI typing">•••</div>}
          </div>
          <div className="mascot-chips">
            {[t("chipPay"), t("chipVerify"), t("chipPayout"), t("chipDispute"), t("chipOrder"), t("chipJoin")].map((c) => (
              <button key={c} type="button" onClick={() => ask(c)}>{c}</button>))}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); ask(q); }}>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("mascotAsk")} aria-label={t("mascotAsk")} />
            <button type="submit" className="btn btn-purple">{t("mascotSend")}</button>
          </form>
          <p className="mascot-trust">{t("mascotTrust")}</p>
          <p className="mascot-escalate"><Link href="/dashboard/support">{t("mascotEscalate")} →</Link>{" · "}
            <Link href="/report">{t("report") ?? "Report"}</Link>{" · "}<Link href="/privacy">{t("navPrivacy")}</Link>{" · "}<Link href="/terms">{t("navTerms")}</Link></p>
        </section>
      )}
      {checkout && !open ? <button type="button" className="mascot-ask-pill" onClick={() => setOpen(true)}>🦎 {t("mascotChat")}</button> :
      <button type="button" className="mascot-coach-btn" aria-label={t("mascotChat")} aria-expanded={open}
        onClick={() => { setOpen(!open); setBounce(bounce + 1); }}>
        <img key={bounce} className={bounce ? "mascot-bounce" : "mascot-bob"} src={open ? MASCOT_POSE_THINKING : MASCOT_POSE_WAVING} alt="" width={84} height={64} />
      </button>}
    </div>
  );
}

/** Coach hint (Mino system): personality at help moments only, never dense grids. */
export function MascotHint({ textKey }: { textKey: string }) {
  const { t } = useLang();
  return <div className="mascot-hint"><img src={MASCOT_POSE_WAVING} alt="" width={72} height={47} loading="lazy" /><p>{t(textKey)}</p></div>;
}
