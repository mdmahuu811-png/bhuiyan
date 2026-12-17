"use client";
// Mascot AI chat (confirmed, replaces Messages/support entry):
// chameleon avatar, answers bn/en/hi/ne from the server AI route
// (/api/iftopia-ai) when an API key is configured, with the built-in
// keyword-FAQ below as automatic fallback so the chat never breaks.
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useLang, type Lang } from "@/lib/i18n";
import { useAuth } from "@/lib/auth"; // i232 account-scoped chat history
import { MASCOT_FINAL178 } from "@/lib/mascot-url224";
import { IFTO179_POSTER } from "@/lib/mascot-url224"; // i216 video lazy below
import { LineIcon } from "@/components/line-icon";
import { IFTO196_FLOAT } from "@/lib/mascot-float196"; // i196 floating live mascot eye fix
import { MascotVideo300 } from "@/components/mascot-video300"; // i300 no native play overlay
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
    en: "Approved earnings move to your wallet; withdraw to bKash, Nagad or Binance from Earnings. Payout is only to bKash, Nagad or Binance.",
    bn: "অনুমোদিত আয় ওয়ালেটে যায়; Earnings থেকে bKash, Nagad বা Binance-এ তোলো। সব rail দেখানো আছে; প্রাপ্যতা অর্ডারের সময় নিশ্চিত হয়।",
    hi: "स्वीकृत कमाई वॉलेट में जाती है; Earnings से bKash, Nagad या Binance में निकालें। सभी रेल दिखाए गए हैं; उपलब्धता ऑर्डर पर तय होती है।",
    ne: "स्वीकृत कमाइ वालेटमा जान्छ; Earnings बाट bKash, Nagad वा Binance मा झिक्नुहोस्। सबै रेल देखाइएका छन्; उपलब्धता अर्डरमा तय हुन्छ।" } },
  { href: "/refund-policy", keys: ["dispute", "refund", "বিরোধ", "রিফান্ড", "विवाद", "रिफ़ंड"], a: {
    en: "Open your order in My Orders first — the live post link and a clear message solve most issues. Still stuck? Raise a dispute with evidence; earnings stay Pending until a decision. Escalate below if urgent.",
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
    en: "I only remember this chat on your device — delete a chat from history anytime. Account data export/deletion lives in Settings; held money and dispute evidence are never deleted.",
    bn: "আমি শুধু তোমার ডিভাইসে এই চ্যাট মনে রাখি — History থেকে যেকোনো সময় chat মুছে ফেলো। Account data export/deletion Settings এ; held money আর dispute evidence কখনো delete হয় না।",
    hi: "मुझे केवल आपके डिवाइस पर यह चैट याद है — नीचे कभी भी मिटाएँ। Account data export/deletion Settings में है; held money और dispute evidence कभी delete नहीं होते।",
    ne: "मलाई तपाईंको डिभाइसमा यो च्याट मात्र याद छ — तल जुनसुकै बेला मेटाउनुहोस्। Account data export/deletion Settings मा छ; held money र dispute evidence कहिल्यै delete हुँदैन।" } },
  { href: "/dashboard", keys: ["next step", "work", "পরের step", "अगला step", "अर्को step", "compare", "finish my profile", "profile কীভাবে", "profile कैसे", "profile कसरी"], a: {
    en: "Open Work: needs action first, then active, then done. To compare promoters, check category, platform, average views and the per-million rate together — average views are not a guarantee. Finish your profile from You/Profile, one section at a time.",
    bn: "Work খোলো: আগে needs action, তারপর active, তারপর done। Promoter compare করতে category, platform, average views আর per-million rate একসাথে দেখো — average views guarantee নয়। Profile একটা একটা section করে শেষ করো।",
    hi: "Work खोलें: पहले needs action, फिर active, फिर done। Promoters compare करने के लिए category, platform, average views और per-million rate साथ देखें — average views guarantee नहीं है। Profile एक-एक section करके पूरी करें।",
    ne: "Work खोल्नुहोस्: पहिले needs action, त्यसपछि active, त्यसपछि done। Promoters compare गर्न category, platform, average views र per-million rate सँगै हेर्नुहोस् — average views guarantee होइन। Profile एक-एक section गरेर पूरा गर्नुहोस्।" } },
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

