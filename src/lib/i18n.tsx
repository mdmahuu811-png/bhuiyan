"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export type Lang = "bn" | "en" | "hi" | "ne";
export const LANGS: { code: Lang; label: string }[] = [
  { code: "bn", label: "বাংলা" },
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "ne", label: "नेपाली" },
];

// Key strings translated for bn/en; hi/ne stubbed with core strings (full pass in phase 2).
const dict: Record<Lang, Record<string, string>> = {
  en: {
    creators: "Creators", campaigns: "Campaigns", categories: "Categories", blog: "Blog", help: "Help",
    login: "Log in", getStarted: "Get Started", dashboard: "Dashboard",
    heroBadge: "Bangladesh's logo-promotion marketplace",
    heroTitleA: "Your logo in videos", heroTitleB: "millions already watch",
    heroSub: "Hire verified Facebook, TikTok and YouTube creators to carry your brand logo in their videos. Pay per million verified views — safe, tracked, simple.",
    searchPh: "Search creators, categories, districts…", search: "Search",
    hireBtn: "Hire Creators", earnBtn: "Earn as a Creator",
  },
  bn: {
    creators: "ক্রিয়েটর", campaigns: "ক্যাম্পেইন", categories: "ক্যাটাগরি", blog: "ব্লগ", help: "সাহায্য",
    login: "লগইন", getStarted: "শুরু করুন", dashboard: "ড্যাশবোর্ড",
    heroBadge: "বাংলাদেশের লোগো-প্রমোশন মার্কেটপ্লেস",
    heroTitleA: "আপনার লোগো সেই ভিডিওতে,", heroTitleB: "যা লাখো মানুষ দেখে",
    heroSub: "ভেরিফায়েড Facebook, TikTok ও YouTube ক্রিয়েটরদের ভিডিওতে আপনার ব্র্যান্ডের লোগো বসান। প্রতি মিলিয়ন ভেরিফায়েড ভিউ অনুযায়ী পেমেন্ট — নিরাপদ, ট্র্যাক করা, সহজ।",
    searchPh: "ক্রিয়েটর, ক্যাটাগরি, জেলা খুঁজুন…", search: "খুঁজুন",
    hireBtn: "ক্রিয়েটর হায়ার করুন", earnBtn: "ক্রিয়েটর হয়ে আয় করুন",
  },
  hi: {
    creators: "क्रिएटर", campaigns: "कैंपेन", categories: "श्रेणियाँ", blog: "ब्लॉग", help: "सहायता",
    login: "लॉग इन", getStarted: "शुरू करें", dashboard: "डैशबोर्ड",
    heroBadge: "लोगो-प्रोमोशन मार्केटप्लेस",
    heroTitleA: "आपका लोगो उन वीडियो में", heroTitleB: "जो लाखों देखते हैं",
    heroSub: "सत्यापित क्रिएटर्स के वीडियो में अपना ब्रांड लोगो लगवाएँ। प्रति मिलियन सत्यापित व्यू पर भुगतान।",
    searchPh: "क्रिएटर, श्रेणी खोजें…", search: "खोजें",
    hireBtn: "क्रिएटर हायर करें", earnBtn: "क्रिएटर बनकर कमाएँ",
  },
  ne: {
    creators: "क्रिएटर", campaigns: "क्याम्पेन", categories: "श्रेणीहरू", blog: "ब्लग", help: "सहायता",
    login: "लग इन", getStarted: "सुरु गर्नुहोस्", dashboard: "ड्यासबोर्ड",
    heroBadge: "लोगो-प्रोमोसन मार्केटप्लेस",
    heroTitleA: "तपाईंको लोगो ती भिडियोमा", heroTitleB: "जुन लाखौंले हेर्छन्",
    heroSub: "प्रमाणित क्रिएटरहरूको भिडियोमा आफ्नो ब्रान्ड लोगो राख्नुहोस्। प्रति मिलियन प्रमाणित भ्यूमा भुक्तानी।",
    searchPh: "क्रिएटर, श्रेणी खोज्नुहोस्…", search: "खोज्नुहोस्",
    hireBtn: "क्रिएटर भर्ना गर्नुहोस्", earnBtn: "क्रिएटर भएर कमाउनुहोस्",
  },
};


