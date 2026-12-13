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
