// Original editorial content (iteration 3). bn + en.
export type Post = { slug: string; tag: string; titleEn: string; titleBn: string; titleHi?: string; titleNe?: string; descEn: string; descBn: string; read: string; date: string; author: string; hue: number; bodyEn: string[]; bodyBn: string[]; bodyHi?: string[]; bodyNe?: string[] };
export const posts: Post[] = [
  { slug:"how-logo-promotion-pays", tag:"Promoter Tips", hue:261, read:"5 min read", date:"2026-12-10", author:"Iftopia Team",
    titleEn:"How logo promotion actually pays: views, proof and payouts explained",
    titleBn:"লোগো প্রমোশনে আসলে কীভাবে পেমেন্ট হয়: ভিউ, প্রুফ ও পেআউট",
    descEn:"A plain-language guide for promoters earning from the videos they already post.",
    descBn:"যে ভিডিও আপনি এমনিতেই পোস্ট করেন, সেখান থেকে আয়ের সহজ গাইড।",
    bodyEn:["Logo promotion is simple: a brand's logo sits naturally inside your regular video — on a shirt, a shop board, a corner watermark, or a short mention. You do not change your content style; the logo sits in a small, visible space inside content your audience already loves.","Payment follows verified views. After posting, you submit the live link as proof. Views are checked from that link, and earnings are calculated per million verified views at the rate agreed before you start. Screenshots support the record, but the live post link is the main evidence.","How pay moves: Iftopia posts the campaign with its rate before you apply. After proof is checked and views are counted, earnings move from Pending to Available, then you request payout to bKash, Nagad or Binance from My Wallet.","To earn more: keep your profile complete, add real channel links, post consistently, and submit the live post link as proof on time. Verified promoters with honest average-view numbers are easier to pick."],
    bodyBn:["লোগো প্রমোশন সহজ: ব্র্যান্ডের লোগো আপনার নিয়মিত ভিডিওর ভেতরে স্বাভাবিকভাবে থাকে — শার্টে, দোকানের বোর্ডে, কোণায় ওয়াটারমার্কে বা ছোট মেনশনে। কনটেন্টের স্টাইল বদলাতে হয় না।","পেমেন্ট হয় ভেরিফায়েড ভিউ অনুযায়ী। পোস্টের পর লাইভ লিংক প্রুফ হিসেবে জমা দেন। সেই লিংক থেকে ভিউ যাচাই করে, শুরুর আগে ঠিক করা রেটে প্রতি মিলিয়ন ভিউ হিসাব হয়।","পেমেন্ট যেভাবে হয়: apply করার আগেই campaign-এ rate দেখা যায়। Proof ও counted views যাচাইয়ের পর আয় Pending থেকে Available হয়, তারপর My Wallet থেকে bKash, Nagad বা Binance-এ payout request করা যায়।","বেশি আয়ের জন্য প্রোফাইল সম্পূর্ণ রাখুন, আসল channel লিংক দিন, নিয়মিত পোস্ট করুন এবং সময়মতো live post link proof হিসেবে জমা দিন।"],
    titleHi:"लोगो प्रमोशन से कमाई कैसे होती है: व्यूज़, प्रूफ़ और पेमेंट", titleNe:"लोगो प्रमोसनबाट कमाइ कसरी हुन्छ: भ्यु, प्रमाण र भुक्तानी",
    bodyHi:["लोगो प्रमोशन आसान है: ब्रांड का लोगो आपके नियमित वीडियो में स्वाभाविक रूप से रहता है — शर्ट पर, दुकान के बोर्ड पर, कोने के वॉटरमार्क में या छोटे उल्लेख में। आपकी कंटेंट शैली बदलनी नहीं पड़ती।","भुगतान सत्यापित व्यूज़ पर होता है। पोस्ट के बाद लाइव लिंक प्रूफ़ के रूप में भेजें। उसी लिंक से व्यूज़ जाँचे जाते हैं और शुरुआत से पहले तय दर पर प्रति मिलियन व्यूज़ का हिसाब होता है।","भुगतान कैसे होता है: apply से पहले campaign में rate दिखता है। Proof और counted views जाँच के बाद कमाई Pending से Available होती है, फिर My Wallet से bKash, Nagad या Binance payout माँगा जा सकता है।","अधिक कमाई के लिए प्रोफ़ाइल पूरी रखें, असली channel लिंक दें, नियमित पोस्ट करें और समय पर live post link proof भेजें।"],
    bodyNe:["लोगो प्रमोसन सजिलो छ: ब्रान्डको लोगो तपाईंको नियमित भिडियोभित्र स्वाभाविक रूपमा रहन्छ — सर्टमा, पसलको बोर्डमा, कुनाको वाटरमार्कमा वा छोटो उल्लेखमा। तपाईंको सामग्री शैली बदल्नु पर्दैन।","भुक्तानी प्रमाणित भ्युका आधारमा हुन्छ। पोस्टपछि लाइभ लिङ्क प्रमाणका रूपमा पठाउनुहोस्। त्यही लिङ्कबाट भ्यु जाँचिन्छ र सुरु हुनुअघि तय भएको दरमा प्रति मिलियन भ्यु हिसाब हुन्छ।","भुक्तानी कसरी हुन्छ: apply अघि campaign मा rate देखिन्छ। Proof र counted views जाँचपछि कमाइ Pending बाट Available हुन्छ, त्यसपछि My Wallet बाट bKash, Nagad वा Binance payout माग्न सकिन्छ।","बढी कमाइका लागि प्रोफाइल पूरा राख्नुहोस्, वास्तविक channel लिङ्क दिनुहोस्, नियमित पोस्ट गर्नुहोस् र समयमै live post link proof पठाउनुहोस्।"] },
  { slug:"per-million-views-pricing", tag:"Campaigns", hue:285, read:"6 min read", date:"2026-12-08", author:"Iftopia Team",
    titleEn:"Per-million-views pricing: why flat fees are fading",
    titleBn:"প্রতি মিলিয়ন ভিউ প্রাইসিং: ফ্ল্যাট ফি কেন কমছে",
    descEn:"Earning from counted views instead of promises — how the model works for promoters.",
    descBn:"প্রতিশ্রুতির বদলে ভেরিফায়েড রিচের জন্য পেমেন্ট — বাজেট যেভাবে সুরক্ষিত থাকে।",
    bodyEn:["A flat fee pays the same whether a video gets 10,000 views or 2 million. Per-million-views pay ties earnings to counted views: Iftopia shows the rate on each campaign, the promoter posts, and earnings follow the views counted from the live post.","Use the earnings calculator to estimate any rate before you apply. A promoter with higher average views can earn more at the same per-million rate.","Earnings move Pending to Available after proof is checked and views are counted. If proof is rejected, the reason is shown so the promoter can fix or dispute it with evidence.","Start with one campaign that fits your channel. Check your counted views and earnings, then apply to more campaigns that fit."],
    bodyBn:["ফ্ল্যাট ফিতে ভিডিও ১০ হাজার ভিউ পাক বা ২০ লাখ, অর্থ একই। এই ঝুঁকির কারণেই ছোট ব্র্যান্ডরা দ্বিধা করে। প্রতি মিলিয়ন ভিউ প্রাইসিংয়ে রেট আগেই ঠিক থাকে, পেমেন্ট হয় আসল ভেরিফায়েড ভিউর জন্য।","কমিট করার আগে ভিউ ক্যালকুলেটরে যেকোনো রেটের হিসাব দেখুন। ক্রিয়েটরদের তুলনা করুন আনুমানিক প্রতি মিলিয়ন ভিউ খরচে।","হেল্ড পেমেন্ট সুরক্ষা পূর্ণ করে। লাইভ পোস্ট অনুমোদন না করা পর্যন্ত অগ্রিম অর্থ প্ল্যাটফর্মে থাকে।","ছোট করে শুরু করুন: এক ক্যাটাগরি, পাঁচ ক্রিয়েটর, এক মাস। তারপর যেটা কাজ করেছে সেটা বাড়ান।"] },
  { slug:"niches-cheapest-reach", tag:"Growth", hue:309, read:"7 min read", date:"2026-12-05", author:"Iftopia Team",
    titleEn:"Bangladeshi niches with strong organic reach right now",
    titleBn:"এই মুহূর্তে বাংলাদেশে শক্তিশালী অর্গানিক রিচের নিচগুলো",
    descEn:"Village lifestyle, comedy and food promoters can reach large organic audiences.",
    descBn:"গ্রামের জীবন, কমেডি ও খাবারের ক্রিয়েটররা দেন বিশাল অর্গানিক ভিউ।",
    bodyEn:["Reach is not priced evenly. Comedy shorts, village lifestyle and home cooking consistently pull large organic audiences in Bangladesh because they are shared inside family groups, not just watched once.","Local trust often beats national fame. A mid-size promoter whose audience knows the area can be a strong fit for a local campaign.","Check three numbers on your own channel before applying: average views (not only followers), posting consistency, and comment quality.","Demo data note: category counts on this site are sample data while real promoters onboard; the method above is what to use when judging your own channel fit."],
    bodyBn:["সব রিচের দাম এক নয়। কমেডি শর্টস, গ্রামের জীবন ও ঘরোয়া রান্না বড় অর্গানিক দর্শক টানে, কারণ এগুলো পরিবারের গ্রুপে শেয়ার হয়।","স্থানীয় পণ্যের জন্য জেলার আস্থা জাতীয় খ্যাতির চেয়ে বেশি কাজ করে।","হায়ার করার আগে তিনটি সংখ্যা দেখুন: গড় ভিউ, নিয়মিত পোস্ট, কমেন্টের মান।","নোট: সাইটের ক্যাটাগরি সংখ্যা এখন ডেমো ডেটা; তুলনার পদ্ধতিটাই আসল।"] },
  { slug:"get-verified-faster", tag:"Promoter Tips", hue:333, read:"4 min read", date:"2026-12-02", author:"Iftopia Team",
    titleEn:"Get verified faster: the profile checklist reviewers look for",
    titleBn:"দ্রুত ভেরিফায়েড হোন: রিভিউয়াররা যে চেকলিস্ট দেখেন",
    descEn:"Complete profiles with real channel links are easier to review.",
    descBn:"আসল পোর্টফোলিও লিংকসহ সম্পূর্ণ প্রোফাইল আগে অনুমোদন পায়।",
    bodyEn:["Verification, profile completion and public visibility are three separate states. You can be verified but still invisible if your profile is empty — complete every section.","Reviewers check: real Facebook, TikTok or YouTube links that match your name, recent posts, honest follower and average-view numbers, and a clear category.","Never buy followers or paste someone else's links. One mismatch delays approval more than a small audience ever will.","After approval your verified badge appears on your promoter profile."],
    bodyBn:["ভেরিফিকেশন, প্রোফাইল সম্পূর্ণতা ও পাবলিক দৃশ্যমানতা — তিনটি আলাদা অবস্থা। প্রোফাইল খালি থাকলে ভেরিফায়েড হয়েও অদৃশ্য থাকতে পারেন।","রিভিউয়াররা দেখেন: নামের সাথে মেলা আসল প্ল্যাটফর্ম লিংক, সাম্প্রতিক পোর্টফোলিও, সৎ ফলোয়ার ও গড় ভিউ, স্পষ্ট ক্যাটাগরি ও জেলা।","ফলোয়ার কেনা বা অন্যের লিংক দেওয়া যাবে না।","অনুমোদনের পর ব্যাজ আসে এবং ভেরিফায়েড-অনলি ফিল্টারে আপনি দেখা যান।"] },
  { slug:"choosing-creators-by-district", tag:"Campaigns", hue:357, read:"5 min read", date:"2026-11-28", author:"Iftopia Team",
    titleEn:"Local trust beats big numbers for promoters",
    titleBn:"জেলা অনুযায়ী ক্রিয়েটর বাছাই: স্থানীয় আস্থাই বড় সংখ্যার চেয়ে শক্তিশালী",
    descEn:"A 200K local promoter can be a stronger fit than a 2M national page.",
    descBn:"আপনার ক্রেতার জেলার ২০০K ক্রিয়েটর ২M জাতীয় পেজের চেয়ে বেশি বিক্রি আনতে পারে।",
    bodyEn:["People trust faces they recognise from their own area. Local promoters speak the local dialect and their comment sections reflect a real local audience.","Promoters: show your category and channel links clearly so campaigns that fit your audience can find you.","Iftopia posts each campaign; promoters whose audience fits the brief apply and place the logo inside their regular content.","Submit each live link as proof so counted views and earnings stay clear per campaign."],
    bodyBn:["মানুষ নিজের এলাকার চেনা মুখ থেকে কেনে। জেলার ক্রিয়েটর স্থানীয় ভাষায় কথা বলেন, একই বাজারে যান।","ডিরেক্টরিতে আগে জেলা, তারপর ক্যাটাগরি ফিল্টার করুন। সার্চ সেভ করে রাখলে নতুন স্থানীয় ক্রিয়েটর এলে জানতে পারবেন।","বহু জেলায় লঞ্চ হলে এক জাতীয় পেজের বদলে জেলাপ্রতি একজন ক্রিয়েটর নিন।","প্রতিটি লাইভ লিংক আলাদা ট্র্যাক করুন — কোন জেলা বিক্রি আনে সেটা জানুন।"] },
  { slug:"held-payments-explained", tag:"Platform", hue:21, read:"3 min read", date:"2026-11-25", author:"Iftopia Team",
    titleEn:"Pending to Available, explained in one minute",
    titleBn:"Pending থেকে Available: এক মিনিটে বুঝুন",
    descEn:"How earnings move from proof and counted views to payout.",
    descBn:"কাজ ডেলিভারি ও অনুমোদন না হওয়া পর্যন্ত অর্থ যেভাবে নিরাপদ থাকে।",
    bodyEn:["Campaign posted: Iftopia posts the campaign with its rate. Apply: promoters apply. Live: the post goes up and the link is submitted as proof.","Views counted: views are checked from the live link. Available: earnings move Pending to Available and payout can be requested to bKash, Nagad or Binance from My Wallet.","If proof is rejected, the reason is shown. If there is a dispute, the promoter raises it from the order or support with evidence.","Payout is requested inside My Wallet so the amount, method and status stay recorded."],
    bodyBn:["ফান্ডেড: ব্র্যান্ড অগ্রিম জমা দেয়, প্ল্যাটফর্ম ধরে রাখে। ড্রাফট: ক্রিয়েটর প্রস্তুতি নেন। লাইভ: পোস্ট ওঠে, লিংক প্রুফ হিসেবে জমা হয়।","ভিউ ভেরিফায়েড: লাইভ লিংক থেকে ভিউ যাচাই। রিলিজড: অনুমোদনের পর অর্থ ওয়ালেটে যায়, bKash/Nagad/Binance-এ তোলা যায়।","কাজ শুরু না হলে রিফান্ড পলিসি অনুযায়ী অর্থ ফেরত। বিরোধ হলে অর্ডার রুমে দুই পক্ষের প্রমাণ দেখে সিদ্ধান্ত হয়।","প্ল্যাটফর্মের বাইরে কখনো পেমেন্ট নয় — সুরক্ষা শুধু ভেতরে।"] },
];