// Iteration 3 keys (bn/en complete; hi/ne core labels)
const extra: Record<Lang, Record<string, string>> = {
  en: { pricing:"Pricing", analytics:"Analytics", mediaKit:"Media kit", demoMode:"Demo data — real profiles are being onboarded", liveData:"Live data", results:"results", showing:"Showing", of:"of", saveSearch:"Save search alert", searchSaved:"Search alert saved", forgot:"Forgot password?", showPassword:"Show password", hidePassword:"Hide password", logout:"Log out", viewDemo:"View demo dashboard", loginToContinue:"Log in to continue — we will bring you right back here.", apply:"Apply", order:"Order", message:"Message", negotiate:"Negotiate", matchScore:"Match", perMillion:"per 1M views (est.)", escrowTitle:"How held payment protects you", logoPreview:"Logo preview", cookieText:"We use only necessary cookies to keep you logged in and remember your language.", cookieOk:"Got it", next:"Next", prev:"Previous", page:"Page" },
  bn: { pricing:"প্রাইসিং", analytics:"অ্যানালিটিক্স", mediaKit:"মিডিয়া কিট", demoMode:"ডেমো ডেটা — আসল প্রোফাইল যুক্ত হচ্ছে", liveData:"লাইভ ডেটা", results:"ফলাফল", showing:"দেখানো হচ্ছে", of:"এর মধ্যে", saveSearch:"সার্চ অ্যালার্ট সেভ করুন", searchSaved:"সার্চ অ্যালার্ট সেভ হয়েছে", forgot:"পাসওয়ার্ড ভুলে গেছেন?", showPassword:"পাসওয়ার্ড দেখান", hidePassword:"পাসওয়ার্ড লুকান", logout:"লগ আউট", viewDemo:"ডেমো ড্যাশবোর্ড দেখুন", loginToContinue:"চালিয়ে যেতে লগইন করুন — ঠিক এখানেই ফিরিয়ে আনা হবে।", apply:"আবেদন করুন", order:"অর্ডার", message:"মেসেজ", negotiate:"আলোচনা", matchScore:"ম্যাচ", perMillion:"প্রতি 1M ভিউ (আনুমানিক)", escrowTitle:"হেল্ড পেমেন্ট যেভাবে সুরক্ষা দেয়", logoPreview:"লোগো প্রিভিউ", cookieText:"আমরা শুধু প্রয়োজনীয় কুকি ব্যবহার করি — লগইন ও ভাষা মনে রাখতে।", cookieOk:"বুঝেছি", next:"পরের", prev:"আগের", page:"পৃষ্ঠা" },
  hi: { pricing:"प्राइसिंग", analytics:"एनालिटिक्स", mediaKit:"मीडिया किट", demoMode:"डेमो डेटा", liveData:"लाइव डेटा", results:"परिणाम", showing:"दिखा रहे हैं", of:"में से", saveSearch:"सर्च अलर्ट सेव करें", searchSaved:"सेव हो गया", forgot:"पासवर्ड भूल गए?", showPassword:"पासवर्ड दिखाएँ", hidePassword:"पासवर्ड छिपाएँ", logout:"लॉग आउट", viewDemo:"डेमो डैशबोर्ड देखें", loginToContinue:"जारी रखने के लिए लॉग इन करें।", apply:"आवेदन करें", order:"ऑर्डर", message:"मैसेज", negotiate:"बातचीत", matchScore:"मैच", perMillion:"प्रति 1M व्यू (अनुमान)", escrowTitle:"हेल्ड पेमेंट सुरक्षा", logoPreview:"लोगो प्रीव्यू", cookieText:"हम केवल आवश्यक कुकीज़ उपयोग करते हैं।", cookieOk:"समझ गया", next:"अगला", prev:"पिछला", page:"पृष्ठ" },
  ne: { pricing:"मूल्य", analytics:"विश्लेषण", mediaKit:"मिडिया किट", demoMode:"डेमो डेटा", liveData:"लाइभ डेटा", results:"नतिजा", showing:"देखाइँदै", of:"मध्ये", saveSearch:"खोज अलर्ट बचत गर्नुहोस्", searchSaved:"बचत भयो", forgot:"पासवर्ड बिर्सनुभयो?", showPassword:"पासवर्ड देखाउनुहोस्", hidePassword:"पासवर्ड लुकाउनुहोस्", logout:"लग आउट", viewDemo:"डेमो ड्यासबोर्ड हेर्नुहोस्", loginToContinue:"जारी राख्न लग इन गर्नुहोस्।", apply:"आवेदन गर्नुहोस्", order:"अर्डर", message:"सन्देश", negotiate:"वार्ता", matchScore:"म्याच", perMillion:"प्रति 1M भ्यू (अनुमान)", escrowTitle:"हेल्ड भुक्तानी सुरक्षा", logoPreview:"लोगो प्रिभ्यू", cookieText:"हामी आवश्यक कुकी मात्र प्रयोग गर्छौं।", cookieOk:"बुझें", next:"अर्को", prev:"अघिल्लो", page:"पृष्ठ" },
};
for (const l of Object.keys(extra) as Lang[]) Object.assign(dict[l], extra[l]);


