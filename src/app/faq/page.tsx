"use client";
// i212: /faq is a real route. Before this it fell into [username]
// ("@faq | Iftopia" -> Creator not found) because no faq folder
// existed and "faq" was missing from RESERVED_USERNAMES.
import Link from "next/link";
import { Faq, PageHero } from "@/components/ui";
import { useLang } from "@/lib/i18n";
import { JsonLd } from "@/components/seo";
import { faqLd } from "@/lib/seo"; // i223 FAQPage structured data matching visible questions

export default function FaqPage212() {
  const { t } = useLang();
  const items = [1, 2, 3, 4, 5].map((n) => ({ q: t(`faq${n}q63`), a: t(`faq${n}a63`) }));
  return (
    <>
      <JsonLd data={faqLd(items)} />{/* i223 */}
      <PageHero title={t("homeFaqTitle")} sub="Iftopia — logo promotion, paid per million counted views." />
      <section className="sec ifto212-faq" style={{ paddingTop: 48 }}>
        <div className="wrap">
          <Faq items={items} />
          <p style={{ textAlign: "center", marginTop: 36 }}>
            <Link className="btn btn-ghost" href="/help">Help Centre</Link>{" "}
            <Link className="btn btn-purple" href="/campaigns">Browse campaigns</Link>
          </p>
        </div>
      </section>
    </>
  );
}
