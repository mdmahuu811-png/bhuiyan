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

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (k: string) => string }>({
  lang: "en", setLang: () => {}, t: (k) => dict.en[k] ?? k,
});

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  useEffect(() => {
    const saved = localStorage.getItem("bhuiyan-lang") as Lang | null;
    if (saved && dict[saved]) setLangState(saved);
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