// Iteration 4 keys: dashboard, checkout, calculator, PWA, estimators (all 4 languages)
const extra4: Record<Lang, Record<string, string>> = {
  en: { overview:"Overview", notifications:"Notifications", browseCampaigns:"Browse Campaigns", myApplications:"My Applications", myPackages:"My Packages", myOrders:"My Orders", findCreators:"Find Creators", createCampaign:"Create Campaign", pipeline:"Applications Pipeline", savedCreators:"Saved Creators", earnings:"Earnings & Wallet", viewsCalc:"Views Calculator", messages:"Messages", profile:"Profile", settings:"Settings", adminVerification:"Admin: Verification", work:"Work", hire:"Hire", growth:"Growth", account:"Account", session:"Session", home:"Home", checkout:"Checkout", depositNow:"Deposit now", afterApproval:"After approval", paymentMethod:"Payment method", orderSummary:"Order summary", placeOrder:"Place order", heldSafe:"Held safely by the platform", ratePerMillion:"Your rate per 1M views (৳)", targetViews:"Target verified views", yourBudget:"Your budget", brandPays:"BRAND PAYS", creatorsEarn:"CREATORS EARN", installApp:"Install the app", installSub:"Faster access, works offline for saved pages.", install:"Install", notNow:"Not now", offline:"You are offline", offlineSub:"Saved pages still work. Reconnect to see live creators and campaigns.", roiTitle:"Campaign ROI estimator", earnTitle:"Creator earnings estimator", viewVerification:"View verification", saveProfile:"Save profile", submitVerification:"Submit for verification", compareDirect:"Platform vs dealing direct" },
  bn: { overview:"ওভারভিউ", notifications:"নোটিফিকেশন", browseCampaigns:"ক্যাম্পেইন দেখুন", myApplications:"আমার আবেদন", myPackages:"আমার প্যাকেজ", myOrders:"আমার অর্ডার", findCreators:"ক্রিয়েটর খুঁজুন", createCampaign:"ক্যাম্পেইন তৈরি করুন", pipeline:"আবেদন পাইপলাইন", savedCreators:"সেভ করা ক্রিয়েটর", earnings:"আয় ও ওয়ালেট", viewsCalc:"ভিউ ক্যালকুলেটর", messages:"মেসেজ", profile:"প্রোফাইল", settings:"সেটিংস", adminVerification:"অ্যাডমিন: ভেরিফিকেশন", work:"কাজ", hire:"হায়ার", growth:"গ্রোথ", account:"অ্যাকাউন্ট", session:"সেশন", home:"হোম", checkout:"চেকআউট", depositNow:"এখন জমা", afterApproval:"অনুমোদনের পর", paymentMethod:"পেমেন্ট মাধ্যম", orderSummary:"অর্ডারের সারাংশ", placeOrder:"অর্ডার করুন", heldSafe:"প্ল্যাটফর্মে নিরাপদে রাখা", ratePerMillion:"প্রতি 1M ভিউতে আপনার রেট (৳)", targetViews:"লক্ষ্য ভেরিফায়েড ভিউ", yourBudget:"আপনার বাজেট", brandPays:"ব্র্যান্ড দেবে", creatorsEarn:"ক্রিয়েটর পাবে", installApp:"অ্যাপ ইনস্টল করুন", installSub:"দ্রুত অ্যাক্সেস, সেভ করা পেজ অফলাইনেও চলবে।", install:"ইনস্টল", notNow:"এখন নয়", offline:"আপনি অফলাইনে আছেন", offlineSub:"সেভ করা পেজ চলবে। লাইভ ক্রিয়েটর দেখতে আবার কানেক্ট করুন।", roiTitle:"ক্যাম্পেইন ROI এস্টিমেটর", earnTitle:"ক্রিয়েটর আয় এস্টিমেটর", viewVerification:"ভিউ ভেরিফিকেশন", saveProfile:"প্রোফাইল সেভ করুন", submitVerification:"ভেরিফিকেশনে পাঠান", compareDirect:"প্ল্যাটফর্ম বনাম সরাসরি ডিল" },
  hi: { overview:"ओवरव्यू", notifications:"नोटिफिकेशन", browseCampaigns:"कैंपेन देखें", myApplications:"मेरे आवेदन", myPackages:"मेरे पैकेज", myOrders:"मेरे ऑर्डर", findCreators:"क्रिएटर खोजें", createCampaign:"कैंपेन बनाएँ", pipeline:"आवेदन पाइपलाइन", savedCreators:"सेव किए क्रिएटर", earnings:"कमाई और वॉलेट", viewsCalc:"व्यू कैलकुलेटर", messages:"मैसेज", profile:"प्रोफाइल", settings:"सेटिंग्स", adminVerification:"एडमिन: सत्यापन", work:"काम", hire:"हायर", growth:"ग्रोथ", account:"अकाउंट", session:"सेशन", home:"होम", checkout:"चेकआउट", depositNow:"अभी जमा", afterApproval:"मंज़ूरी के बाद", paymentMethod:"भुगतान तरीका", orderSummary:"ऑर्डर सारांश", placeOrder:"ऑर्डर करें", heldSafe:"प्लेटफ़ॉर्म पर सुरक्षित रखा", ratePerMillion:"प्रति 1M व्यू आपकी दर (৳)", targetViews:"लक्ष्य सत्यापित व्यू", yourBudget:"आपका बजट", brandPays:"ब्रांड देगा", creatorsEarn:"क्रिएटर कमाएँगे", installApp:"ऐप इंस्टॉल करें", installSub:"तेज़ एक्सेस, सेव पेज ऑफ़लाइन भी चलेंगे।", install:"इंस्टॉल", notNow:"अभी नहीं", offline:"आप ऑफ़लाइन हैं", offlineSub:"सेव पेज चलेंगे। लाइव क्रिएटर देखने के लिए फिर कनेक्ट करें।", roiTitle:"कैंपेन ROI अनुमानक", earnTitle:"क्रिएटर कमाई अनुमानक", viewVerification:"व्यू सत्यापन", saveProfile:"प्रोफाइल सेव करें", submitVerification:"सत्यापन के लिए भेजें", compareDirect:"प्लेटफ़ॉर्म बनाम सीधी डील" },
  ne: { overview:"अवलोकन", notifications:"सूचनाहरू", browseCampaigns:"क्याम्पेन हेर्नुहोस्", myApplications:"मेरा आवेदनहरू", myPackages:"मेरा प्याकेजहरू", myOrders:"मेरा अर्डरहरू", findCreators:"क्रिएटर खोज्नुहोस्", createCampaign:"क्याम्पेन बनाउनुहोस्", pipeline:"आवेदन पाइपलाइन", savedCreators:"बचत गरिएका क्रिएटर", earnings:"आम्दानी र वालेट", viewsCalc:"भ्यू क्यालकुलेटर", messages:"सन्देशहरू", profile:"प्रोफाइल", settings:"सेटिङहरू", adminVerification:"एडमिन: प्रमाणीकरण", work:"काम", hire:"भर्ना", growth:"वृद्धि", account:"खाता", session:"सत्र", home:"गृह", checkout:"चेकआउट", depositNow:"अहिले जम्मा", afterApproval:"स्वीकृतिपछि", paymentMethod:"भुक्तानी तरिका", orderSummary:"अर्डर सारांश", placeOrder:"अर्डर गर्नुहोस्", heldSafe:"प्लेटफर्ममा सुरक्षित राखिएको", ratePerMillion:"प्रति 1M भ्यू तपाईंको दर (৳)", targetViews:"लक्षित प्रमाणित भ्यू", yourBudget:"तपाईंको बजेट", brandPays:"ब्रान्डले तिर्छ", creatorsEarn:"क्रिएटरले कमाउँछन्", installApp:"एप इन्स्टल गर्नुहोस्", installSub:"छिटो पहुँच, बचत पृष्ठ अफलाइन पनि चल्छ।", install:"इन्स्टल", notNow:"अहिले होइन", offline:"तपाईं अफलाइन हुनुहुन्छ", offlineSub:"बचत पृष्ठ चल्छ। लाइभ क्रिएटर हेर्न फेरि जडान गर्नुहोस्।", roiTitle:"क्याम्पेन ROI अनुमानक", earnTitle:"क्रिएटर आम्दानी अनुमानक", viewVerification:"भ्यू प्रमाणीकरण", saveProfile:"प्रोफाइल बचत गर्नुहोस्", submitVerification:"प्रमाणीकरणमा पठाउनुहोस्", compareDirect:"प्लेटफर्म बनाम सिधा डिल" },
};
for (const l of Object.keys(extra4) as Lang[]) Object.assign(dict[l], extra4[l]);

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (k: string) => string }>({
  lang: "en", setLang: () => {}, t: (k) => dict.en[k] ?? k,
});

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  useEffect(() => {
    const saved = localStorage.getItem("bhuiyan-lang") as Lang | null;
    if (saved && dict[saved]) { setLangState(saved); document.documentElement.lang = saved === "bn" ? "bn-BD" : saved === "hi" ? "hi-IN" : saved === "ne" ? "ne-NP" : "en"; }
  }, []);
  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem("bhuiyan-lang", l);
    document.documentElement.lang = l === "bn" ? "bn-BD" : l === "hi" ? "hi-IN" : l === "ne" ? "ne-NP" : "en";
  };
  const t = (k: string) => dict[lang][k] ?? dict.en[k] ?? k;
  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);
