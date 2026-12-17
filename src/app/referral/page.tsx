"use client";
// i287 rounds491-495: hero/buttons localised en/bn/hi/ne like the panels;
// preview truth held — rewards not live, attribution not recorded.
import { PageHero } from "@/components/ui";
import Link from "next/link";
import { ReferralPanel } from "@/components/ops";
import { ReferralGuardsPanel } from "@/components/ops18";
import { ReferralConsent26 } from "@/components/ops26";
import { useLang } from "@/lib/i18n";
const L287: Record<string, { title: string; sub: string; profiles: string; join: string }> = {
  en: { title: "Referral programme", sub: "Preview only — rewards are not live, no amount is promised, and who invited whom is not recorded yet. Sharing the link creates no reward or eligibility.", profiles: "Promoter profiles →", join: "Join as a promoter →" },
  bn: { title: "রেফারেল প্রোগ্রাম", sub: "শুধু প্রিভিউ — রিওয়ার্ড চালু হয়নি, কোনো পরিমাণের প্রতিশ্রুতি নেই, আর কে কাকে আমন্ত্রণ করেছে তাও রেকর্ড হয় না। লিংক শেয়ার করলে কোনো রিওয়ার্ড বা যোগ্যতা তৈরি হয় না।", profiles: "Promoter প্রোফাইল →", join: "Promoter হিসেবে যোগ দিন →" },
  hi: { title: "रेफ़रल कार्यक्रम", sub: "केवल प्रीव्यू — इनाम चालू नहीं हैं, किसी राशि का वादा नहीं है, और किसने किसे आमंत्रित किया यह दर्ज नहीं होता। लिंक साझा करने से कोई इनाम या पात्रता नहीं बनती।", profiles: "Promoter प्रोफ़ाइल →", join: "Promoter के रूप में जुड़ें →" },
  ne: { title: "रेफरल कार्यक्रम", sub: "प्रिभ्यु मात्र — इनाम चालु छैन, कुनै रकमको बाचा छैन, र कसले कसलाई आमन्त्रण गर्यो भन्ने रेकर्ड हुँदैन। लिङ्क सेयर गर्दा कुनै इनाम वा योग्यता बन्दैन।", profiles: "Promoter प्रोफाइल →", join: "Promoter का रूपमा जोडिनुहोस् →" },
};
export default function P() {
  const { lang } = useLang(); const d = L287[lang] || L287.en;
  return (<>
    <PageHero title={d.title} sub={d.sub} />
    <section className="sec"><div className="wrap" style={{ maxWidth: 860 }}>
      <ReferralPanel />
      <ReferralGuardsPanel />
      <ReferralConsent26 />
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 24 }}>
        <Link href="/creators" className="btn btn-ghost">{d.profiles}</Link>
        <Link href="/signup" className="btn btn-lime">{d.join}</Link>
      </div>
    </div></section>
  </>);
}
