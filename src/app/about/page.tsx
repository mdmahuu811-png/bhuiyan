"use client";
import { PageHero } from "@/components/ui";
import { useLang, type Lang } from "@/lib/i18n";
// i273 about localised en/bn/hi/ne; Dhaka/64-district coverage claim removed
// (unverified), launch-preview scope stated, Pending -> Available explicit.
const L273: Record<Lang, Record<string, string>> = {
  en: { title: "About Iftopia", sub: "Logo-promotion campaigns posted by Iftopia — promoters carry the logo in their videos and earn per million counted views.",
    p1: "Companies contact Iftopia personally. Iftopia posts each campaign here, and promoters on Facebook, TikTok and YouTube apply to carry the logo inside their regular videos.",
    p2: "Promoters submit the live post link as proof. Views are counted from that link, and earnings are in US dollars ($) per million counted views. Earnings move Pending to Available after proof review; payout is requested from Payment Overview via bKash, Nagad or Binance once earnings are Available.",
    h1: "Where we are", p3: "This is a launch preview from Bangladesh. The interface is in English, Bangla, Hindi and Nepali; support replies are in English or Bangla for now. We do not claim coverage of every district yet.",
    h2: "Our promise", p4: "Clear campaign rates shown before you apply, counted views reviewed from the live post link you submit, honest profile states (sample profiles are labelled and never verified), and help through the Help centre and contact form when something goes wrong. Some flows are still being finalised. Support replies aim for 24–48 hours in English or Bangla — an aim, not a guarantee." },
  bn: { title: "Iftopia সম্পর্কে", sub: "Iftopia-র পোস্ট করা logo-promotion campaign — promoter-রা video-তে logo বহন করে প্রতি million counted views-এ আয় করে।",
    p1: "Company-গুলো Iftopia-র সাথে personally যোগাযোগ করে। Iftopia প্রতিটি campaign এখানে post করে, আর Facebook, TikTok ও YouTube-এর promoter-রা তাদের regular video-তে logo বহনের জন্য আবেদন করে।",
    p2: "Promoter-রা proof হিসেবে live post link জমা দেয়। সেই link থেকে views গোনা হয়, আয় US dollar ($)-এ প্রতি million counted views অনুযায়ী। Proof review-এর পর আয় Pending থেকে Available হয়; দেখানো payout মাধ্যম: bKash, Nagad ও Binance।",
    h1: "আমরা কোথায় আছি", p3: "এটি বাংলাদেশ থেকে একটি launch preview। Interface English, Bangla, Hindi ও Nepali-তে; support reply আপাতত English বা Bangla-তে। আমরা এখনো সব district-এ coverage দাবি করি না।",
    h2: "আমাদের প্রতিশ্রুতি", p4: "আবেদনের আগেই clear campaign rate, আপনার জমা দেওয়া live post link থেকে counted views review, honest profile state (sample profile-এ label থাকে, কখনো verified নয়), আর সমস্যা হলে Help centre ও contact form-এর মাধ্যমে সাহায্য। কিছু flow এখনো final হচ্ছে। Support reply-র লক্ষ্য 24–48 ঘণ্টায় English বা Bangla-তে — এটি লক্ষ্য, guarantee নয়।" },
  hi: { title: "Iftopia के बारे में", sub: "Iftopia के पोस्ट किए logo-promotion campaign — promoter अपने video में logo रखकर प्रति million counted views कमाते हैं।",
    p1: "Company Iftopia से personally संपर्क करती हैं। Iftopia हर campaign यहाँ post करता है, और Facebook, TikTok व YouTube के promoter अपने regular video में logo रखने के लिए आवेदन करते हैं।",
    p2: "Promoter proof के रूप में live post link देते हैं। उसी link से views गिने जाते हैं, कमाई US dollar ($) में प्रति million counted views के हिसाब से होती है। Proof review के बाद कमाई Pending से Available होती है; दिखाए payout तरीके: bKash, Nagad और Binance।",
    h1: "हम कहाँ हैं", p3: "यह बांग्लादेश से एक launch preview है। Interface English, Bangla, Hindi और Nepali में है; support reply अभी English या Bangla में हैं। हम अभी हर district में coverage का दावा नहीं करते।",
    h2: "हमारा वादा", p4: "आवेदन से पहले clear campaign rate, आपके दिए live post link से counted views की review, honest profile state (sample profile पर label होता है, वे कभी verified नहीं होते), और दिक्कत पर Help centre व contact form से मदद। कुछ flow अभी final हो रहे हैं। Support reply का लक्ष्य 24–48 घंटे में English या Bangla में है — यह लक्ष्य है, guarantee नहीं।" },
  ne: { title: "Iftopia बारे", sub: "Iftopia ले पोस्ट गरेका logo-promotion campaign — promoter ले video मा logo राखेर प्रति million counted views आम्दानी गर्छन्।",
    p1: "Company हरू Iftopia सँग personally सम्पर्क गर्छन्। Iftopia ले हरेक campaign यहाँ post गर्छ, र Facebook, TikTok र YouTube का promoter ले आफ्नो regular video मा logo राख्न आवेदन गर्छन्।",
    p2: "Promoter ले proof का रूपमा live post link दिन्छन्। त्यही link बाट views गनिन्छ, आम्दानी US dollar ($) मा प्रति million counted views अनुसार हुन्छ। Proof review पछि आम्दानी Pending बाट Available हुन्छ; देखाइएका payout तरिका: bKash, Nagad र Binance।",
    h1: "हामी कहाँ छौं", p3: "यो बङ्गलादेशबाट launch preview हो। Interface English, Bangla, Hindi र Nepali मा छ; support reply अहिले English वा Bangla मा छन्। हामी अहिले हरेक district मा coverage दाबी गर्दैनौं।",
    h2: "हाम्रो वाचा", p4: "आवेदनअघि नै clear campaign rate, तपाईंले दिएको live post link बाट counted views review, honest profile state (sample profile मा label हुन्छ, कहिल्यै verified हुँदैन), र समस्या हुँदा Help centre र contact form बाट मद्दत। केही flow अझै final हुँदैछन्। Support reply को लक्ष्य 24–48 घण्टामा English वा Bangla मा छ — यो लक्ष्य हो, guarantee होइन।" },
};
export default function P() {
  const { lang } = useLang(); const l = L273[lang];
  return (<><PageHero title={l.title} sub={l.sub} />
    <div className="prose"><p>{l.p1}</p><p>{l.p2}</p>
    <h2>{l.h1}</h2><p>{l.p3}</p>
    <h2>{l.h2}</h2><p>{l.p4}</p></div></>);
}