export type HelpArticle = { slug: string; cat: string; titleEn: string; titleBn: string; bodyEn: string[]; bodyBn: string[] };
export const helpArticles: HelpArticle[] = [
  { slug:"create-account", cat:"Getting Started", titleEn:"Create your promoter account", titleBn:"Promoter অ্যাকাউন্ট তৈরি",
    bodyEn:["Sign up as a promoter with your Facebook, TikTok or YouTube channel. Companies do not open accounts here — Iftopia posts every campaign.","After signup, add your username, category, channel links and languages so campaigns can match you."],
    bodyBn:["Facebook, TikTok বা YouTube চ্যানেল নিয়ে promoter হিসেবে সাইন আপ করুন। কোম্পানি এখানে অ্যাকাউন্ট খোলে না — সব campaign Iftopia পোস্ট করে।","সাইন আপের পর ইউজারনেম, ক্যাটাগরি, চ্যানেল লিংক ও ভাষা যোগ করুন।"] },
  { slug:"verification", cat:"Getting Started", titleEn:"How verification works", titleBn:"ভেরিফিকেশন যেভাবে কাজ করে",
    bodyEn:["Submit your completed profile for review. Admin checks your platform links and portfolio, then approves with a badge and an email + in-app notification.","Verification, completion percentage and public visibility are separate: finish every profile section to become publicly visible."],
    bodyBn:["সম্পূর্ণ প্রোফাইল রিভিউতে জমা দিন। অ্যাডমিন লিংক ও পোর্টফোলিও যাচাই করে ব্যাজ দেন, ইমেইল ও নোটিফিকেশন যায়।","ভেরিফিকেশন, সম্পূর্ণতা ও দৃশ্যমানতা আলাদা — সব অংশ পূরণ করলেই পাবলিক দেখা যায়।"] },
  { slug:"apply-campaign", cat:"For Promoters", titleEn:"Apply to a campaign", titleBn:"ক্যাম্পেইনে আবেদন",
    bodyEn:["Open a campaign, check eligibility, then apply with your platform link, expected views, quote and delivery date. Track status in My Applications.","Apply only to campaigns you can truly deliver. Missed deadlines lower your rating."],
    bodyBn:["ক্যাম্পেইন খুলে যোগ্যতা দেখে প্ল্যাটফর্ম লিংক, প্রত্যাশিত ভিউ, দাম ও ডেলিভারি তারিখ দিয়ে আবেদন করুন।","যে কাজ সত্যিই পারবেন শুধু সেটাতেই আবেদন করুন।"] },
  { slug:"create-campaign", cat:"Campaigns", titleEn:"How campaigns are posted", titleBn:"Campaign কীভাবে পোস্ট হয়",
    bodyEn:["Companies contact Iftopia personally and Iftopia posts each campaign with its rate in dollars per million counted views.","Read the brief before applying: logo placement, seconds on screen, do/don't list and how views are verified."],
    bodyBn:["কোম্পানি সরাসরি Iftopia-র সঙ্গে যোগাযোগ করে, Iftopia প্রতি campaign ডলারে প্রতি মিলিয়ন counted view রেটসহ পোস্ট করে।","Apply করার আগে brief পড়ুন: লোগো placement, স্ক্রিনে সেকেন্ড, করণীয়/বর্জনীয় ও view যাচাই।"] },
  { slug:"payouts", cat:"Payments & Payouts", titleEn:"Wallet, earnings and withdrawals", titleBn:"ওয়ালেট, আয় ও উত্তোলন",
    bodyEn:["Earnings move Pending → Available in Earnings. Request payout from My Wallet to bKash, Nagad or Binance; the exact amount is shown before you confirm.","A failed payout returns to Available so you can request again. No fee or minimum is promised here — anything that applies is shown on the request screen first."],
    bodyBn:["আয় Earnings-এ Pending → Available হয়। My Wallet থেকে bKash, Nagad বা Binance-এ payout request করুন; confirm-এর আগে exact amount দেখা যায়।","Payout fail হলে amount Available-এ ফিরে আসে। এখানে কোনো fee/minimum-এর প্রতিশ্রুতি নেই — প্রযোজ্য কিছু থাকলে request screen-এ আগেই দেখানো হয়।"] },
  { slug:"disputes", cat:"Trust & Safety", titleEn:"Report a problem or open a dispute", titleBn:"সমস্যা জানানো বা বিরোধ",
    bodyEn:["Use the order room first — most issues resolve with the live link and a clear message. If not, open a support ticket from your dashboard with the order reference.","Request payout inside My Wallet so amount, method and status stay recorded."],
    bodyBn:["আগে অর্ডার রুমে কথা বলুন। না মিটলে ড্যাশবোর্ড থেকে অর্ডার রেফারেন্সসহ সাপোর্ট টিকিট খুলুন।","প্ল্যাটফর্মের বাইরে পেমেন্ট করলে সুরক্ষা থাকে না।"] },
  { slug:"account-settings", cat:"Account Settings", titleEn:"Password, notifications and account deletion", titleBn:"পাসওয়ার্ড, নোটিফিকেশন ও অ্যাকাউন্ট মুছা",
    bodyEn:["Reset your password from the login page. Manage notification channels in Settings.","Account deletion is requested from Settings; finish or cancel ongoing orders first."],
    bodyBn:["লগইন পেজ থেকে পাসওয়ার্ড রিসেট করুন। নোটিফিকেশন সেটিংসে বদলান।","অ্যাকাউন্ট মুছতে সেটিংস থেকে অনুরোধ করুন; চলমান অর্ডার আগে শেষ/বাতিল করুন।"] },
];

