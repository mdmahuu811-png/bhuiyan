// i257 rounds341-345: human destination labels for validated internal next only.
// Never display the raw route/query to the user.
const L257: Record<string, Record<string, string>> = {
  en: { wallet: "your wallet", applications: "your applications", orders: "your orders", earnings: "your earnings", settings: "your settings", iftopia: "Iftopia chat", campaigns: "campaigns", profile: "your profile", notifications: "your notifications", support: "support", referral: "the referral programme", mywork: "My Work", payment: "Payment", def: "your dashboard", login: "Log in to continue to", signup: "Create your promoter account to continue to" },
  bn: { wallet: "আপনার ওয়ালেট", applications: "আপনার আবেদন", orders: "আপনার অর্ডার", earnings: "আপনার আয়", settings: "আপনার সেটিংস", iftopia: "Iftopia চ্যাট", campaigns: "ক্যাম্পেইন", profile: "আপনার প্রোফাইল", notifications: "আপনার নোটিফিকেশন", support: "সাপোর্ট", referral: "রেফারেল প্রোগ্রাম", mywork: "My Work", payment: "Payment", def: "আপনার ড্যাশবোর্ড", login: "চালিয়ে যেতে লগইন করুন —", signup: "চালিয়ে যেতে প্রমোটার অ্যাকাউন্ট তৈরি করুন —" },
  hi: { wallet: "अपना वॉलेट", applications: "अपने आवेदन", orders: "अपने ऑर्डर", earnings: "अपनी कमाई", settings: "अपनी सेटिंग्स", iftopia: "Iftopia चैट", campaigns: "कैंपेन", profile: "अपनी प्रोफ़ाइल", notifications: "अपनी सूचनाएँ", support: "सपोर्ट", referral: "रेफ़रल कार्यक्रम", mywork: "My Work", payment: "Payment", def: "अपना डैशबोर्ड", login: "जारी रखने के लिए लॉग इन करें —", signup: "जारी रखने के लिए प्रमोटर खाता बनाएँ —" },
  ne: { wallet: "तपाईंको वालेट", applications: "तपाईंका आवेदन", orders: "तपाईंका अर्डर", earnings: "तपाईंको कमाइ", settings: "तपाईंको सेटिङ", iftopia: "Iftopia च्याट", campaigns: "क्याम्पेन", profile: "तपाईंको प्रोफाइल", notifications: "तपाईंका सूचना", support: "सपोर्ट", referral: "रेफरल कार्यक्रम", mywork: "My Work", payment: "Payment", def: "तपाईंको ड्यासबोर्ड", login: "जारी राख्न लग इन गर्नुहोस् —", signup: "जारी राख्न प्रमोटर खाता बनाउनुहोस् —" },
};
// i274 exact segment match only: a public username or lookalike segment
// (wallet, campaignsXYZ) must never be labelled as a private destination.
const SEG274: Record<string, string> = { applications: "applications", pipeline: "applications", orders: "orders", "my-work": "mywork", payment: "payment", wallet: "payment", earnings: "payment", analytics: "payment", settings: "settings", iftopia: "iftopia", notifications: "notifications", profile: "profile", campaigns: "campaigns", saved: "campaigns", support: "support", messages: "campaigns" }; // i276 messages redirects to campaigns, label truthfully
export function destLabel257(next: string, lang: string) {
  const d = L257[lang] || L257.en;
  const seg = next.split(/[?#]/)[0].split("/").filter(Boolean);
  const key = seg[0] === "dashboard" ? (SEG274[seg[1] || ""] || "def") : seg[0] === "campaigns" ? "campaigns" : seg[0] === "referral" ? "referral" : "def";
  return d[key];
}
export function destNotice257(next: string, lang: string, mode: "login" | "signup") {
  const d = L257[lang] || L257.en;
  return `${d[mode]} ${destLabel257(next, lang)}.`;
}
