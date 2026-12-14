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
type QA = { keys: string[]; href?: string; a: Record<Lang, string> };
const FAQ: QA[] = [
  { href: "/calculator", keys: ["pay", "price", "rate", "million", "টাকা", "পেমেন্ট", "रेट", "भुक्तानी", "दर"], a: {
    en: "Brands pay per million counted views at a rate agreed per campaign before work starts. The calculator shows the maths with your own rate — no platform rate is locked yet.",
    bn: "ব্র্যান্ডরা কাজ শুরুর আগে ঠিক করা রেটে প্রতি মিলিয়ন গণনা করা ভিউতে পেমেন্ট করে। ক্যালকুলেটরে নিজের রেট দিয়ে হিসাব দেখো — প্ল্যাটফর্ম রেট এখনো lock হয়নি।",
    hi: "ब्रांड काम शुरू होने से पहले तय दर पर प्रति मिलियन गिने व्यूज़ का भुगतान करते हैं। कैलकुलेटर में अपनी दर से हिसाब देखें — प्लेटफ़ॉर्म दर अभी तय नहीं है।",
    ne: "ब्रान्डले काम सुरु हुनुअघि तय दरमा प्रति मिलियन गनिएको भ्युको भुक्तानी गर्छ। क्यालकुलेटरमा आफ्नो दरले हिसाब हेर्नुहोस् — प्लेटफर्म दर अझै तय छैन।" } },
  { href: "/get-started", keys: ["verif", "badge", "ভেরিফাই", "सत्यापन", "प्रमाणीकरण"], a: {
    en: "Complete your profile, add real platform + portfolio links, then submit for review. Verification, completion % and public visibility are three separate states.",
    bn: "প্রোফাইল সম্পূর্ণ করো, আসল প্ল্যাটফর্ম + পোর্টফোলিও লিংক দাও, তারপর রিভিউতে জমা দাও। ভেরিফিকেশন, সম্পূর্ণতা আর দৃশ্যমানতা তিনটি আলাদা অবস্থা।",
    hi: "प्रोफ़ाइल पूरी करें, असली प्लेटफ़ॉर्म + पोर्टफ़ोलियो लिंक दें, फिर समीक्षा के लिए भेजें। सत्यापन, पूर्णता और दृश्यता तीन अलग स्थितियाँ हैं।",
    ne: "प्रोफाइल पूरा गर्नुहोस्, वास्तविक प्लेटफर्म + पोर्टफोलियो लिङ्क दिनुहोस्, त्यसपछि समीक्षाका लागि पठाउनुहोस्। प्रमाणीकरण, पूर्णता र दृश्यता तीन फरक अवस्था हुन्।" } },
  { href: "/dashboard/earnings", keys: ["payout", "withdraw", "bkash", "nagad", "পেআউট", "তুল", "निकासी", "झिक"], a: {
    en: "Approved earnings move to your wallet; withdraw to bKash, Nagad, Rocket, Upay or bank from Earnings. All rails are displayed; availability is confirmed at order time.",
    bn: "অনুমোদিত আয় ওয়ালেটে যায়; Earnings থেকে bKash, Nagad, Rocket, Upay বা ব্যাংকে তোলো। সব rail দেখানো আছে; প্রাপ্যতা অর্ডারের সময় নিশ্চিত হয়।",
    hi: "स्वीकृत कमाई वॉलेट में जाती है; Earnings से bKash, Nagad, Rocket, Upay या बैंक में निकालें। सभी रेल दिखाए गए हैं; उपलब्धता ऑर्डर पर तय होती है।",
    ne: "स्वीकृत कमाइ वालेटमा जान्छ; Earnings बाट bKash, Nagad, Rocket, Upay वा बैङ्कमा झिक्नुहोस्। सबै रेल देखाइएका छन्; उपलब्धता अर्डरमा तय हुन्छ।" } },
  { href: "/refund-policy", keys: ["dispute", "refund", "বিরোধ", "রিফান্ড", "विवाद", "रिफ़ंड"], a: {
    en: "Open the order room first — live link + clear message solves most issues. Still stuck? Raise a dispute with evidence; held money freezes until a decision. Escalate below if urgent.",
    bn: "আগে অর্ডার রুম খোলো — লাইভ লিংক + স্পষ্ট মেসেজে বেশিরভাগ মিটে যায়। না মিটলে প্রমাণসহ বিরোধ খোলো; সিদ্ধান্ত না হওয়া পর্যন্ত টাকা freeze থাকে।",
    hi: "पहले ऑर्डर रूम खोलें — लाइव लिंक + स्पष्ट संदेश से ज़्यादातर मामले सुलझते हैं। न सुलझे तो प्रमाण सहित विवाद खोलें; निर्णय तक राशि रुकी रहती है।",
    ne: "पहिले अर्डर रुम खोल्नुहोस् — लाइभ लिङ्क + स्पष्ट सन्देशले धेरैजसो मिल्छ। नमिले प्रमाणसहित विवाद खोल्नुहोस्; निर्णय नहुँदासम्म रकम रोकिन्छ।" } },
  { href: "/campaigns", keys: ["campaign", "apply", "ক্যাম্পেইন", "आवेदन", "क्याम्पेन"], a: {
    en: "Brands create a campaign in the wizard and deposit the advance to go live. Creators check eligibility, then apply with platform link, expected views and quote.",
    bn: "ব্র্যান্ডরা উইজার্ডে ক্যাম্পেইন বানিয়ে অগ্রিম জমা দিলে লাইভ হয়। ক্রিয়েটররা যোগ্যতা দেখে প্ল্যাটফর্ম লিংক, প্রত্যাশিত ভিউ ও দাম দিয়ে আবেদন করে।",
    hi: "ब्रांड विज़ार्ड में कैंपेन बनाकर अग्रिम जमा करें तो लाइव होता है। क्रिएटर पात्रता देखकर प्लेटफ़ॉर्म लिंक, अपेक्षित व्यूज़ और दाम के साथ आवेदन करें।",
    ne: "ब्रान्डले विजार्डमा क्याम्पेन बनाएर अग्रिम जम्मा गरे लाइभ हुन्छ। क्रिएटरले योग्यता हेरेर प्लेटफर्म लिङ्क, अपेक्षित भ्यु र मूल्यसहित आवेदन गर्छ।" } },
  { href: "/view-verification", keys: ["order", "logo", "proof", "views", "অর্ডার", "লোগো", "ভিউ", "ऑर्डर", "लोगो", "अर्डर"], a: {
    en: "Order room: brand shares the logo, creator posts with it and submits the live link + proof. Counted views are agreed per campaign; money releases after approval.",
    bn: "অর্ডার রুম: ব্র্যান্ড লোগো দেয়, ক্রিয়েটর লোগোসহ পোস্ট করে লাইভ লিংক + প্রমাণ জমা দেয়। গণনা করা ভিউ ক্যাম্পেইন অনুযায়ী ঠিক হয়; অনুমোদনের পর টাকা ছাড়ে।",
    hi: "ऑर्डर रूम: ब्रांड लोगो देता है, क्रिएटर लोगो सहित पोस्ट करके लाइव लिंक + प्रमाण देता है। गिने व्यूज़ कैंपेन अनुसार तय होते हैं; स्वीकृति के बाद राशि जारी होती है।",
    ne: "अर्डर रुम: ब्रान्डले लोगो दिन्छ, क्रिएटरले लोगोसहित पोस्ट गरेर लाइभ लिङ्क + प्रमाण दिन्छ। गनिएको भ्यु क्याम्पेन अनुसार तय हुन्छ; स्वीकृतिपछि रकम जारी हुन्छ।" } },
  { href: "/get-started", keys: ["signup", "join", "creator", "brand", "সাইন", "যোগ", "साइन", "जोडिन"], a: {
    en: "Tap Get Started, choose Creator or Brand, and finish your profile. Creators add platform links; brands create their first campaign in the wizard.",
    bn: "Get Started চাপো, Creator বা Brand বেছে প্রোফাইল শেষ করো। ক্রিয়েটররা প্ল্যাটফর্ম লিংক দাও; ব্র্যান্ডরা উইজার্ডে প্রথম ক্যাম্পেইন বানাও।",
    hi: "Get Started दबाएँ, Creator या Brand चुनकर प्रोफ़ाइल पूरी करें। क्रिएटर प्लेटफ़ॉर्म लिंक दें; ब्रांड विज़ार्ड में पहला कैंपेन बनाएँ।",
    ne: "Get Started थिच्नुहोस्, Creator वा Brand छानेर प्रोफाइल पूरा गर्नुहोस्। क्रिएटरले प्लेटफर्म लिङ्क दिनुहोस्; ब्रान्डले विजार्डमा पहिलो क्याम्पेन बनाउनुहोस्।" } },
  { href: "/pricing", keys: ["advance", "deposit", "অগ্রিম", "अग्रिम"], a: {
    en: "Advance % is an owner decision, still open — checkout shows selectable preview options and the exact due-now + due-later split before you confirm. Nothing is charged in preview.",
    bn: "অগ্রিম % মালিকের সিদ্ধান্ত, এখনো open — checkout এ selectable preview আর due-now + due-later ভাগ confirm এর আগে দেখাবে। Preview তে কোনো charge নেই।",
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
  en: "Simple: 1) Find a creator or campaign, 2) agree the rate and terms before work, 3) creator posts your logo and submits the live link as proof; views are counted from that link. To create a campaign: Basics & budget, Brief, Review — your draft auto-saves and nothing is charged in preview.",
  bn: "সহজ: 1) Creator বা campaign খুঁজো, 2) কাজের আগে rate আর terms ঠিক করো, 3) creator logo বসিয়ে live link proof দেয়; views ওই link থেকেই গণনা হয়। Campaign বানাতে: Basics & budget, Brief, Review — draft auto-save হয়, preview-তে কোনো charge নেই।",
  hi: "सरल: 1) Creator या campaign खोजें, 2) काम से पहले rate और terms तय करें, 3) creator logo लगाकर live link proof देता है; views उसी link से गिने जाते हैं। Campaign बनाने के लिए: Basics & budget, Brief, Review — draft auto-save होता है, preview में कोई charge नहीं।",
  ne: "सरल: 1) Creator वा campaign खोज्नुहोस्, 2) कामअघि rate र terms तय गर्नुहोस्, 3) creator ले logo राखेर live link proof दिन्छ; views त्यही link बाट गनिन्छ। Campaign बनाउन: Basics & budget, Brief, Review — draft auto-save हुन्छ, preview मा कुनै charge छैन।" } });

