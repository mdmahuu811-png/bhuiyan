"use client";
import Link from "next/link";
import { MASCOT_FINAL178 } from "@/lib/mascot-url224";
import { useLang } from "@/lib/i18n";
// i276 rounds436-440: not-found localised en/bn/hi/ne, recovery links kept.
const L276: Record<string, { h: string; p: string; home: string; prom: string; help: string; camp: string; alt: string }> = {
  en: { h: "Page not found", p: "The page moved or never existed. Let us get you back to promoters and campaigns.", home: "Home", prom: "Promoters", help: "Help Centre", camp: "Campaigns", alt: "Our chameleon mascot thinking" },
  bn: { h: "পেজ পাওয়া যায়নি", p: "পেজটি সরে গেছে বা কখনো ছিলই না। promoter ও campaign-এ ফিরে যান।", home: "হোম", prom: "Promoter", help: "সহায়তা কেন্দ্র", camp: "Campaign", alt: "আমাদের গিরগিটি mascot ভাবছে" },
  hi: { h: "पेज नहीं मिला", p: "पेज हट गया है या कभी था ही नहीं। promoter और campaign पर वापस जाएँ।", home: "होम", prom: "Promoter", help: "सहायता केंद्र", camp: "Campaign", alt: "हमारा गिरगिट mascot सोच रहा है" },
  ne: { h: "पृष्ठ भेटिएन", p: "पृष्ठ सरेको छ वा कहिल्यै थिएन। promoter र campaign मा फर्किनुहोस्।", home: "होम", prom: "Promoter", help: "सहायता केन्द्र", camp: "Campaign", alt: "हाम्रो छेपारो mascot सोच्दैछ" },
};
export function NotFound276() {
  const { lang } = useLang();
  const d = L276[lang] || L276.en;
  return (<div className="wrap empty nf292" style={{ padding: "64px 24px" }}><p className="nf292-brand">Iftopia · 404</p><img className="empty-mascot mascot-sway" src={MASCOT_FINAL178} alt={d.alt} width={560} height={373} />
    <h1>{d.h}</h1><p>{d.p}</p>
    <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}><Link className="btn btn-purple" href="/">{d.home}</Link>
    <Link className="btn btn-ghost" href="/creators">{d.prom}</Link><Link className="btn btn-ghost" href="/help">{d.help}</Link><Link className="btn btn-ghost" href="/campaigns">{d.camp}</Link></div></div>);
}
