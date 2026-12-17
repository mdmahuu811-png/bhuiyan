"use client";
import Link from "next/link";
import { useLang } from "@/lib/i18n";
import { campaigns } from "@/lib/data";
import { Faq } from "@/components/ui";
import { JsonLd } from "@/components/seo";
import { faqLd } from "@/lib/seo";

const creatorSteps = [["cs1t63","cs1d63"],["cs2t63","cs2d63"],["cs3t63","cs3d63"],["cs4t63","cs4d63"]];

export default function Home() {
  const { t } = useLang(); // i123 signed-in welcome cards removed from home, dashboard is the place
  const steps = creatorSteps; // i119 promoter-only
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
          <div className="home133-cats"><Link href="/categories">{t("catFood63")}</Link><Link href="/categories">{t("catBeauty63")}</Link><Link href="/categories">{t("catTech63")}</Link><Link href="/categories">{t("catComedy63")}</Link></div>
          <p className="home120-trust home133-trust">{t("trust120")}</p>
        </div>
      </section>


      {/* i126 slim platform/trust row + campaign preview, Ajgubi order; no such label anywhere on home */}
      <section className="sec sec68 home124-sec home125-sec home126-sec home304-sec home305-sec" style={{ background: "var(--lav)" }} data-avoid-mascot220>{/* i222 mascot never covers home campaign heading/cards */}
        <div className="wrap">
          <div className="home125-trust" aria-label={t("trust125")}>
            <span>Facebook</span><span>TikTok</span><span>YouTube</span>
            <b>{t("trust125")}</b>
          </div>
          <div className="sec-head">
            <span className="eyebrow">{t("campEyebrow63")}</span>
            <h2>{t("homeLiveTitle")}</h2>
          </div>
          {/* i127 plain text rows only, plain rows only */}
          <div className="home133-cards home139-cards home144-cards">
            {campaigns.slice(0, 4).map((c, i) => (
              <Link key={i} href="/campaigns" className="home133-card">
                <span className={`home133-photo p${i + 1}`} aria-hidden>{(c.platform || "Iftopia").split(" ")[0]}</span>
                <span className="badge gray">{t("sample63")}</span>{/* i311 home samples labelled Sample */}
                <b>{t(`camp${(i % 3) + 1}t63`)}</b>
                <span>{`$${Number(c.ratePerMillion).toFixed(2)} ${t("perMillion")}`}</span><small>{t("sampleBrief328")}</small>{/* i219 rate spacing in DOM text */}
                <small>{c.platform}</small>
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
          <p className="flow328" aria-label={t("flow328")}>{t("flow328")}</p>{/* i328 promoter workflow narrative */}
        </div>
      </section>

      {/* PRICING + CALCULATOR — one calm money section (Iteration 66) */}
      <section className="sec sec66 home304-price home305-price">
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow">{t("pricingEyebrow63")}</span>
            <h2>{t("homePriceTitle")}</h2>
            
          </div>
          <p className="home125-price home126-price">{t("price125")} <Link href="/campaigns">{t("extra126")}</Link></p>
          <div className="home126-price-rows"><span>{t("home126")}</span><span>bKash · Nagad · Binance</span><span>USD ($)</span></div>
          <p className="price220-pipe">Pending → Available → My Wallet payout</p><p className="money328"><span>{t("pend328")}</span><span>{t("avail328")}</span></p>{/* i220 honest payout pipeline, no invented fee/minimum */}
          {/* i119 calculator trimmed, pricing simple */}
        </div>
      </section>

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
