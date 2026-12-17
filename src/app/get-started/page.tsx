"use client";
import Link from "next/link";
import { PageHero } from "@/components/ui";
import { OnboardChecklist30 } from "@/components/ops30";
import { Onboard53 } from "@/components/onboard53";
import { MASCOT_FINAL178 } from "@/lib/mascot-url224";
import { useLang, type Lang } from "@/lib/i18n";
// i270 get-started localised en/bn/hi/ne (was English-only shell); primary
// promoter CTA stays above the fold, browsing separate. Metadata in layout.
const L270: Record<Lang, Record<string, string>> = {
  en: { title: "Get started", sub: "Join as a promoter and apply to campaigns posted by Iftopia.", create: "Create promoter account", login: "Log in", browse: "Browse campaigns", more: "More details",
    pay: "Payment options shown across the site: bKash · Nagad · Binance — payout is requested from Payment Overview after earnings become Available.",
    stuck: "Stuck entering the site?", help: "Help centre", contact: "Contact", status: "Status", alt1: "Our chameleon mascot waving hello", alt2: "Our chameleon mascot jumping with joy", alt3: "Our chameleon mascot giving a thumbs up" },
  bn: { title: "শুরু করুন", sub: "Promoter হিসেবে যোগ দিয়ে Iftopia-র পোস্ট করা campaign-এ আবেদন করুন।", create: "Promoter account তৈরি করুন", login: "লগইন", browse: "Campaign দেখুন", more: "আরো detail",
    pay: "Site জুড়ে দেখানো payment মাধ্যম: bKash · Nagad · Binance — আয় Available হলে Payment Methods থেকে payout চাওয়া হয়।",
    stuck: "Site-এ ঢুকতে সমস্যা?", help: "Help centre", contact: "যোগাযোগ", status: "Status", alt1: "আমাদের chameleon mascot হাত নাড়ছে", alt2: "আমাদের chameleon mascot আনন্দে লাফাচ্ছে", alt3: "আমাদের chameleon mascot thumbs up দিচ্ছে" },
  hi: { title: "शुरू करें", sub: "Promoter बनकर Iftopia के पोस्ट किए campaign में आवेदन करें।", create: "Promoter account बनाएँ", login: "लॉग इन", browse: "Campaign देखें", more: "और details",
    pay: "Site पर दिखाए payment तरीके: bKash · Nagad · Binance — कमाई Available होने पर Payment Overview से payout माँगा जाता है।",
    stuck: "Site में घुसने में दिक्कत?", help: "Help centre", contact: "संपर्क", status: "Status", alt1: "हमारा chameleon mascot हाथ हिला रहा है", alt2: "हमारा chameleon mascot खुशी से कूद रहा है", alt3: "हमारा chameleon mascot thumbs up दे रहा है" },
  ne: { title: "सुरु गर्नुहोस्", sub: "Promoter बनेर Iftopia ले पोस्ट गरेका campaign मा आवेदन गर्नुहोस्।", create: "Promoter account बनाउनुहोस्", login: "लग इन", browse: "Campaign हेर्नुहोस्", more: "थप details",
    pay: "Site भरि देखाइएका payment तरिका: bKash · Nagad · Binance — आम्दानी Available भएपछि Payment Methods बाट payout मागिन्छ।",
    stuck: "Site मा छिर्न समस्या?", help: "Help centre", contact: "सम्पर्क", status: "Status", alt1: "हाम्रो chameleon mascot हात हल्लाउँदै", alt2: "हाम्रो chameleon mascot खुशीले उफ्रिँदै", alt3: "हाम्रो chameleon mascot thumbs up दिँदै" },
};
export default function P() {
  const { lang } = useLang(); const l = L270[lang];
  return (<><PageHero title={l.title} sub={l.sub} />
    <div className="wrap" style={{ padding: "10px 20px 60px" }}>
      <p style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center", margin: "6px 0 14px" }}>
        <Link href="/signup" className="btn btn-lime" style={{ minHeight: 48 }}>{l.create}</Link>
        <Link href="/login" className="btn btn-ghost" style={{ minHeight: 48 }}>{l.login}</Link>
        <Link href="/campaigns" className="btn btn-ghost" style={{ minHeight: 48 }}>{l.browse}</Link>
      </p>{/* i257 primary promoter CTA above the fold, browsing separate */}
      <img className="pose-mascot mascot-wave" src={MASCOT_FINAL178} alt={l.alt1} width={437} height={284} style={{ maxWidth: 220, height: "auto", display: "block", margin: "0 auto" }} />
      <Onboard53 />
      <details className="fold49"><summary>{l.more}</summary><div className="pose-strip"><img className="mascot-bounce" src={MASCOT_FINAL178} alt={l.alt2} width={437} height={284} loading="lazy" /><img className="mascot-bob" src={MASCOT_FINAL178} alt={l.alt3} width={437} height={284} loading="lazy" /></div>
      <OnboardChecklist30 />
      <p style={{ color: "var(--gray)", fontSize: 14, marginTop: 22 }}>{l.pay}</p>
      <p style={{ color: "var(--gray)", fontSize: 14 }}>{l.stuck} <Link href="/help">{l.help}</Link> · <Link href="/contact">{l.contact}</Link> · <Link href="/status">{l.status}</Link></p></details>
    </div></>);
}
