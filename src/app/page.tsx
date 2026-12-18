"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useLang } from "@/lib/i18n";
import { campaigns, campaignRate } from "@/lib/data";
import { fetchCampaigns } from "@/lib/store";
import { Faq } from "@/components/ui";
import { JsonLd } from "@/components/seo";
import { faqLd } from "@/lib/seo";

const creatorSteps = [["cs1t63","cs1d63"],["cs2t63","cs2d63"],["cs3t63","cs3d63"],["cs4t63","cs4d63"]];

export default function Home() {
  const { t } = useLang(); // i123 signed-in welcome cards removed from home, dashboard is the place
  const steps = creatorSteps; // i119 promoter-only
  const [money402, setMoney402] = useState("");
  useEffect(() => { fetchCampaigns().then(({ items, live }) => { const rates = items.filter((c) => live && !c.id.startsWith("demo-") && !c.id.startsWith("sample-")).map(campaignRate).filter((r) => r > 0); if (rates.length) { const lo = Math.min(...rates), hi = Math.max(...rates); setMoney402(lo === hi ? `$${lo.toLocaleString("en-US")}` : `$${lo.toLocaleString("en-US")}–$${hi.toLocaleString("en-US")}`); } }).catch(() => {}); }, []); // i402 money line from live campaign rate range, display only
  return (
    <>
      <JsonLd data={faqLd([1,2].map((n) => ({ q: t(`faq${n}q63`), a: t(`faq${n}a63`) })))} />{/* i317 structured data = the exact visible localised home FAQ 2, one source */}
      {/* HERO */}
      <section className="hero home51 home54 home139 home144 home298 home302 home303 home304 home305">
        <div className="wrap hero-in">
          {/* i122 signed-in welcome moved below hero, hero stays clean */}
          <span className="hero-badge home139-badge home298-badge home304-badge home305-badge">{t("heroBadge")}</span>
          <h1 aria-label={`${t("heroTitleA")} ${t("heroTitleB")}`}>{t("heroTitleA")}{" "}<em>{t("heroTitleB")}</em></h1> {/* i221 hero221 accessible spacing */} {/* i211 spacing never swallowed */}
          <p className="hero-sub">{t("heroSub")}</p>
          <div className="home120-cta home121-cta"><Link href="/signup" className="btn btn-purple">{t("heroCta120")}</Link><Link href="/campaigns" className="btn btn-ghost">{t("heroBrowse120")}</Link></div>
          <div className="home133-cats"><Link href="/categories/food-and-cooking">{t("catFood63")}</Link><Link href="/categories/beauty-and-fashion">{t("catBeauty63")}</Link><Link href="/categories/tech-and-gadgets">{t("catTech63")}</Link><Link href="/categories/comedy-and-entertainment">{t("catComedy63")}</Link></div>{/* i398 chips go to their category, not all to index */}
        </div>
      </section>


      {/* i126 slim platform/trust row + campaign preview, Ajgubi order; no such label anywhere on home */}
      <section className="sec sec68 home124-sec home125-sec home126-sec home304-sec home305-sec" style={{ background: "var(--lav)" }} data-avoid-mascot220>{/* i222 mascot never covers home campaign heading/cards */}
        <div className="wrap">
          <div className="home125-trust"><span>Facebook</span><span>TikTok</span><span>YouTube</span></div>
          <div className="sec-head">
            <span className="eyebrow">{t("campEyebrow63")}</span>
            <h2>{t("homeLiveTitle")}</h2>{money402 && <p className="home402-money"><b>{money402}</b> {t("perMillion")}</p>}
          </div>
          {/* i127 plain text rows only, plain rows only */}
          <div className="home133-cards home139-cards home144-cards">
            {campaigns.slice(0, 3).map((c, i) => (
              <Link key={c.id} href={`/campaigns/${encodeURIComponent(c.id)}`} className="home133-card">
                <span className={`home133-photo p${i + 1}`} aria-hidden>{(c.platform || "Iftopia").split(" ")[0]}</span>
                <b>{t(`camp${(i % 3) + 1}t63`)}</b>
              </Link>
            ))}
          </div>
          <div className="browse68">
            <Link href="/campaigns" className="btn btn-ghost">{t("seeAllCamp63")}</Link>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="sec home293-how home299-how home302-how home304-how home305-how">
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow">{t("howEyebrow63")}</span>
            <h2>{t("homeHowTitle")}</h2>
            
          </div>
          {/* i119 brand/creator toggle removed, promoter-only */}
          <div className="grid4 home293-steps">
            {steps.map(([title, desc], i) => (
              <div key={title} className="card step">
                <div className="step-num">{i + 1}</div>
                <h3>{t(title)}</h3><p>{t(desc)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* i392 blank pricing heading section removed (content was trimmed i119);
          pricing lives on /pricing — no empty section on home */}
      {/* FAQ + START — one calm closing section (Iteration 67) */}
      <section className="sec sec67 home123-close home124-close home293-close home304-close home305-close">
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow">FAQ</span>
            <h2>{t("homeFaqTitle")}</h2>
          </div>
          <Faq items={[1,2].map((n) => ({ q: t(`faq${n}q63`), a: t(`faq${n}a63`) }))} />
          <div className="close67">
            <Link href="/signup" className="btn btn-purple">{t("getStartedFree63")}</Link>
            <Link href="/faq" className="btn btn-ghost">FAQ</Link><Link href="/help" className="btn btn-ghost">{t("helpCentre63")}</Link>{/* i219 prominent /faq CTA, home FAQ2 owner lock kept */}
          </div>
        </div>
      </section>

    </>
  );
}

