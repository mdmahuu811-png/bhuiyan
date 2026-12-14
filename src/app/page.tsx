"use client";
import Link from "next/link";
import { useState } from "react";
import { useLang } from "@/lib/i18n";
import { creators, categories, campaigns, faqs, SITE_STATS } from "@/lib/data";
import { CreatorCard, CampaignCard, Faq } from "@/components/ui";
import ViewsCalculator from "@/components/calc";
import { slugify } from "@/lib/data";
import { JsonLd } from "@/components/seo";
import { faqLd } from "@/lib/seo";
import { MASCOT_POSE_MEGAPHONE } from "@/lib/mascot";
import { useAuth } from "@/lib/auth";
import { LineIcon } from "@/components/line-icon";

const brandSteps = [["bs1t63","bs1d63"],["bs2t63","bs2d63"],["bs3t63","bs3d63"],["bs4t63","bs4d63"]];
const creatorSteps = [["cs1t63","cs1d63"],["cs2t63","cs2d63"],["cs3t63","cs3d63"],["cs4t63","cs4d63"]];

const catKey63: Record<string,string> = {"Comedy & Entertainment":"catComedy63","Beauty & Fashion":"catBeauty63","Food & Cooking":"catFood63","Tech & Gadgets":"catTech63","Sports & Fitness":"catSports63","Education":"catEdu63","Village & Lifestyle":"catVillage63","Business & Finance":"catBiz63","Music & Dance":"catMusic63"};
export default function Home() {
  const { t } = useLang(); const { user, demo } = useAuth();
  const [tab, setTab] = useState<"brand" | "creator">("creator");
  const steps = tab === "brand" ? brandSteps : creatorSteps;
  return (
    <>
      <JsonLd data={faqLd(faqs)} />
      {/* HERO */}
      <section className="hero home51 home54">
        <div className="wrap hero-in">
          {(user || demo) && <Link href="/dashboard/campaigns" className="work56"><LineIcon name="compass" size={22} /><span><b>{t("hi56")}{user?.name ? `, ${user.name.split(" ")[0]}` : ""} · {t("work56")}</b><small>{t("work56Sub")}</small></span><b className="work56-cta">{t("work56Cta")}</b></Link>}
          {(user || demo) && <nav className="work57" aria-label={t("work56")}><Link href="/dashboard/campaigns"><LineIcon name="bell" size={20} /><b>{t("work57a")}</b></Link><Link href="/dashboard/orders"><LineIcon name="receipt" size={20} /><b>{t("work57b")}</b></Link><Link href="/campaigns"><LineIcon name="search" size={20} /><b>{t("work57c")}</b></Link></nav>}
          <span className="hero-badge">{t("heroBadge")}</span>
          <h1>{t("heroTitleA")} <em>{t("heroTitleB")}</em></h1>
          <p className="hero-sub">{t("heroSub")}</p>
          <form className="searchbar searchbar-simple" action="/campaigns" role="search">
            <span className="search-icon72"><LineIcon name="search" size={19} /></span><input name="q" placeholder={t("searchPh")} aria-label={t("search")} autoComplete="off" />
            <button className="btn btn-purple" type="submit">{t("search")}</button>
          </form>
          <div className="popular51"><span>{t("popular51")}</span>{categories.slice(0,5).map((c)=><Link key={c.name} href={`/campaigns?q=${encodeURIComponent(c.name)}`}>{t(catKey63[c.name] ?? c.name)}</Link>)}</div>
          <nav className="strip58 strip64 strip65 strip70" aria-label={t("simple64Note")}>
            <Link href="/campaigns"><LineIcon name="megaphone" size={20} /><b>{t("browse69")}</b><small>{t("browse69Sub")}</small></Link>
            <Link href="/view-verification"><LineIcon name="check" size={20} /><b>{t("proof63")}</b><small>{t("proof63Sub")}</small></Link>
            <Link href="/signup"><LineIcon name="clapper" size={20} /><b>{t("join70")}</b><small>{t("join70Sub")}</small></Link>
          </nav>
          <p className="calm70">{t("calm70")}</p>
          <p className="views58 note64 calm65">{t("calm65")} · {SITE_STATS.demoCreators} {t("demoCreators63")}</p>
          <figure className="ifto57 ifto65"><img className="hero-mascot mascot-bob" src={MASCOT_POSE_MEGAPHONE} alt={t("mascotAlt")} width={640} height={427} loading="lazy" /><figcaption><b>{t("ifto57")}</b> <span className="ai-pill56">AI</span><small>{t("ifto57Sub")}</small></figcaption></figure>
        </div>
      </section>

      {/* CREATORS + CAMPAIGNS — one calm browse section (Iteration 68) */}
      <section className="sec sec68" style={{ background: "var(--lav)", paddingTop: 72 }}>
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow">{t("featEyebrow63")}</span>
            <h2>{t("homeFeatTitle")}</h2>
          </div>
          <p className="calm68">{t("calm68")}</p><p className="calm69">{t("calm69")}</p>
          <div className="grid3">
            {creators.slice(0, 3).map((c) => <CreatorCard key={c.id} c={c} />)}
          </div>
          <h3 className="sub68">{t("homeLiveTitle")}</h3>
          <div className="grid3">
            {campaigns.slice(0, 3).map((c) => <CampaignCard key={c.id} c={c} />)}
          </div>
          <div className="browse68">
            <Link href="/creators" className="btn btn-purple">{t("viewAllCreators63")}</Link>
            <Link href="/campaigns" className="btn btn-ghost">{t("seeAllCamp63")}</Link>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow">{t("howEyebrow63")}</span>
            <h2>{t("homeHowTitle")}</h2>
            
          </div>
          <div style={{ textAlign: "center" }}>
            <div className="tabs" role="tablist" aria-label={t("howEyebrow63")}>
              <button type="button" role="tab" aria-selected={tab === "brand"} className={tab === "brand" ? "on" : ""} onClick={() => setTab("brand")}>{t("howCamp80")}</button>
              <button type="button" role="tab" aria-selected={tab === "creator"} className={tab === "creator" ? "on" : ""} onClick={() => setTab("creator")}>{t("forCreators63")}</button>
            </div>
          </div>
          <div className="grid4">
            {steps.map(([title, desc], i) => (
              <div key={title} className="card step">
                <div className="step-num">{i + 1}</div>
                <h3>{t(title)}</h3><p>{t(desc)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING + CALCULATOR — one calm money section (Iteration 66) */}
      <section className="sec sec66">
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow">{t("pricingEyebrow63")}</span>
            <h2>{t("homePriceTitle")}</h2>
            
          </div>
          <p className="calm66">{t("calm66")}</p>
          <div className="grid3" style={{ maxWidth: 980, margin: "0 auto" }}>
            <div className="card plan">
              <h3>{t("creatorFree63")}</h3>
              <div className="amt">$0</div>
              <ul>
                <li>{t("publicProfile63")}</li>
                <li>{t("applyLive63")}</li>
                <li>{t("portfolio363")}</li>
                <li>{t("walletPayout63")}</li>
              </ul>
              <Link href="/signup" className="btn btn-ghost" style={{ width: "100%" }}>{t("joinFree63")}</Link>
            </div>
            <div className="card plan hot">
              <span className="chip chip72">{t("previewPlan63")}</span>
              <h3 style={{ marginTop: 14 }}>{t("creatorPro63")}</h3>
              <div className="amt">$8<span style={{ fontSize: 16, fontWeight: 600 }}>{t("perYear63")}</span></div>
              <ul>
                <li>{t("unlimitedPortfolio63")}</li>
                <li>{t("moreApps63")}</li>
                <li>{t("proNever63")}</li>
                <li>{t("heldProcess63")}</li>
              </ul>
              <Link href="/signup" className="btn btn-purple" style={{ width: "100%" }}>{t("goPro63")}</Link>
            </div>
            <div className="card plan">
              <h3>{t("promoterEarn80")}</h3>
              <div className="amt">{t("per1m63")}</div>
              <ul>
                <li>{t("payPer63")}</li>
                <li>{t("heldApproval63")}</li>
                <li>{t("filterDistrict63")}</li>
                <li>{t("dedicatedSupport63")}</li>
              </ul>
              <Link href="/campaigns" className="btn btn-purple" style={{ width: "100%" }}>{t("startCampaign63")}</Link>
            </div>
          </div>
          <div className="calc66"><ViewsCalculator compact /></div>
        </div>
      </section>

      {/* FAQ + START — one calm closing section (Iteration 67) */}
      <section className="sec sec67">
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow">FAQ</span>
            <h2>{t("homeFaqTitle")}</h2>
          </div>
          <p className="calm67">{t("calm67")}</p>
          <Faq items={[1,2,3,4,5].map((n) => ({ q: t(`faq${n}q63`), a: t(`faq${n}a63`) }))} />
          <div className="close67">
            <Link href="/help" className="btn btn-ghost">{t("helpCentre63")}</Link>
            <Link href="/signup" className="btn btn-purple">{t("getStartedFree63")}</Link>
          </div>
        </div>
      </section>

    </>
  );
}
