"use client";
import Link from "next/link";
import { use, useEffect, useState , useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { campaignMaxCap, campaignRate, slotsRemaining, campaignDeadlineLabel, campaignDeadlineDays, type Campaign } from "@/lib/data";
import { fetchCampaign, submitApplicationDoc, fetchMyApplications , todayDhaka314 } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { DemoBadge, ShareButtons, toast } from "@/components/widgets";
import { RightsMatrix, ReportBlock } from "@/components/proof";
import { CampaignLifecycle } from "@/components/lifecycle";
import { AssetPackView } from "@/components/control";
import { briefVersion, campaignStage, stageAcceptsApplications } from "@/lib/lifecycle";
import { campaignDeadline402 } from "@/lib/deadline402"; // i402 delivery cap agrees with lifecycle
import { MatchHonestyPanel } from "@/components/ops18";
import { useLang, type Lang } from "@/lib/i18n";
import { LineIcon } from "@/components/line-icon";
import { Modal76, Skeleton76 } from "@/components/inner76";


// i273 campaign detail main strings localised en/bn/hi/ne (was English-only
// requirements/brief/eligibility/apply form); sample stays visibly disabled.
const CATKEY273: Record<string, string> = { "Comedy & Entertainment": "catComedy63", "Beauty & Fashion": "catBeauty63", "Food & Cooking": "catFood63", "Tech & Gadgets": "catTech63", "Sports & Fitness": "catSports63", "Education": "catEdu63", "Village & Lifestyle": "catVillage63", "Business & Finance": "catBiz63", "Music & Dance": "catMusic63" };

// i402 select-only apply (owner 2026-12-19): tap ranges + pitch chips, no free writing.
const AUD402 = ["Under 10K","10K–50K","50K–100K","100K–500K","500K–1M","1M+"];
const AVG402: [string, number][] = [["Under 5K",3000],["5K–20K",12500],["20K–50K",35000],["50K–100K",75000],["100K–500K",300000],["500K–1M",750000],["1M+",1000000]];
const CHIP402: Record<string, Record<Lang,string>> = {
  logoEvery:{en:"Logo in every video",bn:"প্রতিটা ভিডিওতে logo",hi:"हर video में logo",ne:"हरेक video मा logo"},
  pinned:{en:"Logo + pinned comment",bn:"Logo + pinned comment",hi:"Logo + pinned comment",ne:"Logo + pinned comment"},
  mention:{en:"Name mention in video",bn:"ভিডিওতে নাম বলে mention",hi:"Video में नाम लेकर mention",ne:"Video मा नाम लिएर mention"},
  daily:{en:"I upload daily",bn:"প্রতিদিন upload করি",hi:"रोज़ upload करता हूँ",ne:"दैनिक upload गर्छु"},
  weekly3:{en:"3+ videos a week",bn:"সপ্তাহে 3+ ভিডিও",hi:"हफ़्ते में 3+ video",ne:"हप्तामा 3+ video"},
};
const SEL402: Record<Lang,{aud:string;avg:string;pitch:string;need:string}> = {
  en:{aud:"My audience",avg:"Average views per video",pitch:"Your pitch — tap to choose",need:"Tap to choose your audience, average views and at least one pitch option, add your profile link and delivery date."},
  bn:{aud:"আমার audience",avg:"প্রতি ভিডিওতে গড় views",pitch:"আপনার pitch — tap করে বাছুন",need:"Audience, গড় views আর অন্তত একটা pitch option tap করে বাছুন, profile link ও delivery date দিন।"},
  hi:{aud:"मेरा audience",avg:"प्रति video औसत views",pitch:"आपकी pitch — tap करके चुनें",need:"Audience, औसत views और कम से कम एक pitch option tap करके चुनें, profile link और delivery date दें।"},
  ne:{aud:"मेरो audience",avg:"प्रति video औसत views",pitch:"तपाईंको pitch — tap गरेर छान्नुहोस्",need:"Audience, औसत views र कम्तीमा एउटा pitch option tap गरेर छान्नुहोस्, profile link र delivery date दिनुहोस्।"},
};
const L273: Record<Lang, Record<string, string>> = {
  en: { notFound: "Campaign not found", all: "All campaigns", closed: "This campaign is closed — applications are no longer accepted.", browseOpen: "Browse open campaigns →", orSave: "or save a search to be alerted about similar ones.",
    needed: "promoters needed", reqPublic: "Public account in this category", reqProof: "Logo visible in frame — proof is the live post link; a screenshot only supports it, never replaces it", reqPay: "Payment in US dollars ($) per 1M counted views",
    guide1: "Place the logo inside your regular content, in your own style", guide2: "No competitor logo in the same video, no bought views",
    aboutTail: "campaign posted by Iftopia. Promoters apply, work, submit proof and get paid in dollars.",
    totalBudget: "Total budget", slotsFilled: "Slots filled", briefH: "Structured brief", eligH: "Eligibility checklist",
    elig1: "Public account in this category", elig2: "Complete profile with real channel links helps review — selection is confirmed per campaign, and applying does not reserve a slot",
    elig3: "Able to post within the campaign window and submit the live link", elig4: "No competitor logo in the same video",
    applyH: "Apply to this campaign", sampleSub295: "Preview the apply form below.", pitch: "Your pitch", pitchPh: "My audience, average views, how I will place the logo…", plink: "Platform profile link", views: "Expected views", ddate: "Delivery date",
    eligOk: "I meet the eligibility checklist, this is my own account, and I understand a slot is not reserved until selected and confirmed.",
    closedBtn: "Campaign closed", submitting: "Submitting…", myApps: "My Work →",
    bLogo: "Logo file", bLogoV: "Logo preview below — the final logo file is supplied after selection", bPlace: "Placement", bPlaceV: "Upper-left, below the top bar (vertical video); top corner (landscape). Never bottom or right side — app buttons and captions cover it. About 20% of video width (vertical), 12-15% (landscape), never covering faces or subtitles",
    bSec: "Seconds on screen", bSecV: "Full video — first frame to last frame, same position", bMen: "Mention", bMenV: "One natural verbal mention where the campaign brief asks for it",
    bDo: "Do", bDoV: "Place inside regular content · keep your own style · submit live link same day", bDont: "Don't", bDontV: "No forced ad break · no competitor logos in same video · no bought views",
    bVer: "Verification method", bVerV: "Views checked from the live post link; a screenshot of the logo in frame only supports it",
    errSample: "This is a sample campaign — applications open when a real campaign is posted.", errElig: "Confirm the eligibility checklist first — it protects your application from instant rejection.",
    errDupDevice: "You already applied to this campaign on this device — one application per promoter per campaign.",
    errDup: "You already applied to this campaign — one application per promoter per campaign. Track it in My Work.",
    errSave: "Could not save to the server. Your draft stays here — please retry after login.", errSuspended: "⛔ Your account is suspended, so you cannot apply to campaigns right now. Contact support if you think this is a mistake.", errDenied: "Application could not be submitted — your account may be suspended or this campaign may have closed. Check My Work or contact support.", doneDemo: "Application saved in demo preview. Log in to submit for real.", toastOk: "Application submitted successfully!" },
  bn: { notFound: "Campaign পাওয়া যায়নি", all: "সব campaign", closed: "এই campaign বন্ধ — আর application নেওয়া হচ্ছে না।", browseOpen: "খোলা campaign দেখুন →", orSave: "অথবা একই রকম campaign-এর alert পেতে search save করুন।",
    needed: "জন promoter দরকার", reqPublic: "এই category-তে public account", reqProof: "Frame-এ logo দেখা যাবে — proof হলো live post link; screenshot শুধু support করে, কখনো replace করে না", reqPay: "প্রতি 1M counted views-এ US dollar ($)-এ payment",
    guide1: "Regular content-এর ভিতরে নিজের style-এ logo বসান", guide2: "একই video-তে competitor logo নয়, কেনা views নয়",
    aboutTail: "Iftopia-র পোস্ট করা campaign। Promoter-রা আবেদন করে, কাজ করে, proof জমা দেয় আর dollar-এ payment পায়।",
    totalBudget: "মোট budget", slotsFilled: "Slot পূর্ণ", briefH: "Structured brief", eligH: "Eligibility checklist",
    elig1: "এই category-তে public account", elig2: "আসল channel link সহ complete profile review-তে সাহায্য করে — selection প্রতি campaign-এ confirm হয়, আবেদন করলেই slot reserve হয় না",
    elig3: "Campaign window-এর মধ্যে post করে live link জমা দিতে পারবেন", elig4: "একই video-তে competitor logo নয়",
    applyH: "এই campaign-এ আবেদন করুন", sampleSub295: "নিচে আবেদনের form preview দেখুন।", pitch: "আপনার pitch", pitchPh: "আমার audience, গড় views, কীভাবে logo বসাব…", plink: "Platform profile link", views: "প্রত্যাশিত views", ddate: "Delivery date",
    eligOk: "আমি eligibility checklist পূরণ করি, এটি আমার নিজের account, আর আমি বুঝি selected ও confirmed না হওয়া পর্যন্ত slot reserve হয় না।",
    closedBtn: "Campaign বন্ধ", submitting: "জমা হচ্ছে…", myApps: "আমার আবেদন →",
    bLogo: "Logo file", bLogoV: "নিচে logo preview — final logo file selection-এর পর দেওয়া হবে", bPlace: "Placement", bPlaceV: "উপরের বামদিকে, top bar-এর নিচে (vertical video); উপরের corner (landscape)। নিচে বা ডানদিকে নয় — app button ও caption ঢেকে দেয়। প্রস্থের প্রায় 20% (vertical), 12-15% (landscape), মুখ বা subtitle ঢাকবে না",
    bSec: "Screen-এ seconds", bSecV: "পুরো video — প্রথম frame থেকে শেষ frame, একই জায়গায়", bMen: "Mention", bMenV: "Campaign brief চাইলে একবার natural verbal mention",
    bDo: "করুন", bDoV: "Regular content-এর ভিতরে বসান · নিজের style রাখুন · একই দিনে live link জমা দিন", bDont: "করবেন না", bDontV: "জোর করে ad break নয় · একই video-তে competitor logo নয় · কেনা views নয়",
    bVer: "Verification পদ্ধতি", bVerV: "Live post link থেকে views যাচাই; frame-এ logo-র screenshot শুধু support করে",
    errSample: "এটি নমুনা campaign — আসল campaign post হলে application খুলবে।", errElig: "আগে eligibility checklist confirm করুন — এটি আপনার আবেদনকে instant rejection থেকে বাঁচায়।",
    errDupDevice: "আপনি এই device থেকে এই campaign-এ ইতিমধ্যে আবেদন করেছেন — প্রতি promoter প্রতি campaign-এ একটি আবেদন।",
    errDup: "আপনি এই campaign-এ ইতিমধ্যে আবেদন করেছেন — প্রতি promoter প্রতি campaign-এ একটি আবেদন। আমার আবেদনে track করুন।",
    errSave: "Server-এ save হয়নি। আপনার draft এখানেই আছে — login-এর পর আবার চেষ্টা করুন।", errSuspended: "⛔ আপনার account suspended, তাই এখন campaign-এ apply করতে পারবেন না। ভুল মনে হলে support-এ যোগাযোগ করুন।", errDenied: "Application জমা হয়নি — account suspended থাকতে পারে অথবা campaign বন্ধ হয়ে গেছে। My Work দেখুন বা support-এ যোগাযোগ করুন।", doneDemo: "Demo preview-তে আবেদন save হয়েছে। আসলে জমা দিতে login করুন।", toastOk: "আবেদন সফলভাবে জমা হয়েছে!" },
  hi: { notFound: "Campaign नहीं मिला", all: "सभी campaign", closed: "यह campaign बंद है — अब application नहीं लिए जा रहे।", browseOpen: "खुले campaign देखें →", orSave: "या मिलते-जुलते campaign के alert के लिए search save करें।",
    needed: "promoter चाहिए", reqPublic: "इस category में public account", reqProof: "Frame में logo दिखे — proof live post link है; screenshot केवल support करता है, कभी replace नहीं करता", reqPay: "प्रति 1M counted views पर US dollar ($) में payment",
    guide1: "Regular content के अंदर अपने style में logo लगाएँ", guide2: "एक ही video में competitor logo नहीं, खरीदे views नहीं",
    aboutTail: "Iftopia का पोस्ट किया campaign। Promoter आवेदन करते हैं, काम करते हैं, proof देते हैं और dollar में payment पाते हैं।",
    totalBudget: "कुल budget", slotsFilled: "Slot भरे", briefH: "Structured brief", eligH: "Eligibility checklist",
    elig1: "इस category में public account", elig2: "असली channel link वाला complete profile review में मदद करता है — selection हर campaign में confirm होता है, आवेदन से slot reserve नहीं होता",
    elig3: "Campaign window में post करके live link दे सकें", elig4: "एक ही video में competitor logo नहीं",
    applyH: "इस campaign में आवेदन करें", sampleSub295: "नीचे आवेदन form का preview देखें।", pitch: "आपकी pitch", pitchPh: "मेरा audience, औसत views, logo कैसे लगाऊँगा…", plink: "Platform profile link", views: "अपेक्षित views", ddate: "Delivery date",
    eligOk: "मैं eligibility checklist पूरी करता हूँ, यह मेरा अपना account है, और मैं समझता हूँ कि selected व confirmed होने तक slot reserve नहीं होता।",
    closedBtn: "Campaign बंद", submitting: "जमा हो रहा है…", myApps: "मेरे आवेदन →",
    bLogo: "Logo file", bLogoV: "नीचे logo preview — final logo file selection के बाद दिया जाएगा", bPlace: "Placement", bPlaceV: "ऊपर बाईं ओर, top bar के नीचे (vertical video); ऊपर का corner (landscape)। नीचे या दाईं ओर नहीं — app button और caption ढक देते हैं। चौड़ाई का लगभग 20% (vertical), 12-15% (landscape), चेहरा या subtitle न ढके",
    bSec: "Screen पर seconds", bSecV: "पूरी video — पहले frame से आखिरी frame तक, एक ही जगह", bMen: "Mention", bMenV: "Campaign brief माँगे तो एक natural verbal mention",
    bDo: "करें", bDoV: "Regular content के अंदर लगाएँ · अपना style रखें · उसी दिन live link दें", bDont: "न करें", bDontV: "ज़बरदस्ती ad break नहीं · एक ही video में competitor logo नहीं · खरीदे views नहीं",
    bVer: "Verification तरीका", bVerV: "Live post link से views जाँच; frame में logo का screenshot केवल support करता है",
    errSample: "यह नमूना campaign है — असली campaign post होने पर application खुलेगा।", errElig: "पहले eligibility checklist confirm करें — यह आपके आवेदन को instant rejection से बचाता है।",
    errDupDevice: "आप इस device से इस campaign में पहले ही आवेदन कर चुके हैं — प्रति promoter प्रति campaign एक आवेदन।",
    errDup: "आप इस campaign में पहले ही आवेदन कर चुके हैं — प्रति promoter प्रति campaign एक आवेदन। मेरे आवेदन में track करें।",
    errSave: "Server पर save नहीं हुआ। आपका draft यहीं है — login के बाद फिर कोशिश करें।", errSuspended: "⛔ आपका account suspended है, इसलिए अभी campaign में apply नहीं कर सकते। ग़लती लगे तो support से संपर्क करें।", errDenied: "Application जमा नहीं हुआ — account suspended हो सकता है या campaign बंद हो गया है। My Work देखें या support से संपर्क करें।", doneDemo: "Demo preview में आवेदन save हुआ। असली जमा के लिए login करें।", toastOk: "आवेदन सफलतापूर्वक जमा हुआ!" },
  ne: { notFound: "Campaign भेटिएन", all: "सबै campaign", closed: "यो campaign बन्द छ — अब application लिइँदैन।", browseOpen: "खुला campaign हेर्नुहोस् →", orSave: "वा उस्तै campaign को alert का लागि search save गर्नुहोस्।",
    needed: "promoter चाहिन्छ", reqPublic: "यस category मा public account", reqProof: "Frame मा logo देखियोस् — proof live post link हो; screenshot ले support मात्र गर्छ, कहिल्यै replace गर्दैन", reqPay: "प्रति 1M counted views मा US dollar ($) मा payment",
    guide1: "Regular content भित्र आफ्नै style मा logo राख्नुहोस्", guide2: "एउटै video मा competitor logo होइन, किनेका views होइन",
    aboutTail: "Iftopia ले पोस्ट गरेको campaign। Promoter ले आवेदन गर्छन्, काम गर्छन्, proof दिन्छन् र dollar मा payment पाउँछन्।",
    totalBudget: "कुल budget", slotsFilled: "Slot भरिए", briefH: "Structured brief", eligH: "Eligibility checklist",
    elig1: "यस category मा public account", elig2: "वास्तविक channel link सहित complete profile ले review मा मद्दत गर्छ — selection हरेक campaign मा confirm हुन्छ, आवेदन गर्दैमा slot reserve हुँदैन",
    elig3: "Campaign window भित्र post गरेर live link दिन सक्ने", elig4: "एउटै video मा competitor logo होइन",
    applyH: "यस campaign मा आवेदन गर्नुहोस्", sampleSub295: "तल आवेदन form को preview हेर्नुहोस्।", pitch: "तपाईंको pitch", pitchPh: "मेरो audience, औसत views, logo कसरी राख्छु…", plink: "Platform profile link", views: "अपेक्षित views", ddate: "Delivery date",
    eligOk: "म eligibility checklist पूरा गर्छु, यो मेरो आफ्नै account हो, र selected व confirmed नभएसम्म slot reserve हुँदैन भन्ने बुझ्छु।",
    closedBtn: "Campaign बन्द", submitting: "पेश हुँदैछ…", myApps: "मेरा आवेदनहरू →",
    bLogo: "Logo file", bLogoV: "तल logo preview — final logo file selection पछि दिइनेछ", bPlace: "Placement", bPlaceV: "माथि बायाँतिर, top bar मुनि (vertical video); माथिको corner (landscape)। तल वा दायाँतिर होइन — app button र caption ले ढाक्छ। चौडाइको लगभग 20% (vertical), 12-15% (landscape), अनुहार वा subtitle नढाक्ने",
    bSec: "Screen मा seconds", bSecV: "पूरै video — पहिलो frame देखि अन्तिम frame सम्म, एउटै ठाउँमा", bMen: "Mention", bMenV: "Campaign brief ले मागेमा एक natural verbal mention",
    bDo: "गर्नुहोस्", bDoV: "Regular content भित्र राख्नुहोस् · आफ्नै style राख्नुहोस् · त्यही दिन live link दिनुहोस्", bDont: "नगर्नुहोस्", bDontV: "जबरजस्ती ad break होइन · एउटै video मा competitor logo होइन · किनेका views होइन",
    bVer: "Verification तरिका", bVerV: "Live post link बाट views जाँच; frame मा logo को screenshot ले support मात्र गर्छ",
    errSample: "यो नमुना campaign हो — वास्तविक campaign post भएपछि application खुल्नेछ।", errElig: "पहिले eligibility checklist confirm गर्नुहोस् — यसले तपाईंको आवेदनलाई instant rejection बाट बचाउँछ।",
    errDupDevice: "तपाईंले यस device बाट यस campaign मा पहिले नै आवेदन गर्नुभएको छ — प्रति promoter प्रति campaign एउटा आवेदन।",
    errDup: "तपाईंले यस campaign मा पहिले नै आवेदन गर्नुभएको छ — प्रति promoter प्रति campaign एउटा आवेदन। मेरा आवेदनहरूमा track गर्नुहोस्।",
    errSave: "Server मा save भएन। तपाईंको draft यहीँ छ — login पछि फेरि प्रयास गर्नुहोस्।", errSuspended: "⛔ तपाईंको account suspended छ, त्यसैले अहिले campaign मा apply गर्न सक्नुहुन्न। गल्ती लागे support मा सम्पर्क गर्नुहोस्।", errDenied: "Application पेश भएन — account suspended हुन सक्छ वा campaign बन्द भएको हुन सक्छ। My Work हेर्नुहोस् वा support मा सम्पर्क गर्नुहोस्।", doneDemo: "Demo preview मा आवेदन save भयो। वास्तविक पेशका लागि login गर्नुहोस्।", toastOk: "आवेदन सफलतापूर्वक पेश भयो!" },
};
export default function CampaignDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter(); const pathname355 = usePathname(); const applyOnly355 = !!pathname355?.endsWith("/apply"); const { user, demo, loading: authLoading400 } = useAuth(); const { t, lang } = useLang(); const l = L273[lang];
  const [c, setC] = useState<Campaign | null>(null); const [live, setLive] = useState(false); const [loading, setLoading] = useState(true); const [loadErr398, setLoadErr398] = useState(false); const [retry398, setRetry398] = useState(0);
  const [f, setF] = useState({ audience: "", avgViews: "", chips: [] as string[], price: "", platform: "Facebook", platformLink: "", deliveryDate: "" });
  const [done, setDone] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const [claim400, setClaim400] = useState<Record<string, string> | null>(null); // i400 guest draft claim consent
  const [owner401, setOwner401] = useState<string | null>(user?.uid ?? null);
  const uidRef402 = useRef<string | null>(user?.uid ?? null); uidRef402.current = user?.uid ?? null; // overnight-local async apply result applies only to the account that submitted
  if (owner401 !== (user?.uid ?? null)) { setOwner401(user?.uid ?? null); setF({ audience: "", avgViews: "", chips: [] as string[], price: "", platform: "Facebook", platformLink: "", deliveryDate: "" }); setDone(""); setErr(""); setClaim400(null); setBusy(false); } // overnight-local busy never carries across accounts // i401 uid switch blanks in render, before restore/autosave effects can cross-write drafts
  const draftKey400 = user ? `bhuiyan-apply-draft314:user:${user.uid}:${id}` : `bhuiyan-apply-draft314:guest:${id}`; // i400 account-scoped drafts
  useEffect(() => { if (authLoading400) return; // overnight-local each draft parsed in own try: one corrupt key never kills the other
    const parse402 = (k: string) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch { try { localStorage.removeItem(k); } catch {} return null; } };
    const own = parse402(draftKey400);
    const guest = parse402(`bhuiyan-apply-draft314:guest:${id}`) || parse402("bhuiyan-apply-draft314:" + id);
    try {
    const applyDraft400 = (d: any) => { if (d && typeof d === "object") setF((v) => ({ ...v, audience: AUD402.includes(String(d.audience)) ? String(d.audience) : "", avgViews: AVG402.some(([x]) => x === String(d.avgViews)) ? String(d.avgViews) : "", chips: Array.isArray(d.chips) ? d.chips.filter((x: any) => String(x) in CHIP402) : [], platform: ["Facebook","TikTok","YouTube"].includes(String(d.platform)) ? String(d.platform) : v.platform, platformLink: String(d.platformLink || ""), deliveryDate: String(d.deliveryDate || "") })); }; // i402 legacy free-text draft pitch/views dropped, never guessed into chips
    const guestHas401 = guest && typeof guest === "object" && [guest.audience, guest.avgViews, Array.isArray(guest.chips) && guest.chips.length ? "chips" : "", guest.platform !== "Facebook" ? guest.platform : "", guest.platformLink, guest.deliveryDate].some((v) => String(v || "").trim()); // i401m claim detection all 4+ fields
    if (own && typeof own === "object") { applyDraft400(own); if (user && guestHas401) setClaim400(guest); } // i401 guest draft never silently deleted when account draft exists; consent chooses
    else if (user && guestHas401) setClaim400(guest);
    else if (!user && guest) applyDraft400(guest);
  } catch {} }, [id, user?.uid, authLoading400]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (authLoading400) return; try { if (f.audience || f.avgViews || f.chips.length || f.platformLink || f.deliveryDate || f.platform !== "Facebook") localStorage.setItem(draftKey400, JSON.stringify(f)); else localStorage.removeItem(draftKey400); } catch {} }, [f, draftKey400, authLoading400]); // overnight-local clearing all fields deletes draft, never resurrects
  useEffect(() => { if (done && user) try { localStorage.removeItem(draftKey400); } catch {} }, [done, draftKey400, user]); // overnight-local only real signed-in submit clears own draft; demo preview + unclaimed guest draft survive
  const [confirmOpen, setConfirmOpen] = useState(false); const [applied, setApplied] = useState(false); const [appliedErr401, setAppliedErr401] = useState(false);
  useEffect(() => { setApplied(false); setConfirmOpen(false); setAppliedErr401(false); }, [user?.uid, id]); // i401 applied/confirm never carry across accounts
  useEffect(() => { // i262 signed-in server state is authoritative: rejected/withdrawn can reapply, device mark never overrides it
    if (user) { let alive402 = true; fetchMyApplications(user.uid).then((mine) => { if (!alive402) return; setApplied(mine.some((a) => a.campaignId === id && !/withdraw|reject|declin/i.test(a.status))); setAppliedErr401(false); }).catch(() => { if (alive402) setAppliedErr401(true); }); return () => { alive402 = false; }; } // overnight-local stale account fetch never overwrites next account // i401 already-applied check failure is visible, never silent duplicate risk
    try { const wd230 = JSON.parse(localStorage.getItem("bhuiyan-withdrawn98") || "[]") as string[];
      if ((JSON.parse(localStorage.getItem("bhuiyan-applied") || "[]") as string[]).includes(id) && !wd230.includes(id)) setApplied(true); } catch {} }, [id, user]);
  useEffect(() => { setLoading(true); fetchCampaign(id).then(({ item, live, error398 }) => { setC(item); setLive(live); setLoadErr398(!!error398); }).catch(() => setLoadErr398(true)).finally(() => setLoading(false)); }, [id, retry398]);
  if (loading) return <div className="wrap" style={{ padding: 24 }} role="status" aria-busy="true" aria-label="Loading"><Skeleton76 rows={3} /></div>;
  if (!c) return <div className="wrap empty" role={loadErr398 ? "alert" : undefined}><h1>{loadErr398 ? t("loadErr98") : id.startsWith("sample-") ? l.errSample : l.notFound}</h1><div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap"}}>{loadErr398 && <button type="button" className="btn btn-purple" onClick={() => setRetry398((x)=>x+1)}>{t("retry97")}</button>}<Link className="btn btn-ghost" href="/campaigns">{l.all}</Link></div></div>; // i314 sample detail never dead-ends as not found
  const perCreator = campaignMaxCap(c);
  const stage = campaignStage(c); const expired = !stageAcceptsApplications(stage);
  const dlP402 = campaignDeadline402(c); const dlIso402 = dlP402.kind === "date" ? dlP402.iso : ""; // i402 one deadline truth for delivery cap
  const slotsLeft = slotsRemaining(c); const sample221 = id.startsWith("demo-") || id.startsWith("sample-"); // i314 sample-* detail labelled Sample, apply disabled
  const pct = Math.min(100, Math.round(((c.selected ?? 0) / Math.max(1, c.creatorsNeeded)) * 100));
  async function apply(e: React.FormEvent) {
    e.preventDefault(); if (busy) return; setErr(""); // i397 double-tap guard
    // i311 full validation inside submit (Enter key bypasses button checks)
    const views311 = AVG402.find(([x]) => x === f.avgViews)?.[1] ?? 0; // i402 range midpoint estimate only
    const pitch402 = `Audience ${f.audience} · Average views ${f.avgViews} · ${f.chips.map((k) => CHIP402[k]?.en || k).join(" · ")}`; // i402 structured summary in existing pitch field: works under deployed rules, admin/My Work readable
    const today311 = todayDhaka314(); // i399 Dhaka calendar date
    if (!AUD402.includes(f.audience) || !views311 || !f.chips.length || f.chips.some((k) => !(k in CHIP402))
      || !/^https:\/\/\S+\.\S+$/.test(f.platformLink.trim())
      || !/^\d{4}-\d{2}-\d{2}$/.test(f.deliveryDate) || f.deliveryDate < today311
      || (dlIso402 && f.deliveryDate > dlIso402)) {
      setErr(SEL402[lang].need); setConfirmOpen(false); return;
    }
    if (id.startsWith("demo-")) { setErr(l.errSample); return; } // i217 demo never accepts applications
    if (!user) try { const doneIds = JSON.parse(localStorage.getItem("bhuiyan-applied") || "[]") as string[]; // i262 device pre-check only signed-out; signed-in server decides duplicate/reapply
      const wd230 = JSON.parse(localStorage.getItem("bhuiyan-withdrawn98") || "[]") as string[];
      if (doneIds.includes(id) && !wd230.includes(id)) { setErr(l.errDupDevice); return; } } catch {}
    if (!user && !demo) { router.push(`/signup?next=${encodeURIComponent(applyOnly355 ? `/campaigns/${id}/apply` : `/campaigns/${id}`)}`); return; } // i395 guest returns to Apply, draft kept
    setBusy(true);
    const forUid402 = user?.uid ?? null; const still402 = () => uidRef402.current === forUid402; // overnight-local account switch mid-submit: server result stands, UI/navigation never lands on next account
    try {
      if (user) {
        const mine = await fetchMyApplications(user.uid);
        if (!still402()) return;
        if (mine.some((a) => a.campaignId === id && !/withdraw|reject|declin/i.test(a.status))) {
          setErr(l.errDup);
          setApplied(true); setConfirmOpen(false); return;
        }
        const appId = await submitApplicationDoc(user.uid, {
          campaignId: id, campaignTitle: c!.title, pitch: pitch402, audience402: f.audience, avgViews402: f.avgViews, pitchChips402: f.chips, // i236 promoter-only
          price: 0, platformLink: f.platformLink.trim(), // i273 rate is campaign-set, never promoter-declared; profile link actually stored
          expectedViews: views311, deliveryDate: f.deliveryDate, platform: f.platform, briefVersion: briefVersion(c!),
        });
        if (!still402()) return; // overnight-local submitted for A, never show/route as B
        setDone(`${l.toastOk} (ref ${appId.slice(0, 8)}).`);
      } else setDone(l.doneDemo);
      try { const d = JSON.parse(localStorage.getItem("bhuiyan-applied") || "[]") as string[]; localStorage.setItem("bhuiyan-applied", JSON.stringify([...new Set([...d, id])]));
        const wd230 = JSON.parse(localStorage.getItem("bhuiyan-withdrawn98") || "[]") as string[]; localStorage.setItem("bhuiyan-withdrawn98", JSON.stringify(wd230.filter((x) => x !== id))); } catch {} // i230 fresh application clears withdrawn mark
      setApplied(true); setConfirmOpen(false); window.dispatchEvent(new Event("iftopia-form-saved402")); router.push("/dashboard/my-work?view=applications"); // i354 success -> My Applications, no toast
    } catch (e) { // i315 clear reason, never a bare save failure for known states
      if (!still402()) return; // overnight-local A's submit error never shown to B
      const msg315 = (e as Error)?.message || "";
      const code315 = String((e as { code?: string })?.code || "");
      setErr(msg315 === "account-suspended315" ? l.errSuspended
        : msg315 === "duplicate-application" ? l.errDup
        : msg315 === "kill-switch-applies324" ? "Applications are paused right now — please try again later."
        : ["campaign-not-open", "campaign-deadline-passed", "campaign-deadline-invalid", "campaign-not-found"].includes(msg315) ? l.closed
        : code315.includes("permission-denied") ? l.errDenied
        : l.errSave);
      setConfirmOpen(false);
    }
    finally { setBusy(false); }
  }
  const brief: [string, string][] = [
    [l.bLogo, l.bLogoV], [l.bPlace, l.bPlaceV], [l.bSec, l.bSecV], [l.bMen, l.bMenV],
    [l.bDo, l.bDoV], [l.bDont, l.bDontV], [l.bVer, l.bVerV],
  ];
  return (
    <div className={`wrap profile-grid ${applyOnly355 ? "apply355" : "details355"}`}>
      <div>
        <Link href="/campaigns" className="camp76-back"><LineIcon name="back" size={17} />{t("backCampaigns76")}</Link>
        <div className="camp76-card">
        <span className={sample221 ? "badge gray camp221-sample" : "badge green"}>{sample221 ? ({ en: "Sample campaign", bn: "নমুনা campaign", hi: "नमूना campaign", ne: "नमुना campaign" }[lang] ?? "Sample campaign") : t("active74")}</span>{/* i402 sample never wears Active */}{" "}
        <span className="chip">{t(CATKEY273[c.category] ?? c.category)}</span>{" "}
        {!sample221 && (c.funded ? <span className="badge green">{t("advanceHeld")}</span> : <span className="badge amber">{t("fundingProgress")}</span>)}{" "}
        <DemoBadge live={live} />
        <h1 style={{ fontSize: "clamp(28px,4vw,36px)", margin: "14px 0 8px" }}>{c.title}</h1>
        {expired&&<div className="err" role="status" style={{margin:"14px 0"}}>⌛ {l.closed} <Link href="/campaigns" style={{fontWeight:800}}>{l.browseOpen}</Link> {l.orSave}</div>}
        {!sample221 && <div style={{ margin: "14px 0" }}><ShareButtons title={c.title} path={`/campaigns/${c.id}`} /></div>}
        {!applyOnly355 && sample221 && <Link className="btn btn-purple detail-apply402" href="/campaigns">{l.browseOpen}</Link>}{/* i402 sample CTA browse real */}
        {!applyOnly355 && !sample221 && (expired
          ? <span className="btn btn-purple detail-apply402" aria-disabled="true" style={{ opacity: .55, pointerEvents: "none" }}>{l.closedBtn}</span>
          : applied
          ? <Link className="btn btn-purple detail-apply402" href="/dashboard/my-work?view=applications">{t("applied76")} — {l.myApps}</Link>
          : !user && !demo
          ? <Link className="btn btn-purple detail-apply402" href={`/login?next=${encodeURIComponent("/campaigns/" + id + "/apply")}`}>{t("loginApply395")}</Link>
          : <Link className="btn btn-purple detail-apply402" href={`/campaigns/${encodeURIComponent(id)}/apply`}>{t("apply")} →</Link>)}{/* i402 detail Apply CTA visible: aside form hidden on details route, guest login preserves campaign */}
        <div className="camp76-meta">
          <span><LineIcon name="briefcase" size={17} />{c.brand}{c.platform ? ` · ${c.platform}` : ""}</span>
          {!sample221 && <span><LineIcon name="users" size={17} />{`${c.creatorsNeeded} ${l.needed}`}</span>}
          {!sample221 && <span><LineIcon name="clock" size={17} />{t("ends94")} {campaignDeadlineLabel(c)}{campaignDeadlineDays(c) >= 0 && campaignDeadlineDays(c) < 999 ? ` (${campaignDeadlineDays(c)} ${t("daysLeft94")})` : campaignDeadlineDays(c) < 0 ? ` (${t("overdue87")})` : ""}</span>}
        </div>
        <p className="camp76-desc">{c.desc}</p>
        <section className="camp76-sec"><h3>{t("requirements76")}</h3>
          <div className="camp76-req">
            <span><LineIcon name="check" size={18} />{`${c.platform ?? "Facebook / TikTok / YouTube"} · ${l.reqPublic}`}</span>
            <span><LineIcon name="check" size={18} />{l.reqProof}</span>
            <span><LineIcon name="check" size={18} />{l.reqPay}</span>
          </div></section>
        <section className="camp76-sec"><h3>{t("guidelines76")}</h3>
          <div className="camp76-req">
            <span><LineIcon name="check" size={18} />{l.guide1}</span>
            <span><LineIcon name="check" size={18} />{l.guide2}</span>
            <span><LineIcon name="check" size={18} />{t("place314")}</span>
            <span><LineIcon name="check" size={18} />{t("brief314")}</span>
          </div></section>
        <section className="camp76-sec"><h3>{t("aboutBrand76")}</h3>
          <p style={{ color: "var(--gray)", lineHeight: 1.7, margin: 0 }}>
            <LineIcon name="building" size={18} /> {`${c.brand} — ${l.aboutTail}`}</p>
        </section>
        </div>
        <div className="tiles">
          {(sample221 ? [["$" + campaignRate(c).toLocaleString("en-US") + " " + t("perMillion"), t("rate85")]] : [["$" + campaignRate(c).toLocaleString("en-US") + " " + t("perMillion"), t("rate85")], ["$" + c.budget.toLocaleString("en-US"), l.totalBudget], ["$" + perCreator.toLocaleString("en-US"), t("maxPer84")], [String(slotsLeft), t("slotsRemaining94")]]).map(([b, s]) => (
            <div className="tile" key={s}><b>{b}</b><span>{s}</span></div>))}
        </div>
        {!sample221 && <><div className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={l.slotsFilled}><i style={{ width: `${pct}%` }} /></div>
        <p style={{ color: "var(--gray)", fontSize: 14 }}>{c.applied} {t("applicationsReceived94")} · {c.selected ?? 0} {t("selected94")} of {c.creatorsNeeded} ({pct}%) · {slotsLeft} {t("slotsRemaining94")}</p></>}
        <section className="panel" style={{ marginBottom: 22 }}><h3>{l.briefH}</h3>
          {brief.map(([k, v]) => <div className="row" key={k}><b style={{ minWidth: 170 }}>{k}</b><span style={{ color: "var(--gray)", flex: 1, lineHeight: 1.6 }}>{v}</span></div>)}
        </section>
        <section className="panel" style={{ marginBottom: 22 }}><h3>{l.eligH}</h3>
          <ul style={{ color: "var(--gray)", lineHeight: 1.9, paddingLeft: 20, margin: 0 }}>
            <li>{`${c.platform ?? "Facebook/TikTok/YouTube"} · ${l.elig1}`}</li>
            <li>{l.elig2}</li>
            <li>{l.elig3}</li>
            <li>{l.elig4}</li>
          </ul></section>
        <details className="fold49"><summary>{t("details50")}</summary>
        {(user || demo) && <><MatchHonestyPanel signedIn={!!user}/>
        <CampaignLifecycle c={c}/></>}{/* i395 guests never see internal match/lifecycle/brief-version wording */}
        {/* i398 clone button removed from public detail: draft had no consumer, dead/misleading for promoters */}
        <AssetPackView pack={c.assetPack}/>
        {(user || demo) && <RightsMatrix value={c.rights}/>}{/* i395 usage-rights brand wording signed-in only */}
{(user || demo) && <div style={{marginBottom:22}}><ReportBlock targetType="campaign" targetId={c.id} targetName={c.title}/></div>}{/* i392 guests never see Report/Block */}
</details>{/* i245 escrow/held pipeline removed */}
      </div>
      <aside className="pay76-card sticky-card" id="apply314">
        {applyOnly355 && <div className="apply395-head">{/* i395 apply back/title/state */}
          <Link href={(user || demo) ? "/dashboard/campaigns" : "/campaigns"} className="camp76-back apply395-back"><LineIcon name="back" size={17} />{t("backCampaigns76")}</Link>{/* i402 owner: Back to Campaigns returns to Browse list, not Details */}
          <h1 className="apply395-title">{c.title}</h1>
          <p className="apply395-sub">{c.brand} · <b>${campaignRate(c).toLocaleString("en-US")} {t("perMillion")}</b>{!sample221 && <> · {t("ends94")} {campaignDeadlineLabel(c)}</>}</p>
          {applied && !done && <div className="ok" role="status">{t("applied76")} — <Link href="/dashboard/my-work?view=applications" style={{fontWeight:800}}>{l.myApps}</Link></div>}
          {expired && <div className="err" role="status">⌛ {l.closed} <Link href="/campaigns" style={{fontWeight:800}}>{l.browseOpen}</Link></div>}
        </div>}
        <h3 style={{ marginTop: 0 }}>{t("payment76")}</h3>
        <div className="pay76-amt">{sample221 ? `$${campaignRate(c).toLocaleString("en-US")}` : `$${perCreator.toLocaleString("en-US")}`}</div>{/* i295 sample amount is the rate, badge carries Sample */}
        <p style={{ color: "var(--gray)", margin: "6px 0 14px" }}><b>${campaignRate(c).toLocaleString("en-US")} {t("perMillion")}</b> · {t("perPromoter76")} {!sample221 && <> · {`${t("totalBudget76")} $${c.budget.toLocaleString("en-US")}`}</>}</p>
        <p className="illus314" role="note">{t("lakh314")}</p>
        <p className="illus314" role="note">{t("illus314").replace("{x}", (campaignRate(c) / 10).toLocaleString("en-US", { maximumFractionDigits: 2 }))}</p>
        <div className="camp76-meta" style={{ margin: "0 0 18px" }}>
          {!sample221 && <span><LineIcon name="users" size={16} />{slotsLeft} {t("slotsRemaining94")}</span>}
          {!sample221 && <span><LineIcon name="clock" size={16} />{t("ends94")} {campaignDeadlineLabel(c)}</span>}
        </div>
        <h3>{l.applyH}</h3>
        <p style={{ color: "var(--gray)", fontSize: 14 }}>{sample221 ? l.sampleSub295 : `${t("ends94")} ${campaignDeadlineLabel(c)}${campaignDeadlineDays(c) >= 0 && campaignDeadlineDays(c) < 999 ? ` (${campaignDeadlineDays(c)} ${t("daysLeft94")})` : campaignDeadlineDays(c) < 0 ? ` (${t("overdue87")})` : ""} · ${c.brand}`}</p>
        {done ? <div className="ok">{done} <Link href="/dashboard/my-work?view=applications" style={{ fontWeight: 800 }}>{l.myApps}</Link></div> : (
          <form id="apply397-form" onSubmit={apply}><fieldset disabled={sample221} className={sample221 ? "sample-disabled258" : undefined} aria-describedby={sample221 ? "sample-form-note258" : undefined} style={{ border: 0, margin: 0, padding: 0, minWidth: 0 }}>{/* i232 sample read-only, i258 visibly disabled */}
            {claim400 && <div className="ok" role="status" style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}><span style={{ flex: 1, minWidth: 200 }}>{{ en: "You wrote a draft before login. Use it? It replaces the draft saved in this account.", bn: "Login-এর আগে একটা draft লিখেছিলেন। ওটা ব্যবহার করবেন? এই account-এর saved draft বদলে যাবে।", hi: "Login से पहले आपने draft लिखा था। उपयोग करें? इस account का saved draft बदल जाएगा।", ne: "Login अघि तपाईंले draft लेख्नुभएको थियो। प्रयोग गर्ने? यो account को saved draft बदलिन्छ।" }[lang]}</span><button type="button" className="btn btn-purple" style={{ minHeight: 44 }} onClick={() => { const claimed402 = { audience: AUD402.includes(String(claim400.audience)) ? String(claim400.audience) : "", avgViews: AVG402.some(([x]) => x === String(claim400.avgViews)) ? String(claim400.avgViews) : "", chips: Array.isArray((claim400 as any).chips) ? (claim400 as any).chips.filter((x: any) => String(x) in CHIP402) : [], price: "", platform: ["Facebook","TikTok","YouTube"].includes(String(claim400.platform)) ? String(claim400.platform) : "Facebook", platformLink: String(claim400.platformLink || ""), deliveryDate: String(claim400.deliveryDate || "") }; try { localStorage.setItem(draftKey400, JSON.stringify(claimed402)); } catch { setErr("Could not save the draft on this device — your guest draft is kept, please try again."); return; } setF(claimed402); try { localStorage.removeItem(`bhuiyan-apply-draft314:guest:${id}`); localStorage.removeItem("bhuiyan-apply-draft314:" + id); } catch {} setClaim400(null); }}>{{ en: "Use draft", bn: "Draft ব্যবহার করুন", hi: "Draft उपयोग करें", ne: "Draft प्रयोग गर्नुहोस्" }[lang]}</button><button type="button" className="btn btn-ghost" style={{ minHeight: 44 }} onClick={() => { try { localStorage.removeItem(`bhuiyan-apply-draft314:guest:${id}`); localStorage.removeItem("bhuiyan-apply-draft314:" + id); } catch {} setClaim400(null); }}>{{ en: "Discard", bn: "বাদ দিন", hi: "हटाएँ", ne: "हटाउनुहोस्" }[lang]}</button></div>}
            {appliedErr401 && <div className="err" role="alert">Could not check whether you already applied — please check My Work before applying again.</div>}{err && <div className="err" role="alert" ref={(el)=>{ el?.scrollIntoView({block:"center",behavior:"smooth"}); }}>{err}</div>}
            {(() => { const chip402 = (on: boolean): React.CSSProperties => ({ minHeight: 44, padding: "9px 14px", borderRadius: 999, border: on ? "2px solid #6217ee" : "1.5px solid #ddd6fe", background: on ? "#6217ee" : "#fff", color: on ? "#fff" : "#2a1065", fontWeight: 700, fontSize: 14, cursor: "pointer" }); const row402: React.CSSProperties = { display: "flex", flexWrap: "wrap", gap: 8 }; return (<>
            <div className="field"><span className="lbl" id="aud402">{SEL402[lang].aud}</span><div style={row402} role="group" aria-labelledby="aud402">{AUD402.map((x) => <button key={x} type="button" aria-pressed={f.audience === x} style={chip402(f.audience === x)} onClick={() => setF({ ...f, audience: x })}>{x}</button>)}</div></div>
            <div className="field"><span className="lbl" id="avg402">{SEL402[lang].avg}</span><div style={row402} role="group" aria-labelledby="avg402">{AVG402.map(([x]) => <button key={x} type="button" aria-pressed={f.avgViews === x} style={chip402(f.avgViews === x)} onClick={() => setF({ ...f, avgViews: x })}>{x}</button>)}</div></div>
            <div className="field"><span className="lbl" id="pitch402">{SEL402[lang].pitch}</span><div style={row402} role="group" aria-labelledby="pitch402">{Object.keys(CHIP402).map((k) => <button key={k} type="button" aria-pressed={f.chips.includes(k)} style={chip402(f.chips.includes(k))} onClick={() => setF({ ...f, chips: f.chips.includes(k) ? f.chips.filter((x) => x !== k) : [...f.chips, k] })}>{CHIP402[k][lang]}</button>)}</div></div>
            </>); })()}
            <div className="field"><label className="lbl" htmlFor="platform354">Platform</label>
              <select id="platform354" className="input" value={f.platform} onChange={(e) => setF({ ...f, platform: e.target.value })}><option>Facebook</option><option>TikTok</option><option>YouTube</option></select></div>
            <div className="field"><label className="lbl" htmlFor="plink">{l.plink}</label>
              <input id="plink" className="input" type="url" inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false} required value={f.platformLink} onChange={(e) => setF({ ...f, platformLink: e.target.value })} placeholder={f.platform === "TikTok" ? "https://tiktok.com/@yourhandle" : f.platform === "YouTube" ? "https://youtube.com/@yourchannel" : "https://facebook.com/yourpage"} /></div>
            {(AVG402.find(([x]) => x === f.avgViews)?.[1] ?? 0) > 0 && <p className="est107" aria-live="polite">{t("est107")}: <b>${Math.min(perCreator, ((AVG402.find(([x]) => x === f.avgViews)?.[1] ?? 0) / 1000000) * campaignRate(c)).toLocaleString("en-US", { maximumFractionDigits: 2 })}</b> · {t("maxPer84")} ${perCreator.toLocaleString("en-US")}</p>}
            <div className="field"><label className="lbl" htmlFor="ddate">{l.ddate}</label>
              <input id="ddate" className="input" type="date" required min={todayDhaka314()} max={dlIso402 || undefined} value={f.deliveryDate} onChange={(e) => setF({ ...f, deliveryDate: e.target.value })} /></div>
            {!user && !demo
              ? <Link href={`/login?next=${encodeURIComponent("/campaigns/" + id + "/apply")}`} className="btn btn-purple" style={{ width: "100%", textAlign: "center" }}>{t("loginApply395")}</Link>
              : id.startsWith("demo-")
              ? <button type="button" className="btn applied76" style={{ width: "100%" }} disabled aria-disabled="true" aria-label={t("apply")}>{t("apply")}</button>
              : applied
              ? <button type="button" className="btn applied76" style={{ width: "100%" }} disabled><LineIcon name="check" size={18} />{t("applied76")}</button>
              : <button type="button" className="btn btn-purple" style={{ width: "100%" }} disabled={busy || expired}
                  onClick={() => {
                    // i398 same validator as submit: modal never opens then fails invisibly
                    if (!f.audience || !f.avgViews || !f.chips.length) { setErr(SEL402[lang].need); return; }
                    if (!/^https:\/\/\S+\.\S+$/.test(f.platformLink.trim())) { setErr(t("applyNeed84")); document.getElementById("plink")?.focus(); return; }
                    if (!f.deliveryDate || f.deliveryDate < todayDhaka314() || (dlIso402 && f.deliveryDate > dlIso402)) { setErr(t("applyNeed84")); document.getElementById("ddate")?.focus(); return; }
                    setErr(""); setConfirmOpen(true);
                  }}>{expired ? l.closedBtn : busy ? l.submitting : t("apply")}</button>}
            <Modal76 open={confirmOpen} onClose={() => setConfirmOpen(false)} title={t("confirmApply76")} sub={t("confirmApplySub76")}
              footer={<>
                <button type="button" className="btn btn-ghost btn74" onClick={() => setConfirmOpen(false)}>{t("cancel76")}</button>
                <button type="submit" form="apply397-form" className="btn btn-purple btn74" disabled={busy}>{busy ? l.submitting : t("apply")}</button>{/* i397 modal portals to body: form= reconnects submit */}
              </>}>
              <div className="payout76-bal"><LineIcon name="wallet" size={26} />
                <span><small style={{ color: "#64748b" }}>{t("payment76")}</small>
                  <b>${perCreator.toLocaleString("en-US")}</b></span></div>
            </Modal76>
          </fieldset></form>)}
        {!sample221 && <p className="pay76-helper"><LineIcon name="shield" size={17} />{t("heldHelper76")}</p>}{/* i295 sample notice once only, in the disabled form */}
        {/* i314 sticky mobile action bar (Airbnb pattern): rate left, Apply scrolls to the real form */}
        <div className="sticky314"><span><b>${campaignRate(c).toLocaleString("en-US")}</b><small>{t("perMillion")}</small></span>
          {done || applied
            ? <Link className="btn btn-purple" href="/dashboard/my-work?view=applications">{l.myApps}</Link>
            : expired ? <span className="btn btn-purple" aria-disabled="true" style={{ opacity: .55, pointerEvents: "none" }}>{l.closedBtn}</span>
            : <a className="btn btn-purple" href="#apply314">{t("apply")}</a>}</div>
      </aside>
    </div>
  );
}

