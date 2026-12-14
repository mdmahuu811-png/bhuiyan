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

const brandSteps = [["bs1t63","bs1d63"],["bs2t63","bs2d63"],["bs3t63","bs3d63"],["bs4t63","bs4d63"]];
const creatorSteps = [["cs1t63","cs1d63"],["cs2t63","cs2d63"],["cs3t63","cs3d63"],["cs4t63","cs4d63"]];

const catKey63: Record<string,string> = {"Comedy & Entertainment":"catComedy63","Beauty & Fashion":"catBeauty63","Food & Cooking":"catFood63","Tech & Gadgets":"catTech63","Sports & Fitness":"catSports63","Education":"catEdu63","Village & Lifestyle":"catVillage63","Business & Finance":"catBiz63","Music & Dance":"catMusic63"};
export default function Home() {
  const { t } = useLang(); const { user, demo } = useAuth();
  const [tab, setTab] = useState<"brand" | "creator">("brand");
  const steps = tab === "brand" ? brandSteps : creatorSteps;
  return (
    <>
      <JsonLd data={faqLd(faqs)} />
      {/* HERO */}
      <section className="hero home51 home54">
        <div className="wrap hero-in">
          {(user || demo) && <Link href="/dashboard" className="work56"><span aria-hidden>🧭</span><span><b>{t("hi56")}{user?.name ? `, ${user.name.split(" ")[0]}` : ""} · {t("work56")}</b><small>{t("work56Sub")}</small></span><b className="work56-cta">{t("work56Cta")}</b></Link>}
          {(user || demo) && <nav className="work57" aria-label={t("work56")}><Link href="/dashboard"><span aria-hidden>🔔</span><b>{t("work57a")}</b></Link><Link href="/dashboard/orders"><span aria-hidden>🧾</span><b>{t("work57b")}</b></Link><Link href="/campaigns"><span aria-hidden>🔎</span><b>{t("work57c")}</b></Link></nav>}
          <span className="hero-badge">✦ {t("heroBadge")}</span>
          <h1>{t("heroTitleA")} <em>{t("heroTitleB")}</em></h1>
          <p className="hero-sub">{t("heroSub")}</p>
          <form className="searchbar searchbar-simple" action="/creators" role="search">
            <input name="q" placeholder={t("searchPh")} aria-label={t("search")} autoComplete="off" />
            <button className="btn btn-purple" type="submit">{t("search")}</button>
          </form>
          <div className="popular51"><span>{t("popular51")}</span>{categories.slice(0,5).map((c)=><Link key={c.name} href={`/creators?q=${encodeURIComponent(c.name)}`}>{c.name}</Link>)}</div>
          <p className="do54">{t("do54")}</p>
          <div className="quick54">
            <Link href="/creators" className="quick54-card"><span aria-hidden>🔎</span><b>{t("find54")}</b><small>{t("find54Sub")}</small></Link>
            <Link href="/get-started" className="quick54-card"><span aria-hidden>📣</span><b>{t("start54")}</b><small>{t("start54Sub")}</small></Link>
          </div>
          <p className="lang54">{t("lang54")}</p>
          <div className="steps56" aria-label={t("chipHow56")}>
            <div><b>{t("step56a")}</b><small>{t("step56aSub")}</small></div>
            <div><b>{t("step56b")}</b><small>{t("step56bSub")}</small></div>
            <div><b>{t("step56c")}</b><small>{t("step56cSub")}</small></div>
          </div>
          <p className="trust57">🛡️ {t("trust57")}</p>
          <nav className="strip58 strip63" aria-label={t("simple63Note")}>
            <Link href="/campaigns"><span aria-hidden>📣</span><b>{t("browse63")}</b><small>{t("browse63Sub")}</small></Link>
            <Link href="/creators"><span aria-hidden>🔎</span><b>{t("find63")}</b><small>{t("find63Sub")}</small></Link>
            <Link href="/view-verification"><span aria-hidden>✓</span><b>{t("proof63")}</b><small>{t("proof63Sub")}</small></Link>
          </nav>
          <p className="views58 note63">👀 {t("note63")}</p>
          <p className="hero-quiet"><Link href="/signup">{t("earnBtn")} →</Link></p>
          <figure className="ifto57"><img className="hero-mascot mascot-bob" src={MASCOT_POSE_MEGAPHONE} alt={t("mascotAlt")} width={640} height={427} loading="lazy" /><figcaption><b>{t("ifto57")}</b> <span className="ai-pill56">AI</span><small>{t("ifto57Sub")}</small></figcaption></figure>
          <p className="hero-note">◐ {SITE_STATS.demoCreators} {t("demoCreators63")} · {t("simple48Note")}</p>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow">{t("catEyebrow63")}</span>
            <h2>{t("homeCatTitle")}</h2>
            
          </div>
          <div className="cat-row">
            {categories.map((c) => (
              <Link key={c.name} href="/categories" className="cat-chip"><span aria-hidden>{c.icon}</span>{t(catKey63[c.name] ?? c.name)}</Link>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED CREATORS */}
      <section className="sec" style={{ background: "var(--lav)", paddingTop: 72 }}>
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow">{t("featEyebrow63")}</span>
            <h2>{t("homeFeatTitle")}</h2>
            
          </div>
          <div className="grid3">
            {creators.slice(0, 3).map((c) => <CreatorCard key={c.id} c={c} />)}
          </div>
          <div style={{ textAlign: "center", marginTop: 44 }}>
            <Link href="/creators" className="btn btn-purple">{t("viewAllCreators63")}</Link>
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
            <div className="tabs" role="tablist">
              <button className={tab === "brand" ? "on" : ""} onClick={() => setTab("brand")}>{t("forBrands63")}</button>
              <button className={tab === "creator" ? "on" : ""} onClick={() => setTab("creator")}>{t("forCreators63")}</button>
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

      {/* CAMPAIGNS */}
      <section className="sec" style={{ background: "#fffbf5" }}>
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow">{t("campEyebrow63")}</span>
            <h2>{t("homeLiveTitle")}</h2>
            
          </div>
          <div className="grid3">
            {campaigns.slice(0, 3).map((c) => <CampaignCard key={c.id} c={c} />)}
          </div>
          <div style={{ textAlign: "center", marginTop: 44 }}>
            <Link href="/campaigns" className="btn btn-ghost">{t("seeAllCamp63")}</Link>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow">{t("pricingEyebrow63")}</span>
            <h2>{t("homePriceTitle")}</h2>
            
          </div>
          <div className="grid3" style={{ maxWidth: 980, margin: "0 auto" }}>
            <div className="card plan">
              <h3>{t("creatorFree63")}</h3>
              <div className="amt">৳0</div>
              <ul>
                <li>{t("publicProfile63")}</li>
                <li>{t("applyLive63")}</li>
                <li>{t("portfolio363")}</li>
                <li>{t("walletPayout63")}</li>
              </ul>
              <Link href="/signup" className="btn btn-ghost" style={{ width: "100%" }}>{t("joinFree63")}</Link>
            </div>
            <div className="card plan hot">
              <span className="chip" style={{ background: "var(--lime)", color: "#1a2e05" }}>{t("previewPlan63")}</span>
              <h3 style={{ marginTop: 14 }}>{t("creatorPro63")}</h3>
              <div className="amt">৳999<span style={{ fontSize: 16, fontWeight: 600 }}>{t("perYear63")}</span></div>
              <ul>
                <li>{t("unlimitedPortfolio63")}</li>
                <li>{t("moreApps63")}</li>
                <li>{t("proNever63")}</li>
                <li>{t("heldProcess63")}</li>
              </ul>
              <Link href="/signup" className="btn btn-lime" style={{ width: "100%" }}>{t("goPro63")}</Link>
            </div>
            <div className="card plan">
              <h3>{t("forBrands63")}</h3>
              <div className="amt">{t("per1m63")}</div>
              <ul>
                <li>{t("payPer63")}</li>
                <li>{t("heldApproval63")}</li>
                <li>{t("filterDistrict63")}</li>
                <li>{t("dedicatedSupport63")}</li>
              </ul>
              <Link href="/signup" className="btn btn-purple" style={{ width: "100%" }}>{t("startCampaign63")}</Link>
            </div>
          </div>
        </div>
      </section>

      {/* CALCULATOR + TRUST */}
      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap"><ViewsCalculator compact />
          <div style={{ textAlign: "center", marginTop: 24, display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/trust" className="btn btn-ghost">{t("trustCentre63")}</Link>
            <Link href="/pricing" className="btn btn-ghost">{t("fullPricing63")}</Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow">FAQ</span>
            <h2>{t("homeFaqTitle")}</h2>
          </div>
          <Faq items={[1,2,3,4,5].map((n) => ({ q: t(`faq${n}q63`), a: t(`faq${n}a63`) }))} />
          <div style={{ textAlign: "center", marginTop: 32 }}>
            <Link href="/help" className="btn btn-ghost">{t("helpCentre63")}</Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: "0 0 84px" }}>
        <div className="wrap">
          <div className="cta">
            <div>
              <h2>{t("homeCtaTitle")}</h2>
              <p>{t("ctaSub63")}</p>
            </div>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
              <Link href="/signup" className="btn btn-lime">{t("getStartedFree63")}</Link>
              </div>
          </div>
        </div>
      </section>
    </>
  );
}
