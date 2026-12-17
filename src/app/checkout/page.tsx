"use client";
// i278 rounds446-450: legacy /checkout explained, never a silent redirect.
// Promoter-only model: no on-site checkout, no payment taken here, visiting
// this page charges nothing and reserves no slot.
import Link from "next/link";
import { useLang } from "@/lib/i18n";
const L278: Record<string, { h: string; p: string; p2: string; camp: string; price: string; help: string }> = {
  en: { h: "There is no checkout on Iftopia", p: "Companies arrange campaigns with Iftopia outside this site, and Iftopia posts the campaigns here. Promoters apply, submit proof, and earn in US dollars per million counted views.", p2: "Nothing is charged on this page and no slot is reserved by visiting it. Payouts go through Payment Overview to bKash, Nagad or Binance only.", camp: "Browse campaigns", price: "How promoter earnings work", help: "Help Centre" },
  bn: { h: "Iftopia-তে কোনো checkout নেই", p: "কোম্পানিগুলো এই সাইটের বাইরে Iftopia-র সঙ্গে campaign ঠিক করে, আর Iftopia এখানে campaign পোস্ট করে। Promoter আবেদন করে, প্রমাণ জমা দেয়, আর প্রতি মিলিয়ন counted views-এ US dollar আয় করে।", p2: "এই পেজে কোনো টাকা কাটা হয় না, আর এখানে এলেই কোনো slot reserve হয় না। Payout Payment Overview থেকে শুধু bKash, Nagad বা Binance-এ যায়।", camp: "Campaign দেখুন", price: "Promoter আয় কীভাবে কাজ করে", help: "সহায়তা কেন্দ্র" },
  hi: { h: "Iftopia पर कोई checkout नहीं है", p: "कंपनियाँ इस साइट के बाहर Iftopia के साथ campaign तय करती हैं, और Iftopia यहाँ campaign पोस्ट करता है। Promoter आवेदन करते हैं, प्रमाण जमा करते हैं, और प्रति मिलियन counted views पर US dollar कमाते हैं।", p2: "इस पेज पर कुछ भी charge नहीं होता और यहाँ आने से कोई slot reserve नहीं होता। Payout Payment Overview से केवल bKash, Nagad या Binance पर जाता है।", camp: "Campaign देखें", price: "Promoter कमाई कैसे काम करती है", help: "सहायता केंद्र" },
  ne: { h: "Iftopia मा कुनै checkout छैन", p: "कम्पनीहरूले यस साइट बाहिर Iftopia सँग campaign मिलाउँछन्, र Iftopia ले यहाँ campaign पोस्ट गर्छ। Promoter ले आवेदन गर्छन्, प्रमाण बुझाउँछन्, र प्रति मिलियन counted views मा US dollar कमाउँछन्।", p2: "यस पृष्ठमा केही charge हुँदैन र यहाँ आउँदैमा कुनै slot reserve हुँदैन। Payout Payment Overview बाट bKash, Nagad वा Binance मा मात्र जान्छ।", camp: "Campaign हेर्नुहोस्", price: "Promoter आम्दानी कसरी काम गर्छ", help: "सहायता केन्द्र" },
};
export default function P() {
  const { lang } = useLang(); const d = L278[lang] || L278.en;
  return (<div className="wrap" style={{ maxWidth: 760, padding: "48px 20px" }}>
    <div className="panel">
      <h1 style={{ marginTop: 0 }}>{d.h}</h1>
      <p style={{ color: "var(--gray)", lineHeight: 1.7 }}>{d.p}</p>
      <p style={{ color: "var(--gray)", lineHeight: 1.7 }}>{d.p2}</p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <Link className="btn btn-purple" href="/campaigns">{d.camp}</Link>
        <Link className="btn btn-ghost" href="/pricing">{d.price}</Link>
        <Link className="btn btn-ghost" href="/help">{d.help}</Link>
      </div>
    </div>
  </div>);
}