// Iteration 12: Hindi + Nepali bodies for every help article and the
// remaining blog posts (flagship already had hi/ne). Merged below so the
// original bn/en entries stay untouched.
const helpHiNe: Record<string, { titleHi: string; titleNe: string; bodyHi: string[]; bodyNe: string[] }> = {
  "create-account": {
    titleHi: "Promoter खाता बनाएँ", titleNe: "Promoter खाता बनाउनुहोस्",
    bodyHi: ["Facebook, TikTok या YouTube चैनल के साथ promoter साइन अप करें। कंपनियाँ यहाँ खाता नहीं खोलतीं — हर campaign Iftopia पोस्ट करता है।", "साइन अप के बाद यूज़रनेम, श्रेणी, चैनल लिंक और भाषाएँ जोड़ें।"],
    bodyNe: ["Facebook, TikTok वा YouTube च्यानलसहित promoter साइन अप गर्नुहोस्। कम्पनीले यहाँ खाता खोल्दैन — हरेक campaign Iftopia पोस्ट गर्छ।", "साइन अपपछि युजरनेम, श्रेणी, च्यानल लिङ्क र भाषाहरू थप्नुहोस्।"] },
  "verification": {
    titleHi: "सत्यापन कैसे काम करता है", titleNe: "प्रमाणीकरण कसरी काम गर्छ",
    bodyHi: ["पूरी प्रोफ़ाइल समीक्षा के लिए भेजें। एडमिन आपके प्लेटफ़ॉर्म लिंक और पोर्टफ़ोलियो जाँचकर बैज देता है; ईमेल और इन-ऐप सूचना जाती है।", "सत्यापन, पूर्णता प्रतिशत और सार्वजनिक दृश्यता अलग-अलग हैं: सार्वजनिक दिखने के लिए हर हिस्सा पूरा करें।"],
    bodyNe: ["पूरा प्रोफाइल समीक्षाका लागि पठाउनुहोस्। एडमिनले तपाईंका प्लेटफर्म लिङ्क र पोर्टफोलियो जाँचेर ब्याज दिन्छ; इमेल र इन-एप सूचना जान्छ।", "प्रमाणीकरण, पूर्णता प्रतिशत र सार्वजनिक दृश्यता फरक हुन्: सार्वजनिक देखिन हरेक भाग पूरा गर्नुहोस्।"] },
  "apply-campaign": {
    titleHi: "कैंपेन में आवेदन करें", titleNe: "क्याम्पेनमा आवेदन गर्नुहोस्",
    bodyHi: ["कैंपेन खोलें, पात्रता देखें, फिर प्लेटफ़ॉर्म लिंक, अपेक्षित व्यूज़, दाम और डिलीवरी तिथि के साथ आवेदन करें। स्थिति My Applications में देखें।", "सिर्फ़ उन्हीं कैंपेन में आवेदन करें जो सच में डिलीवर कर सकें। देरी से रेटिंग घटती है।"],
    bodyNe: ["क्याम्पेन खोल्नुहोस्, योग्यता हेर्नुहोस्, त्यसपछि प्लेटफर्म लिङ्क, अपेक्षित भ्यु, मूल्य र डेलिभरी मितिसहित आवेदन गर्नुहोस्। अवस्था My Applications मा हेर्नुहोस्।", "साँचै डेलिभरी गर्न सक्ने क्याम्पेनमा मात्र आवेदन गर्नुहोस्। ढिलाइले रेटिङ घटाउँछ।"] },
  "create-campaign": {
    titleHi: "Campaign कैसे पोस्ट होते हैं", titleNe: "Campaign कसरी पोस्ट हुन्छ",
    bodyHi: ["कंपनियाँ Iftopia से सीधे संपर्क करती हैं और Iftopia हर campaign डॉलर प्रति मिलियन counted views दर के साथ पोस्ट करता है।", "Apply से पहले brief पढ़ें: लोगो placement, स्क्रीन सेकंड, करें/न करें और views सत्यापन।"],
    bodyNe: ["कम्पनीले Iftopia सँग सिधै सम्पर्क गर्छ र Iftopia हरेक campaign डलर प्रति मिलियन counted views दरसहित पोस्ट गर्छ।", "Apply अघि brief पढ्नुहोस्: लोगो placement, स्क्रिन सेकेन्ड, गर्ने/नगर्ने र views प्रमाणीकरण।"] },
  "payouts": {
    titleHi: "वॉलेट, कमाई और निकासी", titleNe: "वालेट, कमाइ र झिकाइ",
    bodyHi: ["कमाई Earnings में Pending → Available होती है। My Wallet से bKash, Nagad या Binance payout माँगें; confirm से पहले exact amount दिखता है।", "असफल payout Available में लौटता है। यहाँ कोई fee/minimum वादा नहीं — जो लागू हो वह request screen पर पहले दिखता है।"],
    bodyNe: ["कमाइ Earnings मा Pending → Available हुन्छ। My Wallet बाट bKash, Nagad वा Binance payout माग्नुहोस्; confirm अघि exact amount देखिन्छ।", "असफल payout Available मा फर्कन्छ। यहाँ कुनै fee/minimum वाचा छैन — लागू हुने कुरा request screen मा पहिले देखिन्छ।"] },
  "disputes": {
    titleHi: "समस्या बताएँ या विवाद खोलें", titleNe: "समस्या बताउनुहोस् वा विवाद खोल्नुहोस्",
    bodyHi: ["पहले ऑर्डर रूम इस्तेमाल करें — ज़्यादातर मामले लाइव लिंक और स्पष्ट संदेश से सुलझते हैं। न सुलझे तो डैशबोर्ड से ऑर्डर संदर्भ सहित सहायता टिकट खोलें।", "प्लेटफ़ॉर्म के बाहर भुगतान रखी-राशि प्रक्रिया और उसकी विवाद समीक्षा से बाहर है।"],
    bodyNe: ["पहिले अर्डर रुम प्रयोग गर्नुहोस् — धेरैजसो मामिला लाइभ लिङ्क र स्पष्ट सन्देशले मिल्छ। नमिले ड्यासबोर्डबाट अर्डर सन्दर्भसहित सहायता टिकट खोल्नुहोस्।", "प्लेटफर्मबाहिरको भुक्तानी राखिएको-रकम प्रक्रिया र त्यसको विवाद समीक्षाबाहिर छ।"] },
  "account-settings": {
    titleHi: "पासवर्ड, सूचनाएँ और खाता हटाना", titleNe: "पासवर्ड, सूचना र खाता मेटाइ",
    bodyHi: ["लॉगिन पेज से पासवर्ड रीसेट करें। सूचना चैनल Settings में बदलें।", "खाता हटाना Settings से माँगा जाता है; पहले चल रहे ऑर्डर पूरे या रद्द करें।"],
    bodyNe: ["लग इन पेजबाट पासवर्ड रिसेट गर्नुहोस्। सूचना च्यानल Settings मा बदल्नुहोस्।", "खाता मेटाइ Settings बाट मागिन्छ; पहिले चलिरहेका अर्डर पूरा वा रद्द गर्नुहोस्।"] },
};
export type HelpArticleFull = HelpArticle & { titleHi?: string; titleNe?: string; bodyHi?: string[]; bodyNe?: string[] };
for (const a of helpArticles as HelpArticleFull[]) Object.assign(a, helpHiNe[a.slug] ?? {});

