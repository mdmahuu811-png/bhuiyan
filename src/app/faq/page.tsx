"use client";
// i212: /faq is a real route. Before this it fell into [username]
// ("@faq | Iftopia" -> Creator not found) because no faq folder
// existed and "faq" was missing from RESERVED_USERNAMES.
// i272 hero sub and both buttons follow the interface language in
// en/bn/hi/ne (were English-only). This page keeps five questions;
// the homepage FAQ stays exactly two by owner lock.
import Link from "next/link";
import { Faq, PageHero } from "@/components/ui";
import { useLang, type Lang } from "@/lib/i18n";
import { JsonLd } from "@/components/seo";
import { faqLd } from "@/lib/seo"; // i223 FAQPage structured data matching visible questions

const L272: Record<Lang, Record<string, string>> = {
  en: { sub: "Iftopia — logo promotion, paid per million counted views.", help: "Help Centre" },
  bn: { sub: "Iftopia — লোগো প্রমোশন, প্রতি মিলিয়ন counted views-এ payment।", help: "সাহায্য কেন্দ্র" },
  hi: { sub: "Iftopia — लोगो प्रमोशन, प्रति मिलियन counted views पर payment।", help: "सहायता केंद्र" },
  ne: { sub: "Iftopia — लोगो प्रमोसन, प्रति मिलियन counted views मा payment।", help: "सहायता केन्द्र" },
};

export default function FaqPage212() {
  const { lang, t } = useLang();
  const items = [1, 2, 3, 4, 5].map((n) => ({ q: t(`faq${n}q63`), a: t(`faq${n}a63`) }));
  return (
    <>
      <JsonLd data={faqLd(items)} />{/* i223 */}
      <PageHero title={t("homeFaqTitle")} sub={L272[lang].sub} />
      <section className="sec ifto212-faq" style={{ paddingTop: 48 }}>
        <div className="wrap">
          <Faq items={items} />
          <p style={{ textAlign: "center", marginTop: 36 }}>
            <Link className="btn btn-ghost" href="/help">{L272[lang].help}</Link>{" "}
            <Link className="btn btn-purple" href="/campaigns">{t("browseCampaigns")}</Link>
          </p>
        </div>
      </section>
    </>
  );
}
