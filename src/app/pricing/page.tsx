"use client";
import Link from "next/link";
import { PageHero, Faq } from "@/components/ui";
import ViewsCalculator from "@/components/calc";
import { PAYOUT } from "@/lib/routes";
import { useLang, type Lang } from "@/lib/i18n";
// i270 pricing localised en/bn/hi/ne (was English-only); fee scope honest:
// joining is free, no subscription/package fee is charged from this page, and
// any payout fee/minimum exists only if shown in My Wallet before confirming
// (owner decision pending — never invented here). Metadata lives in layout.
const L270: Record<Lang, Record<string, string>> = {
  en: { title: "Pricing", sub: "Free to join. Iftopia posts every campaign; promoters earn per million counted views from the live post. The per-million rate is shown on each campaign before you apply.",
    p1: "Promoter Free", per1: "no joining fee", cta1: "Join free", f1: "Promoter profile", f2: "Facebook, TikTok or YouTube channel", f3: "Apply to live campaigns", f4: "Earnings Pending → Available after counted views", f5: "Withdraw to bKash / Nagad / Binance",
    p2: "Promoter earnings", amt2: "Per 1M\u00a0views", per2: "rate shown on each campaign", cta2: "Browse campaigns", g1: "Campaigns posted by Iftopia only", g2: "Apply, work, submit live-link proof", g3: "Views counted from the live post", g4: "Paid per million counted views", g5: "Your own status only — lists stay private",
    exact: "The exact rate for a campaign is shown before you apply — nothing is charged from this page. Pay & withdraw: ",
    howT: "How promoter pay works", howB: "Iftopia posts each campaign with its rate in US dollars per million counted views. Apply, place the logo, submit the live post link as proof. Counted views move your earnings from Pending to Available, then you request payout to bKash, Nagad or Binance from My Wallet. Joining is free and there is no subscription or package to buy; if a payout fee or minimum ever applies, it will be shown in My Wallet before you confirm — none is promised here.",
    faqT: "Pricing FAQ", q1: "What is the per-million-views rate?", a1: "Iftopia sets the rate on each campaign and shows it before you apply, as dollars per million counted views. Use the calculator above to estimate earnings at that rate.",
    q2: "Who posts the campaigns?", a2: "Iftopia posts every campaign personally. Promoters browse, apply, work, submit proof and get paid per million counted views.",
    q3: "When do promoters get paid?", a3: "After proof is checked and views are counted, earnings move through Pending to Available in Earnings, then you request payout to bKash, Nagad or Binance from My Wallet." },
  bn: { title: "প্রাইসিং", sub: "যোগ দেওয়া ফ্রি। Iftopia প্রতিটি campaign পোস্ট করে; promoter-রা live post থেকে প্রতি মিলিয়ন counted views-এ আয় করে। আবেদনের আগে প্রতিটি campaign-এ per-million রেট দেখানো হয়।",
    p1: "Promoter Free", per1: "joining fee নেই", cta1: "ফ্রি যোগ দিন", f1: "Promoter profile", f2: "Facebook, TikTok বা YouTube channel", f3: "Live campaign-এ আবেদন", f4: "Counted views-এর পর আয় Pending → Available", f5: "bKash / Nagad / Binance-এ withdraw",
    p2: "Promoter আয়", amt2: "প্রতি 1M\u00a0views", per2: "রেট প্রতিটি campaign-এ দেখানো হয়", cta2: "Campaign দেখুন", g1: "শুধু Iftopia-র পোস্ট করা campaign", g2: "আবেদন, কাজ, live-link proof জমা", g3: "Live post থেকে views গণনা", g4: "প্রতি মিলিয়ন counted views-এ payment", g5: "শুধু নিজের status — list private থাকে",
    exact: "Campaign-এর সঠিক রেট আবেদনের আগেই দেখানো হয় — এই page থেকে কিছু charge করা হয় না। Pay ও withdraw: ",
    howT: "Promoter payment যেভাবে হয়", howB: "Iftopia প্রতিটি campaign US dollar-এ প্রতি মিলিয়ন counted views রেটসহ পোস্ট করে। আবেদন করুন, logo বসান, live post link proof হিসেবে জমা দিন। Counted views আয়কে Pending থেকে Available করে, তারপর My Wallet থেকে bKash, Nagad বা Binance-এ payout চান। যোগ দেওয়া ফ্রি, subscription বা package কেনার কিছু নেই; payout fee বা minimum কখনো থাকলে confirm করার আগে My Wallet-এ দেখানো হবে — এখানে কোনো প্রতিশ্রুতি দেওয়া হয় না।",
    faqT: "প্রাইসিং FAQ", q1: "Per-million-views রেট কত?", a1: "Iftopia প্রতিটি campaign-এ রেট ঠিক করে আবেদনের আগে দেখায়, প্রতি মিলিয়ন counted views-এ dollar হিসেবে। ওই রেটে আয় অনুমান করতে উপরের calculator ব্যবহার করুন।",
    q2: "Campaign কে পোস্ট করে?", a2: "Iftopia নিজে প্রতিটি campaign পোস্ট করে। Promoter-রা দেখে, আবেদন করে, কাজ করে, proof জমা দেয় এবং প্রতি মিলিয়ন counted views-এ payment পায়।",
    q3: "Promoter-রা কখন payment পায়?", a3: "Proof যাচাই ও views গণনার পর আয় Earnings-এ Pending থেকে Available হয়, তারপর My Wallet থেকে bKash, Nagad বা Binance-এ payout চান।" },
  hi: { title: "प्राइसिंग", sub: "जुड़ना मुफ़्त है। Iftopia हर campaign पोस्ट करता है; promoter live post से प्रति मिलियन counted views पर कमाते हैं। आवेदन से पहले हर campaign पर per-million दर दिखाई जाती है।",
    p1: "Promoter Free", per1: "कोई joining fee नहीं", cta1: "मुफ़्त जुड़ें", f1: "Promoter profile", f2: "Facebook, TikTok या YouTube channel", f3: "Live campaign में आवेदन", f4: "Counted views के बाद कमाई Pending → Available", f5: "bKash / Nagad / Binance पर withdraw",
    p2: "Promoter कमाई", amt2: "प्रति 1M\u00a0views", per2: "दर हर campaign पर दिखाई जाती है", cta2: "Campaign देखें", g1: "केवल Iftopia के पोस्ट किए campaign", g2: "आवेदन, काम, live-link proof जमा", g3: "Live post से views गिने जाते हैं", g4: "प्रति मिलियन counted views पर payment", g5: "केवल अपना status — list private रहती है",
    exact: "Campaign की सही दर आवेदन से पहले दिखाई जाती है — इस page से कुछ charge नहीं होता। Pay और withdraw: ",
    howT: "Promoter payment कैसे होता है", howB: "Iftopia हर campaign US dollar में प्रति मिलियन counted views दर के साथ पोस्ट करता है। आवेदन करें, logo लगाएँ, live post link proof के रूप में जमा करें। Counted views कमाई को Pending से Available करते हैं, फिर My Wallet से bKash, Nagad या Binance पर payout माँगें। जुड़ना मुफ़्त है और कोई subscription या package नहीं खरीदना है; payout fee या minimum कभी लागू हो तो confirm से पहले My Wallet में दिखेगा — यहाँ कोई वादा नहीं किया जाता।",
    faqT: "प्राइसिंग FAQ", q1: "Per-million-views दर क्या है?", a1: "Iftopia हर campaign पर दर तय करके आवेदन से पहले दिखाता है, प्रति मिलियन counted views पर dollar में। उस दर पर कमाई का अनुमान लगाने के लिए ऊपर का calculator इस्तेमाल करें।",
    q2: "Campaign कौन पोस्ट करता है?", a2: "Iftopia हर campaign खुद पोस्ट करता है। Promoter देखते हैं, आवेदन करते हैं, काम करते हैं, proof जमा करते हैं और प्रति मिलियन counted views पर payment पाते हैं।",
    q3: "Promoter को payment कब मिलता है?", a3: "Proof जाँच और views गिनती के बाद कमाई Earnings में Pending से Available होती है, फिर My Wallet से bKash, Nagad या Binance पर payout माँगें।" },
  ne: { title: "मूल्य", sub: "जोडिनु निःशुल्क छ। Iftopia ले हरेक campaign पोस्ट गर्छ; promoter हरू live post बाट प्रति मिलियन counted views मा कमाउँछन्। आवेदनअघि हरेक campaign मा per-million दर देखाइन्छ।",
    p1: "Promoter Free", per1: "joining fee छैन", cta1: "निःशुल्क जोडिनुहोस्", f1: "Promoter profile", f2: "Facebook, TikTok वा YouTube channel", f3: "Live campaign मा आवेदन", f4: "Counted views पछि आम्दानी Pending → Available", f5: "bKash / Nagad / Binance मा withdraw",
    p2: "Promoter आम्दानी", amt2: "प्रति 1M\u00a0views", per2: "दर हरेक campaign मा देखाइन्छ", cta2: "Campaign हेर्नुहोस्", g1: "Iftopia ले मात्र पोस्ट गरेका campaign", g2: "आवेदन, काम, live-link proof बुझाउने", g3: "Live post बाट views गनिन्छ", g4: "प्रति मिलियन counted views मा payment", g5: "आफ्नो status मात्र — list private रहन्छ",
    exact: "Campaign को सही दर आवेदनअघि देखाइन्छ — यो page बाट केही charge हुँदैन। Pay र withdraw: ",
    howT: "Promoter payment कसरी हुन्छ", howB: "Iftopia ले हरेक campaign US dollar मा प्रति मिलियन counted views दरसहित पोस्ट गर्छ। आवेदन गर्नुहोस्, logo राख्नुहोस्, live post link proof का रूपमा बुझाउनुहोस्। Counted views ले आम्दानी Pending बाट Available गर्छ, त्यसपछि My Wallet बाट bKash, Nagad वा Binance मा payout माग्नुहोस्। जोडिनु निःशुल्क छ र subscription वा package किन्नुपर्दैन; payout fee वा minimum कहिल्यै लागे confirm गर्नुअघि My Wallet मा देखाइनेछ — यहाँ कुनै वाचा गरिँदैन।",
    faqT: "मूल्य FAQ", q1: "Per-million-views दर के हो?", a1: "Iftopia ले हरेक campaign मा दर तय गरी आवेदनअघि देखाउँछ, प्रति मिलियन counted views मा dollar मा। त्यो दरमा आम्दानी अनुमान गर्न माथिको calculator प्रयोग गर्नुहोस्।",
    q2: "Campaign कसले पोस्ट गर्छ?", a2: "Iftopia ले हरेक campaign आफैं पोस्ट गर्छ। Promoter हरू हेर्छन्, आवेदन गर्छन्, काम गर्छन्, proof बुझाउँछन् र प्रति मिलियन counted views मा payment पाउँछन्।",
    q3: "Promoter ले payment कहिले पाउँछन्?", a3: "Proof जाँच र views गन्तीपछि आम्दानी Earnings मा Pending बाट Available हुन्छ, त्यसपछि My Wallet बाट bKash, Nagad वा Binance मा payout माग्नुहोस्।" },
};
export default function PricingPage() {
  const { lang } = useLang(); const l = L270[lang];
  const plans = [
    { name: l.p1, amt: "$0", per: l.per1, hot: false, cta: l.cta1, href: "/signup", feats: [l.f1, l.f2, l.f3, l.f4, l.f5] },
    { name: l.p2, amt: l.amt2, per: l.per2, hot: true, cta: l.cta2, href: "/campaigns", feats: [l.g1, l.g2, l.g3, l.g4, l.g5] },
  ];
  return (
    <>
      <PageHero title={l.title} sub={l.sub} />
      <section className="sec pricing126 pricing213 pricing216 pricing295 pricing302 pricing303 pricing305" style={{ paddingTop: 40 }}>
        <div className="wrap">
          <div className="grid3 pricing126-plans">
            {plans.map((p) => (
              <article key={p.name} className={`card plan ${p.hot ? "hot" : ""}`}>
                <h3>{p.name}</h3>
                <div className="amt">{p.amt}</div>
                <p style={{ opacity: .8, marginTop: -8 }}>{p.per}</p>
                <ul>{p.feats.map((f) => <li key={f}>{f}</li>)}</ul>
                <Link href={p.href} className={`btn ${p.hot ? "btn-lime" : "btn-purple"}`} style={{ width: "100%" }}>{p.cta}</Link>
              </article>))}
          </div>
          <p style={{ color: "var(--gray)", textAlign: "center", marginTop: 22 }}>
            {l.exact}{PAYOUT.methods.join(" · ")}.
          </p>
          <p className="price220-pipe">Pending → Available → My Wallet payout (bKash · Nagad · Binance)</p>
          <div style={{ margin: "24px 0 40px" }}><ViewsCalculator /></div>
          {/* i234 promoter-only: brand deposit/fee/package panels removed */}
          <div className="panel" style={{ maxWidth: 860, margin: "0 auto" }}>
            <h3>{l.howT}</h3>
            <p style={{ color: "var(--gray)", lineHeight: 1.7 }}>{l.howB}</p>
          </div>
          <div className="panel diaspora314" style={{ maxWidth: 860, margin: "24px auto 0" }}>
            <h3>{lang === "bn" ? "বিদেশ থেকে Bangladesh audience-এর জন্য campaign?" : "Running a campaign for a Bangladesh audience from abroad?"}</h3>
            <p style={{ color: "var(--gray)", lineHeight: 1.7 }}>{lang === "bn" ? "Diaspora ও foreign brand-রা Iftopia-র Bangladesh promoter-দের দিয়েই logo promotion চালাতে পারে — হিসাব US dollar-এ per million counted views, proof live link থেকে যাচাই হয়। Campaign শুরু করতে contact করুন।" : "Diaspora and foreign brands can reach Bangladesh audiences through Iftopia promoters — priced in US dollars per million counted views, with proof verified from the live post link. Contact us to start a campaign."} <Link href="/contact" style={{ fontWeight: 800 }}>Contact →</Link></p>
          </div>
          <div className="sec-head pricing295-faqhead" style={{ marginTop: 48 }}><h2>{l.faqT}</h2></div>
          <Faq items={[{ q: l.q1, a: l.a1 }, { q: l.q2, a: l.a2 }, { q: l.q3, a: l.a3 }]} />
        </div>
      </section>
    </>
  );
}