// i208 training: more real Iftopia questions answered in 4 languages
FAQ.push(
{ href:"/dashboard/campaigns", keys:["hello","hey","how are you","কেমন আছো","কেমন আছ","नमस्ते","कैसे हो","नमस्कार","कस्तो छ"], a:{
 en:"Hello! I am well, thank you. Ask me about campaigns, proof, earnings, payout or your profile — I answer in your language.",
 bn:"হ্যালো! আমি ভালো আছি, ধন্যবাদ। Campaign, proof, earnings, payout বা profile নিয়ে জিজ্ঞেস করো — তোমার ভাষাতেই উত্তর দিবো।",
 hi:"नमस्ते! मैं ठीक हूँ, धन्यवाद। Campaign, proof, earnings, payout या profile के बारे में पूछें — आपकी भाषा में जवाब दूँगा।",
 ne:"नमस्कार! म ठीक छु, धन्यवाद। Campaign, proof, earnings, payout वा profile बारे सोध्नुहोस् — तपाईंको भाषामै जवाफ दिन्छु।"}},
{ href:"/dashboard/wallet", keys:["wallet","ওয়ালেট","वालेट","वालेटमा"], a:{
 en:"My Wallet holds your payout destinations — only bKash, Nagad and Binance. Add one, confirm directly (no OTP), set the default, and request payout there when Available is above $0.",
 bn:"My Wallet-এ payout destination থাকে — শুধু bKash, Nagad আর Binance। একটা যোগ করে সরাসরি Confirm করো (OTP নেই), default ঠিক করো, Available $0-এর বেশি হলে ওখান থেকেই payout request করো।",
 hi:"My Wallet में payout destination रहते हैं — केवल bKash, Nagad और Binance। एक जोड़कर सीधे Confirm करें (OTP नहीं), default तय करें, Available $0 से ज़्यादा हो तो वहीं से payout request करें।",
 ne:"My Wallet मा payout destination हुन्छन् — केवल bKash, Nagad र Binance। एउटा थपेर सिधै Confirm गर्नुहोस् (OTP छैन), default तय गर्नुहोस्, Available $0 भन्दा बढी भए त्यहीँबाट payout request गर्नुहोस्।"}},
{ href:"/dashboard/earnings", keys:["earnings","available balance","pending balance","আয় কত","कमाई","कमाइ कति"], a:{
 en:"Earnings shows Available, Pending, Paid out and Total in US dollars ($). Pending means views are still being checked; Available can be requested from My Wallet.",
 bn:"Earnings-এ Available, Pending, Paid out আর Total US dollar ($)-এ দেখায়। Pending মানে views এখনো check হচ্ছে; Available হলে My Wallet থেকে request করা যায়।",
 hi:"Earnings में Available, Pending, Paid out और Total US dollar ($) में दिखते हैं। Pending मतलब views अभी check हो रहे हैं; Available हो तो My Wallet से request करें।",
 ne:"Earnings मा Available, Pending, Paid out र Total US dollar ($)-मा देखिन्छ। Pending भनेको views अझै check हुँदैछ; Available भए My Wallet बाट request गर्न सकिन्छ।"}},
{ href:"/dashboard/profile", keys:["edit profile","profile edit","bio","channel add","প্রোফাইল ঠিক","profile ठीक","profile मिलाउने"], a:{
 en:"Open Profile from your name card, tap Edit Profile — identity, bio and My Channels (Facebook, TikTok, YouTube) edit together in one tab. Confirm and the saved data shows on your profile.",
 bn:"নামের card থেকে Profile খোলো, Edit Profile চাপো — identity, bio আর My Channels (Facebook, TikTok, YouTube) এক tab-এই edit হয়। Confirm করলে saved data profile-এ দেখাবে।",
 hi:"नाम card से Profile खोलें, Edit Profile दबाएँ — identity, bio और My Channels (Facebook, TikTok, YouTube) एक ही tab में edit होते हैं। Confirm करने पर saved data profile पर दिखेगा।",
 ne:"नाम card बाट Profile खोल्नुहोस्, Edit Profile थिच्नुहोस् — identity, bio र My Channels (Facebook, TikTok, YouTube) एउटै tab मा edit हुन्छन्। Confirm गरेपछि saved data profile मा देखिन्छ।"}},
{ href:"/dashboard/applications", keys:["application status","applied","selected","আবেদন","application কী","आवेदन स्थिति","आवेदन स्थिति"], a:{
 en:"My Applications shows All, Pending, Approved and Rejected — each its own tab. Approved means Iftopia selected you; then the work appears in My Orders where you submit proof.",
 bn:"My Applications-এ All, Pending, Approved আর Rejected — প্রতিটা আলাদা tab। Approved মানে Iftopia তোমাকে বেছে নিয়েছে; তারপর কাজটা My Orders-এ আসবে, ওখান থেকে proof দিবা।",
 hi:"My Applications में All, Pending, Approved और Rejected — हर एक अलग tab। Approved मतलब Iftopia ने आपको चुना; फिर काम My Orders में आएगा, वहाँ से proof दें।",
 ne:"My Applications मा All, Pending, Approved र Rejected — हरेक अलग tab। Approved भनेको Iftopia ले तपाईंलाई छान्यो; त्यसपछि काम My Orders मा आउँछ, त्यहाँबाट proof दिनुहोस्।"}},
{ href:"/dashboard/settings", keys:["language change","theme","dark","black theme","ভাষা বদল","ভাষা change","भाषा बदल","भाषा परिवर्तन"], a:{
 en:"Language and Theme live in Settings. Language order is English, Bangla, Hindi, Nepali. Theme is White for now — Black is shown disabled while it is being developed properly.",
 bn:"Language আর Theme Settings-এ আছে। Language order English, Bangla, Hindi, Nepali। Theme এখন White — Black ঠিকমতো develop হওয়ার আগ পর্যন্ত disabled দেখানো আছে।",
 hi:"Language और Theme Settings में हैं। Language order English, Bangla, Hindi, Nepali है। Theme अभी White है — Black ठीक से develop होने तक disabled दिखाया गया है।",
 ne:"Language र Theme Settings मा छन्। Language order English, Bangla, Hindi, Nepali हो। Theme अहिले White हो — Black ठीकसँग develop नहुँदासम्म disabled देखाइएको छ।"}},
{ href:"/dashboard/settings", keys:["password","notification","পাসওয়ার্ড","नोटिफिकेशन","पासवर्ड","सूचना"], a:{
 en:"Settings opens in layers: Account, Notification preferences, Security — Change password sits deeper inside Security. The bell at the top shows notifications, small and thin.",
 bn:"Settings স্তরে স্তরে খোলে: Account, Notification preferences, Security — Change password Security-র ভিতরে আরো গভীরে। উপরের bell-এ notification দেখায়, ছোট আর পাতলা করে।",
 hi:"Settings परतों में खुलता है: Account, Notification preferences, Security — Change password Security के अंदर और गहरा है। ऊपर bell में notification दिखते हैं, छोटे और पतले।",
 ne:"Settings तह-तहमा खुल्छ: Account, Notification preferences, Security — Change password Security भित्र अझ गहिरो छ। माथिको bell मा notification देखिन्छ, सानो र पातलो।"}},
{ href:"/dashboard/wallet", keys:["binance uid","uid","minimum payout","minimum","সর্বনিম্ন","न्यूनतम"], a:{
 en:"For Binance, save your UID as the destination in My Wallet. No minimum payout, fee or timing is locked yet — I will not invent one; the campaign terms and your payout status show the real figures.",
 bn:"Binance-এর জন্য My Wallet-এ UID destination হিসেবে save করো। Minimum payout, fee বা timing এখনো lock হয়নি — আমি বানিয়ে বলবো না; campaign terms আর payout status-এ আসল হিসাব দেখাবে।",
 hi:"Binance के लिए My Wallet में UID destination के रूप में save करें। Minimum payout, fee या timing अभी तय नहीं है — मैं बनाकर नहीं कहूँगा; campaign terms और payout status में असली आँकड़े दिखेंगे।",
 ne:"Binance का लागि My Wallet मा UID destination को रूपमा save गर्नुहोस्। Minimum payout, fee वा timing अझै तय छैन — म बनाएर भन्दिनँ; campaign terms र payout status मा वास्तविक आँकडा देखिन्छ।"}},
{ href:"/help", keys:["contact","support","help me","যোগাযোগ","সাহায্য","संपर्क","मदद","सम्पर्क","मद्दत"], a:{
 en:"Companies contact Iftopia personally — there is no brand account or Work-with form. For your own question, ask me here first; the Help page covers the rest in your language.",
 bn:"Company সরাসরি Iftopia-এর সাথে যোগাযোগ করে — brand account বা Work-with form নেই। নিজের প্রশ্ন আগে এখানে আমাকে জিজ্ঞেস করো; বাকিটা Help page-এ তোমার ভাষায় আছে।",
 hi:"Company सीधे Iftopia से संपर्क करती है — brand account या Work-with form नहीं है। अपना सवाल पहले यहाँ मुझसे पूछें; बाकी Help page पर आपकी भाषा में है।",
 ne:"Company सिधै Iftopia सँग सम्पर्क गर्छ — brand account वा Work-with form छैन। आफ्नो प्रश्न पहिले यहाँ मलाई सोध्नुहोस्; बाँकी Help page मा तपाईंको भाषामा छ।"}},
{ href:"/dashboard/iftopia", keys:["voice","speak","listen","ভয়েস","শুনতে","आवाज़","सुनो","भ्वाइस","सुन्न"], a:{
 en:"Tap the mic and speak — words appear while you talk, tap again to stop. Tap the speaker under my answer and I read it aloud in your language.",
 bn:"Mic চাপ দিয়ে বলো — বলতে বলতেই শব্দ উঠবে, আবার চাপলে থামবে। আমার উত্তরের নিচে speaker চাপলে তোমার ভাষায় পড়ে শোনাবো।",
 hi:"Mic दबाकर बोलें — बोलते ही शब्द आएँगे, फिर दबाने से रुकेगा। मेरे जवाब के नीचे speaker दबाएँ तो आपकी भाषा में पढ़कर सुनाऊँगा।",
 ne:"Mic थिचेर बोल्नुहोस् — बोल्दै गर्दा शब्द आउँछ, फेरि थिचे रोकिन्छ। मेरो जवाफमुनि speaker थिचे तपाईंको भाषामा पढेर सुनाउँछु।"}},
);
// i211 training: orders, rejection, channels, bell, payout change, safety
FAQ.push(
{ href:"/dashboard/orders", keys:["my orders","order status","proof status","revision","অর্ডার কোথায়","proof দিছি","ऑर्डर स्थिति","अर्डर स्थिति"], a:{
 en:"My Orders tabs are Active, Pending, Completed, Revision and Dispute — each opens its own view. Submit the live post link as proof from the active order; revision means fix what the note says and resubmit.",
 bn:"My Orders-এর tab Active, Pending, Completed, Revision আর Dispute — প্রতিটা আলাদা view খোলে। Active order থেকে live post link proof দাও; revision মানে note অনুযায়ী ঠিক করে আবার জমা দাও।",
 hi:"My Orders के tab Active, Pending, Completed, Revision और Dispute हैं — हर एक अलग view खोलता है। Active order से live post link proof दें; revision मतलब note अनुसार ठीक करके फिर भेजें।",
 ne:"My Orders का tab Active, Pending, Completed, Revision र Dispute हुन् — हरेक अलग view खोल्छ। Active order बाट live post link proof दिनुहोस्; revision भनेको note अनुसार मिलाएर फेरि पठाउनुहोस्।"}},
{ href:"/dashboard/applications", keys:["rejected","not selected","reject কেন","কেন বাদ","अस्वीकृत","अस्वीकृत किन"], a:{
 en:"Rejected in My Applications means that campaign slot went to other promoters this time — it is not a ban. Keep channels updated and apply to the next campaign that fits your audience.",
 bn:"My Applications-এ Rejected মানে এইবার campaign slot অন্য promoter-রা পেয়েছে — এটা ban নয়। Channel update রেখে audience-এর সাথে মেলে এমন পরের campaign-এ apply করো।",
 hi:"My Applications में Rejected मतलब इस बार campaign slot दूसरे promoters को मिला — यह ban नहीं है। Channel update रखकर audience से मेल खाने वाले अगले campaign में apply करें।",
 ne:"My Applications मा Rejected भनेको यसपालि campaign slot अरू promoter ले पाए — यो ban होइन। Channel update राखेर audience सँग मिल्ने अर्को campaign मा apply गर्नुहोस्।"}},
{ href:"/dashboard/profile", keys:["channel link","facebook link","tiktok link","youtube link","channel যোগ","channel जोड़","channel थप"], a:{
 en:"Add Facebook, TikTok and YouTube links in Profile → Edit Profile → My Channels, all in the same combined tab. Use your real public channel links so selection can check your audience.",
 bn:"Profile → Edit Profile → My Channels-এ Facebook, TikTok আর YouTube link যোগ করো, সব একই combined tab-এ। আসল public channel link দাও যাতে selection-এ audience check করা যায়।",
 hi:"Profile → Edit Profile → My Channels में Facebook, TikTok और YouTube link जोड़ें, सब एक ही combined tab में। असली public channel link दें ताकि selection में audience check हो सके।",
 ne:"Profile → Edit Profile → My Channels मा Facebook, TikTok र YouTube link थप्नुहोस्, सबै एउटै combined tab मा। वास्तविक public channel link दिनुहोस् ताकि selection मा audience check गर्न सकियोस्।"}},
{ href:"/dashboard/settings", keys:["bell","notification koi","নোটিফিকেশন কোথায়","notification कहाँ","सूचना कहाँ"], a:{
 en:"The small bell at the top opens notifications; Mark all read appears only when something is unread. Choose what you receive in Settings → Notification preferences.",
 bn:"উপরের ছোট bell চাপলে notification খোলে; unread থাকলেই Mark all read আসে। কী notification পাবা Settings → Notification preferences থেকে ঠিক করো।",
 hi:"ऊपर छोटा bell दबाने से notification खुलते हैं; unread हो तभी Mark all read आता है। क्या मिलेगा Settings → Notification preferences से तय करें।",
 ne:"माथिको सानो bell थिचे notification खुल्छ; unread भए मात्र Mark all read आउँछ। के पाउने Settings → Notification preferences बाट तय गर्नुहोस्।"}},
{ href:"/dashboard/wallet", keys:["change payout","default payout","wrong number","ভুল নম্বর","payout বদল","गलत नंबर","गलत नम्बर"], a:{
 en:"Fix a wrong payout number in My Wallet before requesting: edit the bKash, Nagad or Binance destination, confirm directly, and set the correct one as default. Never request payout to a number you do not control.",
 bn:"Payout request-এর আগে My Wallet-এ ভুল নম্বর ঠিক করো: bKash, Nagad বা Binance destination edit করে সরাসরি Confirm করো, ঠিকটাকে default করো। নিজের নিয়ন্ত্রণে নেই এমন নম্বরে কখনো payout request করো না।",
 hi:"Payout request से पहले My Wallet में गलत नंबर ठीक करें: bKash, Nagad या Binance destination edit करके सीधे Confirm करें, सही को default करें। अपने नियंत्रण में न हो ऐसे नंबर पर payout request कभी न करें।",
 ne:"Payout request अघि My Wallet मा गलत नम्बर मिलाउनुहोस्: bKash, Nagad वा Binance destination edit गरेर सिधै Confirm गर्नुहोस्, ठीकलाई default गर्नुहोस्। आफ्नो नियन्त्रणमा नभएको नम्बरमा payout request कहिल्यै नगर्नुहोस्।"}},
{ href:"/trust", keys:["scam","fake","password chaiche","otp chaiche","pin chaiche","প্রতারণা","धोखा","ठगी"], a:{
 en:"Safety first: Iftopia never asks for your password, PIN or OTP in chat. If anyone asks, do not share it — stop, screenshot it, and report it through Help.",
 bn:"Safety আগে: Iftopia chat-এ কখনো password, PIN বা OTP চায় না। কেউ চাইলে দিও না — থামো, screenshot নাও, Help দিয়ে report করো।",
 hi:"Safety पहले: Iftopia chat में कभी password, PIN या OTP नहीं माँगता। कोई माँगे तो न दें — रुकें, screenshot लें, Help से report करें।",
 ne:"Safety पहिले: Iftopia ले chat मा कहिल्यै password, PIN वा OTP माग्दैन। कसैले मागे नदिनुहोस् — रोक्नुहोस्, screenshot लिनुहोस्, Help बाट report गर्नुहोस्।"}},
);
const FALLBACK: Record<Lang, string> = {
  en: "I do not have that answer yet — try asking in different words.",
  bn: "এই উত্তরটা আমার কাছে এখনো নেই — অন্য কথায় জিজ্ঞেস করে দেখো।",
  hi: "यह जवाब मेरे पास अभी नहीं है — दूसरे शब्दों में पूछकर देखें।",
  ne: "यो जवाफ मसँग अहिले छैन — अर्को शब्दमा सोधेर हेर्नुहोस्।",
};
type Msg206 = { id: string; from: "me" | "mascot"; text: string; href?: string; fb208?: "up" | "down"; attach208?: string };
type Thread206 = { id: string; title: string; updated: number; msgs: Msg206[] };
const CHATS206 = "bhuiyan-iftopia-chats206"; // i206 history on device only
const L206: Record<Lang, Record<string, string>> = {
  en: { search208: "Search chats", rename208: "Rename chat", good208: "Helpful", bad208: "Not helpful", share208: "Share chat", attach208: "Attach proof file", attached208: "Name only — not uploaded, stays on this device", disc208: "Iftopia answers from platform knowledge.", newChat: "New chat", history: "History", copy: "Copy", copied: "Copied", retry: "Retry", edit: "Edit", del: "Delete chat", stop: "Stop", untitled: "New chat", ctx: "Following on from that — ", voiceOn: "Listening… tap mic to stop", voiceOff: "Voice input is not supported in this browser", voiceErr: "Microphone permission was blocked — allow it and try again", listen: "Listen", listenStop: "Stop listening", open: "Open" },
  bn: { search208: "Chat খুঁজো", rename208: "Chat-এর নাম বদলাও", good208: "উপকারি", bad208: "উপকারি না", share208: "Chat share করো", attach208: "Proof file যোগ করো", attached208: "শুধু নাম — upload হয়নি, এই device-এই থাকে", disc208: "Iftopia platform knowledge থেকে উত্তর দেয়।", newChat: "নতুন chat", history: "History", copy: "Copy করো", copied: "Copy হয়েছে", retry: "আবার চেষ্টা", edit: "Edit করো", del: "Chat মুছে ফেলো", stop: "থামাও", untitled: "নতুন chat", ctx: "আগের কথার সূত্রে — ", voiceOn: "শুনতেছি… থামাতে mic চাপো", voiceOff: "এই browser-এ voice input চলবে না", voiceErr: "Microphone permission বন্ধ আছে — allow করে আবার চেষ্টা করো", listen: "শোনো", listenStop: "শোনা থামাও", open: "খোলো" },
  hi: { search208: "Chat खोजें", rename208: "Chat का नाम बदलें", good208: "उपयोगी", bad208: "उपयोगी नहीं", share208: "Chat share करें", attach208: "Proof file जोड़ें", attached208: "केवल नाम — upload नहीं हुआ, इसी device पर रहता है", disc208: "Iftopia platform knowledge से जवाब देता है।", newChat: "नई chat", history: "History", copy: "Copy करें", copied: "Copy हो गया", retry: "फिर कोशिश", edit: "Edit करें", del: "Chat मिटाएँ", stop: "रोकें", untitled: "नई chat", ctx: "पिछली बात से — ", voiceOn: "सुन रहा हूँ… रोकने के लिए mic दबाएँ", voiceOff: "इस browser में voice input नहीं चलेगा", voiceErr: "Microphone permission बंद है — allow करके फिर कोशिश करें", listen: "सुनें", listenStop: "सुनना रोकें", open: "खोलें" },
  ne: { search208: "Chat खोज्नुहोस्", rename208: "Chat को नाम बदल्नुहोस्", good208: "उपयोगी", bad208: "उपयोगी छैन", share208: "Chat share गर्नुहोस्", attach208: "Proof file थप्नुहोस्", attached208: "नाम मात्र — upload भएको छैन, यही device मा रहन्छ", disc208: "Iftopia platform knowledge बाट जवाफ दिन्छ।", newChat: "नयाँ chat", history: "History", copy: "Copy गर्नुहोस्", copied: "Copy भयो", retry: "फेरि प्रयास", edit: "Edit गर्नुहोस्", del: "Chat मेटाउनुहोस्", stop: "रोक्नुहोस्", untitled: "नयाँ chat", ctx: "अघिल्लो कुराबाट — ", voiceOn: "सुन्दैछु… रोक्न mic थिच्नुहोस्", voiceOff: "यो browser मा voice input चल्दैन", voiceErr: "Microphone permission बन्द छ — allow गरेर फेरि प्रयास गर्नुहोस्", listen: "सुन्नुहोस्", listenStop: "सुन्न रोक्नुहोस्", open: "खोल्नुहोस्" },
};
const ACTION206: Record<string, Record<Lang, string>> = {
  "/calculator": { en: "Open calculator", bn: "Calculator খোলো", hi: "Calculator खोलें", ne: "Calculator खोल्नुहोस्" },
  "/get-started": { en: "Get started", bn: "শুরু করো", hi: "शुरू करें", ne: "सुरु गर्नुहोस्" },
  "/dashboard/earnings": { en: "Open Earnings", bn: "Earnings খোলো", hi: "Earnings खोलें", ne: "Earnings खोल्नुहोस्" },
  "/dashboard/campaigns": { en: "Browse campaigns", bn: "Campaign দেখো", hi: "Campaign देखें", ne: "Campaign हेर्नुहोस्" },
  "/view-verification": { en: "How proof is checked", bn: "Proof কীভাবে check হয়", hi: "Proof कैसे check होता है", ne: "Proof कसरी check हुन्छ" },
  "/dashboard": { en: "Open dashboard", bn: "Dashboard খোলো", hi: "Dashboard खोलें", ne: "Dashboard खोल्नुहोस्" },
  "/privacy": { en: "Privacy policy", bn: "Privacy policy", hi: "Privacy policy", ne: "Privacy policy" },
  "/pricing": { en: "See pricing", bn: "Pricing দেখো", hi: "Pricing देखें", ne: "Pricing हेर्नुहोस्" },
  "/refund-policy": { en: "Earnings & Cancellations", bn: "আয় ও বাতিল", hi: "कमाई और रद्दीकरण", ne: "आम्दानी र रद्दीकरण" },
  "/dashboard/wallet": { en: "Open My Wallet", bn: "My Wallet খোলো", hi: "My Wallet खोलें", ne: "My Wallet खोल्नुहोस्" },
  "/dashboard/profile": { en: "Open Profile", bn: "Profile খোলো", hi: "Profile खोलें", ne: "Profile खोल्नुहोस्" },
  "/dashboard/applications": { en: "My Applications", bn: "My Applications", hi: "My Applications", ne: "My Applications" },
  "/dashboard/settings": { en: "Open Settings", bn: "Settings খোলো", hi: "Settings खोलें", ne: "Settings खोल्नुहोस्" },
  "/help": { en: "Open Help", bn: "Help খোলো", hi: "Help खोलें", ne: "Help खोल्नुहोस्" },
  "/dashboard/iftopia": { en: "Iftopia chat", bn: "Iftopia chat", hi: "Iftopia chat", ne: "Iftopia chat" },
  "/trust": { en: "Trust & safety", bn: "Trust ও safety", hi: "Trust और safety", ne: "Trust र safety" },
};
export function IftopiaChat({ full = false, onClose }: { full?: boolean; onClose?: () => void }) {
  const { t, lang } = useLang(); const { user } = useAuth();
  const chatKey232 = `${CHATS206}-${user?.uid ?? "guest"}`; // i232 next account never sees prior chats
  const L = L206[lang];
  const [q, setQ] = useState("");
  const [threads, setThreads] = useState<Thread206[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [typing, setTyping] = useState(false);
  const [copied206, setCopied206] = useState("");
  const [editing206, setEditing206] = useState<string | null>(null);
  const pathname = usePathname();
  const [reduce180, setReduce180] = useState(false);
  const timer206 = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortAiRef = useRef<AbortController | null>(null); // stop cancels the AI request
  const replySeqRef = useRef(0); // stale AI replies never land after Stop / New chat
  const msgsRef206 = useRef<HTMLDivElement | null>(null);
  const nearBottom303 = useRef(true); // don't yank the list while reading history
  const taRef206 = useRef<HTMLTextAreaElement | null>(null);
  const hydrated206 = useRef<string | null>(null); // i232 key that finished loading
  useEffect(() => { setReduce180(window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  const [video216, setVideo216] = useState<string | undefined>(undefined); // i216 lazy clip
  useEffect(() => { let live = true; import("@/lib/mascot-video216").then((m) => { if (live) setVideo216(m.IFTO179_VIDEO); }).catch(() => {}); return () => { live = false; }; }, []);
  // i206 Muse pattern: conversation history persists on this device,
  // reload resumes the last chat instead of clearing it.
  useEffect(() => {
    hydrated206.current = null;
    try {
      const raw = localStorage.getItem(chatKey232);
      const parsed = raw ? JSON.parse(raw) as Thread206[] : [];
      // i212: corrupt/old saved chats must never crash the page
      // (th.title.toLowerCase on a malformed thread = client error).
      const clean212 = (Array.isArray(parsed) ? parsed : []).filter((th) =>
        th && typeof th.id === "string" && typeof th.title === "string" && Array.isArray(th.msgs))
        .map((th) => ({ ...th, updated: Number(th.updated) || 0,
          msgs: th.msgs.filter((m) => m && typeof m.id === "string" && typeof m.text === "string" && (m.from === "me" || m.from === "mascot")) }))
        .slice(0, 30);
      setThreads(clean212); setActiveId(clean212.length ? clean212[0].id : null); // i232 account switch clears prior view
    } catch { setThreads([]); setActiveId(null); /* private mode: chat still works, just not saved */ }
    hydrated206.current = chatKey232;
  }, [chatKey232]);
  useEffect(() => {
    if (hydrated206.current !== chatKey232) return; // i232 mount save can never wipe saved history
    try { if (user && localStorage.getItem("bhuiyan-chat-sealed238") === user.uid) return; } catch {} // i238 delayed write after sign-out never recreates history
    try { localStorage.setItem(chatKey232, JSON.stringify(threads.slice(0, 30))); } catch { /* quota/private */ }
  }, [threads, chatKey232]);
  const active206 = threads.find((th) => th.id === activeId) || null;
  const msgs = active206 ? active206.msgs : [];
  // i303: scroll the message list inside the box (never the page), after
  // paint — but only when already near the bottom, or for your own message,
  // so reading older messages is never yanked away by an arriving answer.
  useEffect(() => {
    const el = msgsRef206.current; if (!el) return;
    if (!nearBottom303.current && msgs[msgs.length - 1]?.from !== "me") return;
    requestAnimationFrame(() => { el.scrollTop = el.scrollHeight; nearBottom303.current = true; });
  }, [msgs.length, typing, activeId]);
  useEffect(() => { // i206 multi-line composer auto-grows like Muse
    const ta = taRef206.current; if (!ta) return;
    ta.style.height = "auto"; ta.style.height = `${Math.min(ta.scrollHeight, 140)}px`;
  }, [q]);
  function patch206(id: string, fn: (th: Thread206) => Thread206) {
    setThreads((all) => all.map((th) => th.id === id ? fn(th) : th).sort((a, b) => b.updated - a.updated));
  }
  function answer206(s: string, prior: Msg206[]): Msg206 {
    const low = s.toLowerCase();
    // Answer in the language asked in (Bangla script / "in Bangla" etc.)
    const aLang: Lang = /[\u0980-\u09FF]/.test(s) || /\b(bangla|bengali)\b|বাংলা/.test(low) ? "bn"
      : /[\u0900-\u097F]/.test(s) ? (lang === "ne" ? "ne" : "hi") : lang;
    const hits = FAQ.filter((f) => f.keys.some((k) => low.includes(k))).slice(0, 2); // multi-part questions get both parts
    if (hits.length) return { id: `a${Date.now()}`, from: "mascot", text: hits.map((h) => h.a[aLang]).join("\n\n"), href: hits[0].href };
    const lastHref = [...prior].reverse().find((m) => m.href)?.href; // follow-up keeps prior context
    const ctxHit = lastHref ? FAQ.find((f) => f.href === lastHref) : undefined;
    if (ctxHit) return { id: `a${Date.now()}`, from: "mascot", text: L206[aLang].ctx + ctxHit.a[aLang], href: ctxHit.href };
    return { id: `a${Date.now()}`, from: "mascot", text: FALLBACK[aLang] };
  }
  function reply206(threadId: string, s: string, prior: Msg206[]) {
    setTyping(true);
    const seq = ++replySeqRef.current;
    const started = Date.now();
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    abortAiRef.current = ctrl;
    const timeout = ctrl ? setTimeout(() => ctrl.abort(), 25000) : null;
    (async () => {
      let msg: Msg206;
      try {
        // Real AI first (server route holds the key). Any failure —
        // not configured, offline, timeout, upstream error — falls back
        // to the existing keyword-FAQ answer below.
        const res = await fetch("/api/iftopia-ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: ctrl?.signal,
          body: JSON.stringify({
            message: s.slice(0, 2000),
            lang,
            history: prior.slice(-10).map((m) => ({ from: m.from, text: m.text.slice(0, 1000) })),
          }),
        });
        const data = (await res.json().catch(() => null)) as { ok?: boolean; text?: string } | null;
        if (!res.ok || !data?.ok || !data.text?.trim()) throw new Error("ai-unavailable");
        // Keep the FAQ's page shortcut button when the question matches one.
        msg = { id: `a${Date.now()}`, from: "mascot", text: data.text.trim(), href: answer206(s, prior).href };
      } catch {
        msg = answer206(s, prior);
      } finally {
        if (timeout) clearTimeout(timeout);
      }
      // Mino pattern: typing visible at least ~1100ms before the answer.
      const wait = Math.max(0, 1100 - (Date.now() - started));
      timer206.current = setTimeout(() => {
        if (replySeqRef.current !== seq) return; // stopped / new chat meanwhile
        patch206(threadId, (th) => ({ ...th, updated: Date.now(), msgs: [...th.msgs, msg] }));
        setTyping(false);
      }, wait);
    })();
  }
  function ask(text: string) {
    const s = text.trim(); if (!s || typing) return;
    let threadId = activeId;
    let prior = msgs;
    if (editing206 && active206) { // Muse edit-and-resend: branch from edited message
      const idx = active206.msgs.findIndex((m) => m.id === editing206);
      prior = idx >= 0 ? active206.msgs.slice(0, idx) : msgs;
      patch206(active206.id, (th) => ({ ...th, msgs: prior }));
      setEditing206(null);
    }
    if (!threadId || !threads.some((th) => th.id === threadId)) {
      threadId = `c${Date.now()}`;
      const th: Thread206 = { id: threadId, title: s.slice(0, 42), updated: Date.now(), msgs: [] };
      setThreads((all) => [th, ...all].slice(0, 30)); setActiveId(threadId); prior = [];
    }
    const userMsg: Msg206 = { id: `u${Date.now()}`, from: "me", text: s, attach208: attach208 || undefined }; setAttach208("");
    const tid = threadId;
    setThreads((all) => all.map((th) => th.id === tid
      ? { ...th, title: th.msgs.length ? th.title : s.slice(0, 42), updated: Date.now(), msgs: [...prior, userMsg] } : th)
      .sort((a, b) => b.updated - a.updated));
    setQ("");
    reply206(tid, s, prior);
  }
  function stop206() { replySeqRef.current++; abortAiRef.current?.abort(); if (timer206.current) clearTimeout(timer206.current); setTyping(false); if ("speechSynthesis" in window) window.speechSynthesis.cancel(); setSpeaking207(""); }
  function retry206(msgId: string) { // regenerate: replace this answer, keep the question
    if (!active206 || typing) return;
    const idx = active206.msgs.findIndex((m) => m.id === msgId);
    const qMsg = [...active206.msgs.slice(0, idx)].reverse().find((m) => m.from === "me");
    if (!qMsg) return;
    const prior = active206.msgs.slice(0, idx);
    patch206(active206.id, (th) => ({ ...th, msgs: prior }));
    reply206(active206.id, qMsg.text, prior.slice(0, -1));
  }
  async function copy206(m: Msg206) {
    let ok232 = false;
    try { await navigator.clipboard.writeText(m.text); ok232 = true; }
    catch {
      const ta = document.createElement("textarea"); ta.value = m.text; document.body.appendChild(ta);
      ta.select(); ok232 = document.execCommand("copy"); ta.remove();
    }
    if (!ok232) return; // i232 never claim Copied when copy failed
    setCopied206(m.id); setTimeout(() => setCopied206(""), 1600);
  }
  function feedback208(msgId: string, fb: "up" | "down") { if (!active206) return;
    patch206(active206.id, (th) => ({ ...th, msgs: th.msgs.map((x) => x.id === msgId ? { ...x, fb208: x.fb208 === fb ? undefined : fb } : x) })); }
  async function share208() { if (!active206) return;
    const text = active206.msgs.map((x) => `${x.from === "me" ? "Me" : "Iftopia"}: ${x.text}`).join("\n\n");
    try { if (navigator.share) { await navigator.share({ title: active206.title, text }); return; } throw new Error("no-share"); }
    catch { try { await navigator.clipboard.writeText(text); setCopied206("share208"); setTimeout(() => setCopied206(""), 1600); } catch { /* clipboard blocked */ } } }
  function newChat206() { stop206(); setActiveId(null); setQ(""); setEditing206(null); taRef206.current?.focus(); }
  function delete206(id: string) {
    setThreads((all) => all.filter((th) => th.id !== id));
    if (activeId === id) setActiveId(null);
  }
  const [listening194, setListening194] = useState(false);
  const [voiceNote207, setVoiceNote207] = useState("");
  const [speaking207, setSpeaking207] = useState("");
  const [search208, setSearch208] = useState("");
  const [renaming208, setRenaming208] = useState<string | null>(null);
  const [attach208, setAttach208] = useState("");
  const file208 = useRef<HTMLInputElement | null>(null);
  const recRef207 = useRef<{ stop: () => void } | null>(null);
  function voice194() { // i207 voice upgrade: toggle stop, final+interim
    // segments accumulated once (no duplication), unsupported/denied
    // browsers get a plain message instead of silent nothing.
    if (listening194) { recRef207.current?.stop(); return; }
    type Rec207 = { lang: string; interimResults: boolean; continuous: boolean;
      onresult: ((e: { resultIndex: number; results: { length: number; [i: number]: { isFinal: boolean; [j: number]: { transcript: string } } } }) => void) | null;
      onend: (() => void) | null; onerror: ((e: { error?: string }) => void) | null;
      start: () => void; stop: () => void };
    const w = window as unknown as { SpeechRecognition?: new () => Rec207; webkitSpeechRecognition?: new () => Rec207 };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) { setVoiceNote207(L.voiceOff); return; }
    const rec = new SR(); recRef207.current = rec;
    const base207 = q ? `${q.trimEnd()} ` : "";
    let final207 = "";
    rec.lang = lang === "bn" ? "bn-BD" : lang === "hi" ? "hi-IN" : lang === "ne" ? "ne-NP" : "en-US";
    rec.interimResults = true; rec.continuous = true;
    rec.onresult = (e) => {
      let interim207 = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const seg = e.results[i][0].transcript;
        if (e.results[i].isFinal) final207 += seg; else interim207 += seg;
      }
      setQ(base207 + final207 + interim207);
    };
    rec.onend = () => { setListening194(false); recRef207.current = null; };
    rec.onerror = (e) => { setListening194(false); recRef207.current = null;
      if (e.error !== "aborted" && e.error !== "no-speech") setVoiceNote207(L.voiceErr); };
    setVoiceNote207(""); setListening194(true);
    try { rec.start(); } catch { setListening194(false); setVoiceNote207(L.voiceErr); }
  }
  function listen207(m: Msg206) { // read the answer aloud, tap again to stop
    if (!("speechSynthesis" in window)) return;
    if (speaking207 === m.id) { window.speechSynthesis.cancel(); setSpeaking207(""); return; }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(m.text);
    u.lang = /[\u0980-\u09FF]/.test(m.text) ? "bn-BD" : /[\u0900-\u097F]/.test(m.text) ? (lang === "ne" ? "ne-NP" : "hi-IN") : "en-US";
    u.onend = () => setSpeaking207(""); u.onerror = () => setSpeaking207("");
    setSpeaking207(m.id); window.speechSynthesis.speak(u);
  }
  const chips = pathname?.startsWith("/dashboard") ? [t("chipHow56"), t("chip61"), t("chipTrust57")]
    : pathname?.startsWith("/campaigns") ? [t("chipApply55"), t("chipRate55")]
    : pathname?.startsWith("/creators") ? [t("chipRate55"), t("chipCompare54")]
    : pathname?.startsWith("/pricing") || pathname?.startsWith("/calculator") || pathname?.startsWith("/checkout") ? [t("chipAdvance"), t("chipFee")]
    : [t("chipHow56"), t("chipTrust57"), t("chip61")];
  const last206 = msgs[msgs.length - 1];
  const follow206 = last206?.from === "mascot" && !typing ? chips.slice(0, 3) : [];
  return (
    <section className={`mascot-chat mascot51 mascot54 ifto58 ifto59 ifto206${full ? " ifto58-full ifto206-full" : ""}`} aria-label={t("mascotChat")}>
      <header className="ifto64-head ifto303-head"><span className="ifto64-logo ifto180-logo ifto303-avatar"><img src={MASCOT_FINAL178} alt="" width={34} height={34} /></span>
        <span className="ifto303-id"><b>Iftopia AI</b><small><i className="ifto303-dot" aria-hidden />{lang === "bn" ? "Online · তোমার ভাষায় উত্তর দেয়" : lang === "hi" ? "Online · आपकी भाषा में जवाब" : lang === "ne" ? "Online · तपाईंको भाषामा जवाफ" : "Online · answers in your language"}</small></span>
        <span className="hdr-ifto-end"><span className="ai-pill-menu ifto64-ai">AI</span></span>
        {onClose && <button type="button" aria-label={lang === "bn" ? "বন্ধ করো" : lang === "hi" ? "बंद करें" : lang === "ne" ? "बन्द गर्नुहोस्" : "Close"} onClick={onClose}>✕</button>}</header>
      <div className="ifto206-wrap">
        {full && <aside className="ifto206-rail" aria-label={L.history}>
          <button type="button" className="ifto206-new" onClick={newChat206}><LineIcon name="plus206" size={16} />{L.newChat}</button>
          <label className="ifto208-search"><LineIcon name="search" size={14} /><input value={search208} onChange={(e) => setSearch208(e.target.value)} placeholder={L.search208} aria-label={L.search208} /></label>
          <div className="ifto206-threads">
            {threads.filter((th) => !search208.trim() || th.title.toLowerCase().includes(search208.trim().toLowerCase()) || th.msgs.some((x) => x.text.toLowerCase().includes(search208.trim().toLowerCase()))).map((th) => <div key={th.id} className={`ifto206-thread${th.id === activeId ? " on" : ""}`}>
              {renaming208 === th.id
                ? <input className="ifto208-rename" defaultValue={th.title} autoFocus aria-label={L.rename208}
                    onBlur={(e) => { const v = e.target.value.trim(); if (v) patch206(th.id, (x) => ({ ...x, title: v.slice(0, 60) })); setRenaming208(null); }}
                    onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); if (e.key === "Escape") setRenaming208(null); }} />
                : <button type="button" className="ifto206-thread-main" onClick={() => { stop206(); nearBottom303.current = true; setActiveId(th.id); }} aria-current={th.id === activeId ? "true" : undefined}>{th.title || L.untitled}</button>}
              <button type="button" className="ifto206-thread-del" aria-label={L.rename208} title={L.rename208} onClick={() => setRenaming208(th.id)}><LineIcon name="edit206" size={13} /></button>
              <button type="button" className="ifto206-thread-del" aria-label={L.del} title={L.del} onClick={() => delete206(th.id)}><LineIcon name="trash" size={14} /></button>
            </div>)}
          </div>
          {active206 && active206.msgs.length > 0 && <button type="button" className="ifto208-share" onClick={share208}><LineIcon name="share" size={14} />{copied206 === "share208" ? L.copied : L.share208}</button>}
        </aside>}
        <div className="ifto206-main">
          {msgs.length === 0 && <div className="ifto59-empty">
            <span className="ifto59-stage ifto180-stage">{reduce180 ? <img src={IFTO179_POSTER} alt="" width={190} height={190} /> : <MascotVideo300 src={video216} poster={IFTO179_POSTER} width={190} height={190} />}</span>
            <span className="ifto303-pill">Iftopia AI</span>
            <p>{t("hello58")}</p>
          </div>}
          <div className="mascot-msgs" ref={msgsRef206} onScroll={(e) => { const el = e.currentTarget; nearBottom303.current = el.scrollHeight - el.scrollTop - el.clientHeight < 120; }}>
            {msgs.map((m) => m.from === "me"
              ? <div key={m.id} className="ifto206-row me"><div className="mascot-msg me">{m.text}{m.attach208 && <small className="ifto208-attachchip">{m.attach208}</small>}</div>
                  <span className="ifto206-actions"><button type="button" aria-label={L.edit} title={L.edit} onClick={() => { setEditing206(m.id); setQ(m.text); taRef206.current?.focus(); }}><LineIcon name="edit206" size={14} /></button></span></div>
              : <div key={m.id} className="ifto206-row"><img className="ifto206-avatar" src={MASCOT_FINAL178} alt="" width={26} height={26} />
                  <div className="ifto206-answer"><div className="mascot-msg">{m.text}
                    {m.href && <Link className="ifto206-action" href={m.href}>{(ACTION206[m.href] || {})[lang] || L.open} →</Link>}</div>
                    <span className="ifto206-actions">
                      <button type="button" aria-label={copied206 === m.id ? L.copied : L.copy} title={copied206 === m.id ? L.copied : L.copy} onClick={() => copy206(m)}><LineIcon name={copied206 === m.id ? "check" : "copy206"} size={14} /></button>
                      <button type="button" aria-label={L.retry} title={L.retry} onClick={() => retry206(m.id)}><LineIcon name="refresh206" size={14} /></button>
                      <button type="button" aria-label={speaking207 === m.id ? L.listenStop : L.listen} title={speaking207 === m.id ? L.listenStop : L.listen} aria-pressed={speaking207 === m.id} onClick={() => listen207(m)}><LineIcon name={speaking207 === m.id ? "stop207" : "speaker207"} size={14} /></button>
                      <button type="button" className={m.fb208 === "up" ? "on208" : ""} aria-label={L.good208} title={L.good208} aria-pressed={m.fb208 === "up"} onClick={() => feedback208(m.id, "up")}><LineIcon name="thumb208" size={14} /></button>
                      <button type="button" className={m.fb208 === "down" ? "on208" : ""} aria-label={L.bad208} title={L.bad208} aria-pressed={m.fb208 === "down"} onClick={() => feedback208(m.id, "down")}><LineIcon name="thumbDown208" size={14} /></button>
                    </span></div></div>)}
            {typing && <div className="mascot-msg ifto194-typing" role="status" aria-label={lang === "bn" ? "Iftopia উত্তর টাইপ করতেছে" : lang === "hi" ? "Iftopia उत्तर टाइप कर रहा है" : lang === "ne" ? "Iftopia उत्तर टाइप गर्दैछ" : "Iftopia is typing"}><img src={MASCOT_FINAL178} alt="" width={26} height={26} /><span>{lang === "bn" ? "Iftopia উত্তর টাইপ করতেছে" : lang === "hi" ? "Iftopia उत्तर टाइप कर रहा है" : lang === "ne" ? "Iftopia उत्तर टाइप गर्दैछ" : "Iftopia is typing"}</span><span className="ifto194-dots" aria-hidden><i /><i /><i /></span></div>}
          </div>
          {msgs.length === 0 && <div className="mascot-chips ifto59-suggest">
            {chips.slice(0, 4).map((c) => <button key={c} type="button" onClick={() => ask(c)}>{c}</button>)}
          </div>}
          {follow206.length > 0 && <div className="mascot-chips ifto206-follow">
            {follow206.map((c) => <button key={c} type="button" onClick={() => ask(c)}>{c}</button>)}
          </div>}
          {attach208 && <p className="ifto208-attachnote">{attach208} — {L.attached208} <button type="button" aria-label={L.del} onClick={() => setAttach208("")}>✕</button></p>}
          {(listening194 || voiceNote207) && <p className="ifto207-voicenote" role="status">{listening194 ? L.voiceOn : voiceNote207}</p>}
          <form className="ifto58-composer ifto199-composer ifto206-composer ifto207-composer" onSubmit={(e) => { e.preventDefault(); ask(q); }}>
            <textarea ref={taRef206} value={q} rows={1} maxLength={2000}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(q); } }}
              placeholder={t("ask58")} aria-label={t("ask58")} />
            {q.length > 1600 && <small className="ifto206-count">{q.length}/2000</small>}
            <input ref={file208} type="file" accept="image/*,.pdf" hidden aria-label={L.attach208}
              onChange={(e) => { const f = e.target.files?.[0]; if (f) setAttach208(f.name); e.target.value = ""; }} />
            <button type="button" className="ifto208-clip" aria-label={L.attach208} title={L.attach208} onClick={() => file208.current?.click()}><LineIcon name="clip208" size={18} /></button>
            <button type="button" className={`ifto194-mic${listening194 ? " on" : ""}`} aria-label={lang === "bn" ? "ভয়েসে বলো" : lang === "hi" ? "वॉइस से बोलें" : lang === "ne" ? "भ्वाइसमा बोल्नुहोस्" : "Voice input"} aria-pressed={listening194} onClick={voice194}><LineIcon name="mic" size={20} /></button>
            {typing
              ? <button type="button" className="ifto194-send-on ifto206-stop" aria-label={L.stop} title={L.stop} onClick={stop206}><LineIcon name="stop207" size={15} /></button>
              : <button type="submit" className={q.trim() ? "ifto194-send-on" : "ifto194-send-off"} aria-label={t("mascotSend")} disabled={!q.trim()}><LineIcon name="send207" size={18} /></button>}
          </form>
          {full && <p className="ifto208-disc">{L.disc208}</p>}
        </div>
      </div>
    </section>
  );
}
export function MascotCoach() {
  const { t } = useLang();
  const pathname = usePathname();
  // i205  phone-এ floating mascot-এর পিছনে black box. Root cause:
  // alpha WebM (VP9) Safari/iOS-এ transparent হয় না, video element black
  // box হয়ে যায়. Fix: default transparent cutout image (কোনো box নেই,
  // সব phone-এ), live alpha video শুধু যেখানে সত্যিই transparent চলে
  // (Chrome/Android/desktop), Safari/iOS-এ কখনো না.
  const [live205, setLive205] = useState(false);
  const [nearFoot219, setNearFoot219] = useState(true); // i228 start hidden until corner checked, no overlap flash
  // i228 audit: avoid-zones were only footer/home+campaigns sections, so
  // PageHero intros (campaigns intro word, narrow view) and every other
  // public/dashboard page's bottom-right text/controls sat under the
  // floating mascot. Now the observer root is shrunk to the mascot's own
  // bottom-right corner box (104px) and watches intro/avoid zones plus
  // all main text and controls on every page; mascot hides only when
  // something actually enters its corner, and reappears in clear space.
  useEffect(() => {
    if (!("IntersectionObserver" in window)) { setNearFoot219(false); return; }
    const SEL228 = "footer,.page-hero,[data-avoid-mascot220],.cookie,.toasts,main h1,main h2,main h3,main p,main li,main td,main th,main label,main summary,main small,main strong,main b,main button,main a,main input,main select,main textarea,main [role='button']";
    let io: IntersectionObserver | null = null; const seen = new Set<Element>(); const watched = new Set<Element>();
    const build228 = () => {
      io?.disconnect(); seen.clear(); watched.clear();
      const top228 = Math.max(0, window.innerHeight - 104), left228 = Math.max(0, window.innerWidth - 104);
      io = new IntersectionObserver((es) => { es.forEach((e) => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); setNearFoot219(seen.size > 0); }, { rootMargin: `-${top228}px 0px 0px -${left228}px` });
      document.querySelectorAll(SEL228).forEach((el) => { if (!el.closest(".mascot-coach")) { watched.add(el); io!.observe(el); } });
      if (!watched.size) setNearFoot219(false);
    };
    build228();
    let t228 = 0; const rebuild228 = () => { window.clearTimeout(t228); t228 = window.setTimeout(build228, 120); };
    const mo228 = new MutationObserver(rebuild228); mo228.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("resize", rebuild228);
    return () => { window.clearTimeout(t228); mo228.disconnect(); window.removeEventListener("resize", rebuild228); io?.disconnect(); };
  }, [pathname]);
  useEffect(() => {
    const ua = navigator.userAgent;
    const ios205 = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const safari205 = /Safari/.test(ua) && !/Chrome|Chromium|CriOS|Edg|OPR/.test(ua);
    const reduce205 = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setLive205(!ios205 && !safari205 && !reduce205);
  }, []);
  const dense = pathname && /^\/(login|signup|report|terms|privacy|refund-policy|creator-rules|dashboard\/admin|dashboard\/messages|dashboard\/iftopia)/.test(pathname);
  if (dense) return null;
  // i187  floating mascot stays, click opens proper Iftopia tab
  // (like Wallet/Earnings/Orders), never a popup.
  return (
    <div className={`mascot-coach${nearFoot219 ? " mascot219-hide" : ""}`} aria-hidden={nearFoot219 || undefined}>
      <Link href="/dashboard/iftopia" className="ifto-float68 ifto180-float ifto187-float ifto194-float ifto205-float" aria-label={`${t("float68")}, AI`} title={t("float68")}>{live205
        ? <MascotVideo300 src={IFTO196_FLOAT} poster={MASCOT_FINAL178} width={42} height={42} />
        : <img src={MASCOT_FINAL178} alt="" aria-hidden width={42} height={42} />}<span className="ifto180-ai" aria-hidden>AI</span></Link>
    </div>
  );
}

/** Coach hint (Mino system): personality at help moments only, never dense grids. */
export function MascotHint({ textKey }: { textKey: string }) {
  const { t } = useLang();
  return <div className="mascot-hint"><img src={MASCOT_FINAL178} alt="" width={72} height={76} loading="lazy" /><p>{t(textKey)}</p></div>;
}
