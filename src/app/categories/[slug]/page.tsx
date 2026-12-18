"use client";
import Link from "next/link";
import { LineIcon } from "@/components/line-icon";
import { use, useEffect, useState } from "react";
import { categories, slugify, catDesc273, type Creator, type Campaign } from "@/lib/data";
import { CreatorCard, CampaignCard, Faq, PageHero } from "@/components/ui";
import { DemoBadge } from "@/components/widgets";
import { fetchCampaigns, fetchCreators } from "@/lib/store";
import { useLang, type Lang } from "@/lib/i18n";
// i273 category detail localised en/bn/hi/ne; demo counts labelled, join
// link carries no legacy role parameter.
const CATKEY273: Record<string, string> = { "Comedy & Entertainment": "catComedy63", "Beauty & Fashion": "catBeauty63", "Food & Cooking": "catFood63", "Tech & Gadgets": "catTech63", "Sports & Fitness": "catSports63", "Education": "catEdu63", "Village & Lifestyle": "catVillage63", "Business & Finance": "catBiz63", "Music & Dance": "catMusic63" };
const L273: Record<Lang, Record<string, string>> = {
  en: { notFound: "Category not found", all: "All categories", loading: "Loading…", promoters: "Promoters", noProm: "No promoters here yet", join: "Join as a promoter", live: "Live campaigns", sample: "Sample campaigns", browse: "Browse campaigns",
    faqQ1: "How do promoters in this category earn here?", faqA1: "Iftopia posts each campaign. Promoters apply, place the logo in their videos, submit the live post link as proof, and earn US dollars per million counted views at the rate shown on the campaign.",
    faqQ2: "How is payment calculated?", faqA2: "Each campaign shows its rate in US dollars per million counted views before you apply. Views are counted from the live post link; earnings move Pending to Available after review, then payout is to bKash, Nagad or Binance.",
    faqQ3: "I create content in this category — how do I join?", faqA3: "Sign up as a promoter, complete your profile with your Facebook, TikTok or YouTube channel links, then apply to campaigns." },
  bn: { notFound: "ক্যাটাগরি পাওয়া যায়নি", all: "সব ক্যাটাগরি", loading: "লোড হচ্ছে…", promoters: "প্রমোটার", noProm: "এখানে এখনো কোনো promoter নেই", join: "Promoter হিসেবে যোগ দিন", live: "Live campaign", sample: "নমুনা campaign", browse: "Campaign দেখুন",
    faqQ1: "এই category-র promoter-রা এখানে কীভাবে আয় করে?", faqA1: "Iftopia প্রতিটি campaign post করে। Promoter-রা আবেদন করে, video-তে logo বসায়, proof হিসেবে live post link জমা দেয়, আর campaign-এ দেখানো rate-এ প্রতি million counted views-এ US dollar আয় করে।",
    faqQ2: "Payment কীভাবে হিসাব হয়?", faqA2: "প্রতিটি campaign আবেদনের আগেই প্রতি million counted views-এ US dollar rate দেখায়। Live post link থেকে views গোনা হয়; review-এর পর আয় Pending থেকে Available হয়, তারপর payout bKash, Nagad বা Binance-এ।",
    faqQ3: "আমি এই category-তে content বানাই — কীভাবে যোগ দেব?", faqA3: "Promoter হিসেবে sign up করুন, Facebook, TikTok বা YouTube channel link দিয়ে profile complete করুন, তারপর campaign-এ আবেদন করুন।" },
  hi: { notFound: "श्रेणी नहीं मिली", all: "सभी श्रेणियाँ", loading: "लोड हो रहा है…", promoters: "प्रमोटर", noProm: "यहाँ अभी कोई promoter नहीं है", join: "Promoter के रूप में जुड़ें", live: "Live campaign", sample: "नमूना campaign", browse: "Campaign देखें",
    faqQ1: "इस category के promoter यहाँ कैसे कमाते हैं?", faqA1: "Iftopia हर campaign post करता है। Promoter आवेदन करते हैं, video में logo लगाते हैं, proof के रूप में live post link देते हैं, और campaign पर दिखे rate पर प्रति million counted views US dollar कमाते हैं।",
    faqQ2: "Payment कैसे गिना जाता है?", faqA2: "हर campaign आवेदन से पहले प्रति million counted views का US dollar rate दिखाता है। Live post link से views गिने जाते हैं; review के बाद कमाई Pending से Available होती है, फिर payout bKash, Nagad या Binance पर होता है।",
    faqQ3: "मैं इस category में content बनाता हूँ — कैसे जुड़ूँ?", faqA3: "Promoter के रूप में sign up करें, Facebook, TikTok या YouTube channel link से profile पूरा करें, फिर campaign में आवेदन करें।" },
  ne: { notFound: "श्रेणी भेटिएन", all: "सबै श्रेणीहरू", loading: "लोड हुँदैछ…", promoters: "प्रमोटरहरू", noProm: "यहाँ अहिले कुनै promoter छैनन्", join: "Promoter का रूपमा जोडिनुहोस्", live: "Live campaign", sample: "नमुना campaign", browse: "Campaign हेर्नुहोस्",
    faqQ1: "यस category का promoter ले यहाँ कसरी आम्दानी गर्छन्?", faqA1: "Iftopia ले हरेक campaign post गर्छ। Promoter ले आवेदन गर्छन्, video मा logo राख्छन्, proof का रूपमा live post link दिन्छन्, र campaign मा देखिएको rate मा प्रति million counted views US dollar आम्दानी गर्छन्।",
    faqQ2: "Payment कसरी हिसाब हुन्छ?", faqA2: "हरेक campaign ले आवेदनअघि प्रति million counted views को US dollar rate देखाउँछ। Live post link बाट views गनिन्छ; review पछि आम्दानी Pending बाट Available हुन्छ, त्यसपछि payout bKash, Nagad वा Binance मा हुन्छ।",
    faqQ3: "म यस category मा content बनाउँछु — कसरी जोडिने?", faqA3: "Promoter का रूपमा sign up गर्नुहोस्, Facebook, TikTok वा YouTube channel link ले profile पूरा गर्नुहोस्, त्यसपछि campaign मा आवेदन गर्नुहोस्।" },
};
export default function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { t, lang } = useLang(); const l = L273[lang];
  const cat = categories.find((c) => slugify(c.name) === slug || slugify(c.name).replace("-and-", "-") === slug); // i402 old pill slugs without -and- still resolve
  const [creators, setCreators] = useState<Creator[]>([]); const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  // i282 promoters and campaigns are separate sources: one live source
  // must never label the other source's samples as live.
  const [liveP282, setLiveP282] = useState(false); const [liveC282, setLiveC282] = useState(false);
  const [errC282, setErrC282] = useState(false); const [loading, setLoading] = useState(true);
  useEffect(() => {
    Promise.all([fetchCreators(), fetchCampaigns()]).then(([a, b]) => {
      setCreators(a.items); setCampaigns(b.items); setLiveP282(a.live); setLiveC282(b.live); setErrC282(!!b.error270);
    }).finally(() => setLoading(false));
  }, []);
  if (!cat) return <div className="wrap empty"><div className="big80"><LineIcon name="search" size={44} /></div><h1>{l.notFound}</h1><Link className="btn btn-purple" href="/categories">{l.all}</Link></div>;
  const catName = t(CATKEY273[cat.name] ?? cat.name);
  const inCat = creators.filter((c) => c.category === cat.name);
  const camps = campaigns.filter((c) => c.category === cat.name);
  const countLine273 = lang === "bn"
    ? `${inCat.length}টি ${liveP282 ? "" : "demo "}promoter · ${camps.length}টি ${liveC282 ? "" : "demo "}campaign এই category-তে`
    : lang === "hi" ? `इस category में ${inCat.length} ${liveP282 ? "" : "demo "}promoter · ${camps.length} ${liveC282 ? "" : "demo "}campaign`
    : lang === "ne" ? `यस category मा ${inCat.length} ${liveP282 ? "" : "demo "}promoter · ${camps.length} ${liveC282 ? "" : "demo "}campaign`
    : `${inCat.length} ${liveP282 ? "" : "demo "}promoter${inCat.length === 1 ? "" : "s"} · ${camps.length} ${liveC282 ? "" : "demo "}campaign${camps.length === 1 ? "" : "s"} in this category`;
  const first273 = lang === "bn" ? `এখানে প্রথম ${catName} promoter হোন — profile complete করে live campaign-এ আবেদন করুন।`
    : lang === "hi" ? `यहाँ पहले ${catName} promoter बनें — profile पूरा करके live campaign में आवेदन करें।`
    : lang === "ne" ? `यहाँ पहिलो ${catName} promoter बन्नुहोस् — profile पूरा गरेर live campaign मा आवेदन गर्नुहोस्।`
    : `Be the first ${catName} promoter here — complete your profile and apply to live campaigns.`;
  // i282 empty scope is explicit: no samples here never claims no live
  // campaigns exist, and a load failure never claims none exist at all.
  const noCamp273 = errC282
    ? (lang === "bn" ? "Live campaign load করা যায়নি — এর মানে এই নয় যে কোনো campaign নেই" : lang === "hi" ? "Live campaign load नहीं हो सके — इसका मतलब यह नहीं कि कोई campaign नहीं है" : lang === "ne" ? "Live campaign load हुन सकेन — यसको अर्थ कुनै campaign छैन भन्ने होइन" : "Live campaigns could not load — this does not mean none exist")
    : liveC282
    ? (lang === "bn" ? `${catName}-তে এখন কোনো live campaign নেই` : lang === "hi" ? `${catName} में अभी कोई live campaign नहीं है` : lang === "ne" ? `${catName} मा अहिले कुनै live campaign छैन` : `No live campaigns in ${catName} right now`)
    : (lang === "bn" ? `${catName}-তে কোনো নমুনা campaign নেই — এতে live campaign আছে কিনা বোঝা যায় না` : lang === "hi" ? `${catName} में कोई नमूना campaign नहीं है — इससे live campaign का पता नहीं चलता` : lang === "ne" ? `${catName} मा कुनै नमुना campaign छैन — यसले live campaign छ कि छैन बताउँदैन` : `No sample campaigns in ${catName} — this does not say whether live campaigns exist`);
  const promHead282 = liveP282 ? l.promoters : (lang === "bn" ? "নমুনা promoter" : lang === "hi" ? "नमूना promoter" : lang === "ne" ? "नमुना promoter" : "Sample promoters");
  return (
    <>
      <PageHero title={`${cat.icon} ${catName}`} sub={catDesc273(cat, lang)} />
      <section className="sec" style={{ paddingTop: 48 }}>
        <div className="wrap">
          <p style={{ display: "flex", gap: 10, alignItems: "center" }}><DemoBadge live={liveP282 && liveC282} />
            <span style={{ color: "var(--gray)" }}>{loading ? l.loading : countLine273}</span>{!loading && liveP282 !== liveC282 && <span style={{ color: "var(--gray)" }}>{lang === "bn" ? "· promoter ও campaign আলাদা source থেকে — যেটি demo সেটি demo হিসেবেই labelled" : lang === "hi" ? "· promoter और campaign अलग source से — जो demo है वही demo labelled है" : lang === "ne" ? "· promoter र campaign फरक source बाट — जुन demo हो त्यही demo labelled छ" : "· promoters and campaigns load separately — whichever source is demo is labelled demo"}</span>}</p>
          {(loading || inCat.length > 0) && <div className="sec-head" style={{ textAlign: "left", margin: "24px 0" }}><h2 style={{ fontSize: 30 }}>{promHead282}</h2></div>}{/* i289 no empty sample heading above an empty panel */}
          {loading ? <div className="skel" style={{ minHeight: 240 }} />
            : inCat.length ? <div className="grid3">{inCat.map((c) => <CreatorCard key={c.id} c={c} />)}</div>
            : <div className="panel empty"><div className="big80"><LineIcon name="clapper" size={44} /></div><h3>{l.noProm}</h3>
                <p>{first273}</p>
                <Link href="/signup" className="btn btn-lime">{l.join}</Link></div>}
          {(loading || camps.length > 0) && <div className="sec-head" style={{ textAlign: "left", margin: "48px 0 24px" }}><h2 style={{ fontSize: 30 }}>{liveC282 ? l.live : l.sample}</h2></div>}{/* i289 empty Sample campaigns heading removed; empty panel states scope */}
          {loading ? <div className="skel" style={{ minHeight: 240 }} role="status" aria-busy="true" aria-label={l.loading} />
            : camps.length ? <div className="grid3">{camps.map((c) => <CampaignCard key={c.id} c={c} />)}</div>
            : <div className="panel empty"><div className="big80"><LineIcon name="megaphone" size={44} /></div><h3>{noCamp273}</h3>
                <Link href="/campaigns" className="btn btn-purple">{l.browse}</Link></div>}
          <div className="sec-head" style={{ marginTop: 64 }}><h2>{`${catName} FAQ`}</h2></div>
          <Faq items={[
            { q: l.faqQ1, a: l.faqA1 },
            { q: l.faqQ2, a: l.faqA2 },
            { q: l.faqQ3, a: l.faqA3 },
          ]} />
        </div>
      </section>
    </>
  );
}