FAQ.push({ href: "/trust", keys: ["demo and what is real", "কোনটা demo", "क्या demo", "के demo", "identity checked"], a: {
  en: "Demo/sample profiles and campaigns are labelled as demo — they are not real offers. Identity checked means identity only, not content, audience or performance. Average views are an estimate, never a guarantee.",
  bn: "Demo/sample profile আর campaign labelled থাকে — ওগুলো real offer নয়। Identity checked মানে শুধু identity, content/audience/performance নয়। Average views আনুমানিক, guarantee নয়।",
  hi: "Demo/sample profiles और campaigns labelled होते हैं — वे real offers नहीं हैं। Identity checked का मतलब सिर्फ identity है, content/audience/performance नहीं। Average views अनुमानित हैं, guarantee नहीं।",
  ne: "Demo/sample profiles र campaigns labelled हुन्छन् — ती real offers होइनन्। Identity checked भनेको identity मात्र हो, content/audience/performance होइन। Average views अनुमानित हो, guarantee होइन।" } });
const FALLBACK: Record<Lang, string> = {
  en: "I do not have that answer yet — escalate to admin below and a human will reply.",
  bn: "এই উত্তরটা আমার কাছে এখনো নেই — নিচে admin এর কাছে পাঠাও, মানুষ উত্তর দেবে।",
  hi: "यह जवाब मेरे पास अभी नहीं है — नीचे admin को भेजें, इंसान जवाब देगा।",
  ne: "यो जवाफ मसँग अहिले छैन — तल admin लाई पठाउनुहोस्, मानिसले जवाफ दिन्छ।",
};
export function MascotCoach() {
  const { t, lang } = useLang();
  const [open, setOpen] = useState(false); const [q, setQ] = useState("");
  const [msgs, setMsgs] = useState<{ from: "me" | "mascot"; text: string; href?: string }[]>([]);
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
    setTimeout(() => { setMsgs((m) => [...m, { from: "mascot", text: hit ? hit.a[lang] : FALLBACK[lang], href: hit?.href }]); try { const k = "bhuiyan:guest:v1"; const cur = JSON.parse(localStorage.getItem(k) || "{}"); localStorage.setItem(k, JSON.stringify({ ...cur, lastTopic: hit?.href || "unknown", memory: "device-only" })); } catch {} setTyping(false); }, 550);
    setQ(""); setBounce(bounce + 1);
  }
  return (
    <div className="mascot-coach">
      {open && (
        <section className="mascot-chat mascot51 mascot54" aria-label={t("mascotChat")}>
          <header><img src={MASCOT_POSE_WAVING} alt="" width={44} height={34} />
            <div><b>{t("mascotChat")}</b> <span className="ai-pill56">AI</span><div className="mascot-chat-sub">{t("mascotChatSub")}</div></div>
            <button type="button" aria-label="Close" onClick={() => setOpen(false)}>✕</button></header>
          <div className="mascot-msgs">
            <div className="mascot-msg mascot">{new Date().getHours() < 12 ? "☀️ " : new Date().getHours() < 18 ? "🌤️ " : "🌙 "}{t("mascotHello")}</div><div className="mascot-msg mascot">{t("mascotDailyTip")}</div><p className="mascot-trust">{t("mascotMemory")} <button type="button" onClick={() => { try { localStorage.removeItem("bhuiyan:guest:v1"); } catch {} setMsgs([]); }}>{t("mascotClearMemory")}</button></p>
            {msgs.map((m, i) => <div key={i} className={`mascot-msg ${m.from}`}>{m.text}{m.href && <> <Link href={m.href}>{t("mascotRelated")} →</Link></>}</div>)}{typing && <div className="mascot-msg" role="status" aria-label="Iftopia typing">•••</div>}
          </div>
          <div className="mascot-chips chips54 chips55 chips56 chips57 chips58">
            {(() => { const ctx = pathname?.startsWith("/dashboard/create-campaign") ? [t("chipCreate56"), t("chipAdvance")] : pathname?.startsWith("/dashboard") ? [t("chipWork54"), t("chipYou54")] : pathname?.startsWith("/calculator") ? [t("chipViews"), t("chipPay")] : pathname?.startsWith("/pricing") ? [t("chipAdvance"), t("chipFee")] : pathname?.startsWith("/creators") ? [t("chipRate55"), t("chipCompare54")] : pathname?.startsWith("/campaigns") ? [t("chipApply55"), t("chipRate55")] : pathname?.startsWith("/checkout") ? [t("chipAdvance"), t("chipFee")] : [t("chipHow56"), t("chipTrust57"), t("chipApp58")]; const all=[...new Set([...ctx, t("chipPay"), t("chipVerify"), t("chipPayout"), t("chipDispute"), t("chipOrder"), t("chipJoin"), t("chipPrivacy")])]; return <>{all.slice(0,4).map((c)=><button key={c} type="button" onClick={() => ask(c)}>{c}</button>)}<details className="mascot-more51"><summary>{t("moreQ51")}</summary><div>{all.slice(4).map((c)=><button key={c} type="button" onClick={() => ask(c)}>{c}</button>)}</div></details></>; })()}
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
      {checkout && !open ? <button type="button" className="mascot-ask-pill" onClick={() => setOpen(true)}>🦎 {t("mascotChat")} <span className="ai-pill56">AI</span></button> :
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