const blogHiNe: Record<string, { titleHi: string; titleNe: string; bodyHi: string[]; bodyNe: string[] }> = {
  "per-million-views-pricing": {
    titleHi: "प्रति मिलियन व्यूज़ मूल्य: ब्रांड फ़्लैट फ़ीस से क्यों हट रहे हैं", titleNe: "प्रति मिलियन भ्यु मूल्य: ब्रान्डहरू फ्ल्याट शुल्कबाट किन हट्दैछन्",
    bodyHi: ["फ़्लैट फ़ीस में वीडियो को 10,000 व्यूज़ मिलें या 20 लाख, पैसा वही। प्रति मिलियन व्यूज़ कमाई में दर campaign पर पहले दिखती है और कमाई लाइव पोस्ट से गिने व्यूज़ पर होती है।", "Apply से पहले earnings calculator में कोई भी दर आज़माएँ।", "कमाई proof और counted views जाँच के बाद Pending से Available होती है। Proof reject हो तो कारण दिखता है।", "अपने channel से मेल खाते एक campaign से शुरू करें, फिर और campaign में apply करें।"],
    bodyNe: ["फ्ल्याट शुल्कमा भिडियोले १०,००० भ्यु पाओस् वा २० लाख, पैसा उही। प्रति मिलियन भ्यु कमाइमा दर campaign मा पहिले देखिन्छ र कमाइ लाइभ पोस्टबाट गनिएको भ्युमा हुन्छ।", "Apply अघि earnings calculator मा जुनसुकै दर जाँच्नुहोस्।", "कमाइ proof र counted views जाँचपछि Pending बाट Available हुन्छ। Proof reject भए कारण देखिन्छ।", "आफ्नो channel सँग मिल्ने एउटा campaign बाट सुरु गर्नुहोस्, त्यसपछि अरू campaign मा apply गर्नुहोस्।"] },
  "niches-cheapest-reach": {
    titleHi: "बांग्लादेश में इस समय मज़बूत ऑर्गैनिक पहुँच वाले नीश", titleNe: "बङ्गलादेशमा अहिले बलियो अर्गानिक पहुँच भएका क्षेत्र",
    bodyHi: ["पहुँच बराबर नहीं होती। कॉमेडी शॉर्ट्स, गाँव की ज़िंदगी और घर का खाना बड़ा ऑर्गैनिक दर्शक खींचते हैं, क्योंकि ये परिवार के ग्रुप में साझा होते हैं।", "स्थानीय भरोसा राष्ट्रीय प्रसिद्धि से ज़्यादा काम कर सकता है।", "Apply से पहले अपने channel की तीन संख्याएँ देखें: औसत व्यूज़, नियमित पोस्ट और कमेंट की गुणवत्ता।", "नोट: साइट पर श्रेणी संख्याएँ अभी डेमो डेटा हैं।"],
    bodyNe: ["पहुँच बराबर हुँदैन। कमेडी सर्ट्स, गाउँको जीवन र घरको खानाले ठूलो अर्गानिक दर्शक तान्छ, किनकि यी परिवार समूहमा साझा हुन्छन्।", "स्थानीय विश्वास राष्ट्रिय प्रसिद्धिभन्दा बढी काम गर्न सक्छ।", "Apply अघि आफ्नो channel का तीन सङ्ख्या हेर्नुहोस्: औसत भ्यु, नियमित पोस्ट र कमेन्टको गुणस्तर।", "नोट: साइटका श्रेणी सङ्ख्या अहिले डेमो डेटा हुन्।"] },
  "get-verified-faster": {
    titleHi: "जल्दी सत्यापित हों: समीक्षक जो चेकलिस्ट देखते हैं", titleNe: "छिटो प्रमाणित हुनुहोस्: समीक्षकले हेर्ने चेकलिस्ट",
    bodyHi: ["सत्यापन, प्रोफ़ाइल पूर्णता और सार्वजनिक दृश्यता तीन अलग स्थितियाँ हैं। प्रोफ़ाइल खाली हो तो सत्यापित होकर भी अदृश्य रह सकते हैं — हर हिस्सा पूरा करें।", "समीक्षक देखते हैं: नाम से मिलते असली Facebook, TikTok या YouTube लिंक, हाल के पोस्ट, ईमानदार फ़ॉलोअर व औसत-व्यूज़ संख्याएँ, और स्पष्ट श्रेणी।", "फ़ॉलोअर कभी न ख़रीदें, किसी और के लिंक न डालें।", "स्वीकृति के बाद verified बैज promoter profile पर आता है।"],
    bodyNe: ["प्रमाणीकरण, प्रोफाइल पूर्णता र सार्वजनिक दृश्यता तीन फरक अवस्था हुन्। प्रोफाइल खाली भए प्रमाणित भएर पनि अदृश्य रहन सकिन्छ — हरेक भाग पूरा गर्नुहोस्।", "समीक्षक हेर्छन्: नामसँग मिल्ने वास्तविक Facebook, TikTok वा YouTube लिङ्क, हालका पोस्ट, इमानदार फलोअर र औसत-भ्यु सङ्ख्या, र स्पष्ट श्रेणी।", "फलोअर कहिल्यै नकिन्नुहोस्, अरूका लिङ्क नराख्नुहोस्।", "स्वीकृतिपछि verified ब्याज promoter profile मा आउँछ।"] },
  "choosing-creators-by-district": {
    titleHi: "स्थानीय भरोसा बड़ी संख्याओं से मज़बूत", titleNe: "स्थानीय विश्वास ठूला सङ्ख्याभन्दा बलियो",
    bodyHi: ["लोग अपने इलाके के पहचाने चेहरे पर भरोसा करते हैं। स्थानीय promoter स्थानीय बोली बोलते हैं और उनके कमेंट में असली स्थानीय दर्शक होते हैं।", "Promoter अपनी श्रेणी और channel लिंक स्पष्ट दिखाएँ ताकि मेल खाते campaign मिल सकें।", "Iftopia हर campaign पोस्ट करता है; मेल खाते promoter apply करके अपने नियमित content में लोगो लगाते हैं।", "हर लाइव लिंक proof के रूप में भेजें ताकि counted views और कमाई स्पष्ट रहे।"],
    bodyNe: ["मानिस आफ्नै क्षेत्रका चिनिएका अनुहारमा विश्वास गर्छन्। स्थानीय promoter स्थानीय बोली बोल्छन् र तिनका कमेन्टमा वास्तविक स्थानीय दर्शक हुन्छन्।", "Promoter ले आफ्नो श्रेणी र channel लिङ्क स्पष्ट देखाउनुहोस् ताकि मिल्ने campaign भेटिन सकून्।", "Iftopia हरेक campaign पोस्ट गर्छ; मिल्ने promoter apply गरेर आफ्नो नियमित content मा लोगो राख्छन्।", "हरेक लाइभ लिङ्क proof का रूपमा पठाउनुहोस् ताकि counted views र कमाइ स्पष्ट रहोस्।"] },
  "held-payments-explained": {
    titleHi: "Pending से Available: एक मिनट में समझें", titleNe: "Pending बाट Available: एक मिनेटमा बुझ्नुहोस्",
    bodyHi: ["Campaign पोस्ट: Iftopia दर के साथ campaign पोस्ट करता है। Apply: promoter apply करते हैं। लाइव: पोस्ट उठता है, लिंक proof के रूप में जमा होता है।", "व्यूज़ गिने जाते हैं: लाइव लिंक से व्यूज़ जाँचे जाते हैं। Available: कमाई Pending से Available होती है और My Wallet से bKash, Nagad या Binance payout माँगा जा सकता है।", "Proof reject हो तो कारण दिखता है। विवाद हो तो promoter order या support से प्रमाण सहित उठाता है।", "Payout My Wallet के अंदर माँगें ताकि amount, तरीका और स्थिति दर्ज रहे।"],
    bodyNe: ["Campaign पोस्ट: Iftopia दरसहित campaign पोस्ट गर्छ। Apply: promoter apply गर्छन्। लाइभ: पोस्ट उठ्छ, लिङ्क proof का रूपमा जम्मा हुन्छ।", "भ्यु गनिन्छ: लाइभ लिङ्कबाट भ्यु जाँचिन्छ। Available: कमाइ Pending बाट Available हुन्छ र My Wallet बाट bKash, Nagad वा Binance payout माग्न सकिन्छ।", "Proof reject भए कारण देखिन्छ। विवाद भए promoter ले order वा support बाट प्रमाणसहित उठाउँछ।", "Payout My Wallet भित्र माग्नुहोस् ताकि amount, तरिका र अवस्था दर्ज रहोस्।"] },
};
for (const p of posts) Object.assign(p, blogHiNe[p.slug] ?? {});
