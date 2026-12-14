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

const brandSteps = [
  ["Post your campaign", "Tell us your brand, budget and the kind of creators you want. Your money is held by the platform under the order terms."],
  ["Pick your creators", "Review verified profiles, followers, reach and prices. Approve only the creators who fit your brand."],
  ["Logo goes live", "Creators place your logo in their regular videos and submit the live post link as proof."],
  ["Pay for counted views", "Views are counted from the live link into a dated ledger. Payment follows the order terms and evidence review — not promises."],
];
const creatorSteps = [
  ["Create your profile", "Add your Facebook, TikTok, YouTube or Instagram accounts, portfolio and packages."],
  ["Get verified", "Submit your profile for review. Verified creators get the badge brands trust."],
  ["Apply to campaigns", "Browse live brand campaigns and apply with one tap. Or wait for brands to hire you directly."],
  ["Earn & withdraw", "Place the logo, submit proof, get paid to your wallet. Withdraw to bKash, Nagad, Rocket, Upay or bank."],
];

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
          <nav className="strip58" aria-label={t("simple58Note")}>
            <Link href="/get-started"><span aria-hidden>📱</span><b>{t("app58")}</b><small>{t("app58Sub")}</small></Link>
            <Link href="/dashboard/notifications"><span aria-hidden>🔔</span><b>{t("notif58")}</b><small>{t("notif58Sub")}</small></Link>
            <Link href="/pricing"><span aria-hidden>💜</span><b>{t("price58")}</b><small>{t("price58Sub")}</small></Link>
          </nav>
          <p className="views58">👀 {t("views58")}</p>
          <nav className="strip58 strip60" aria-label={t("simple60Note")}>
            <Link href="/status"><span aria-hidden>🟢</span><b>{t("status60")}</b><small>{t("status60Sub")}</small></Link>
            <Link href="/accessibility"><span aria-hidden>♿</span><b>{t("access60")}</b><small>{t("access60Sub")}</small></Link>
            <Link href="/privacy"><span aria-hidden>🍪</span><b>{t("cookie60")}</b><small>{t("cookie60Sub")}</small></Link>
          </nav>
          <p className="views58 verify60">✓ {t("verify60")}</p>
          <p className="hero-quiet"><Link href="/signup">{t("earnBtn")} →</Link></p>
          <figure className="ifto57"><img className="hero-mascot mascot-bob" src={MASCOT_POSE_MEGAPHONE} alt={t("mascotAlt")} width={640} height={427} loading="lazy" /><figcaption><b>{t("ifto57")}</b> <span className="ai-pill56">AI</span><small>{t("ifto57Sub")}</small></figcaption></figure>
          <p className="hero-note">◐ {SITE_STATS.demoCreators} demo creators · {t("simple48Note")}</p>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow">Categories</span>
            <h2>{t("homeCatTitle")}</h2>
            
          </div>
          <div className="cat-row">
            {categories.map((c) => (
              <Link key={c.name} href="/categories" className="cat-chip"><span aria-hidden>{c.icon}</span>{c.name}</Link>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED CREATORS */}
      <section className="sec" style={{ background: "var(--lav)", paddingTop: 72 }}>
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow">Featured Creators · Sample profiles</span>
            <h2>{t("homeFeatTitle")}</h2>
            
          </div>
          <div className="grid3">
            {creators.slice(0, 3).map((c) => <CreatorCard key={c.id} c={c} />)}
          </div>
          <div style={{ textAlign: "center", marginTop: 44 }}>
            <Link href="/creators" className="btn btn-purple">View All Creators →</Link>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow">How It Works</span>
            <h2>{t("homeHowTitle")}</h2>
            
          </div>
          <div style={{ textAlign: "center" }}>
            <div className="tabs" role="tablist">
              <button className={tab === "brand" ? "on" : ""} onClick={() => setTab("brand")}>For Brands</button>
              <button className={tab === "creator" ? "on" : ""} onClick={() => setTab("creator")}>For Creators</button>
            </div>
          </div>
          <div className="grid4">
            {steps.map(([title, desc], i) => (
              <div key={title} className="card step">
                <div className="step-num">{i + 1}</div>
                <h3>{title}</h3><p>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CAMPAIGNS */}
      <section className="sec" style={{ background: "#fffbf5" }}>
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow">Campaigns · Sample listings</span>
            <h2>{t("homeLiveTitle")}</h2>
            
          </div>
          <div className="grid3">
            {campaigns.slice(0, 3).map((c) => <CampaignCard key={c.id} c={c} />)}
          </div>
          <div style={{ textAlign: "center", marginTop: 44 }}>
            <Link href="/campaigns" className="btn btn-ghost">See All Campaigns →</Link>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow">Pricing</span>
            <h2>{t("homePriceTitle")}</h2>
            
          </div>
          <div className="grid3" style={{ maxWidth: 980, margin: "0 auto" }}>
            <div className="card plan">
              <h3>Creator Free</h3>
              <div className="amt">৳0</div>
              <ul>
                <li>Public creator profile</li>
                <li>Apply to live campaigns</li>
                <li>3 portfolio items</li>
                <li>Wallet &amp; local payouts</li>
              </ul>
              <Link href="/signup" className="btn btn-ghost" style={{ width: "100%" }}>Join Free</Link>
            </div>
            <div className="card plan hot">
              <span className="chip" style={{ background: "var(--lime)", color: "#1a2e05" }}>Preview plan</span>
              <h3 style={{ marginTop: 14 }}>Creator Pro</h3>
              <div className="amt">৳999<span style={{ fontSize: 16, fontWeight: 600 }}> / year</span></div>
              <ul>
                <li>Unlimited portfolio</li>
                <li>More campaign applications</li>
                <li>Pro never buys search position or match score</li>
                <li>Platform held-payment process</li>
              </ul>
              <Link href="/signup" className="btn btn-lime" style={{ width: "100%" }}>Go Pro</Link>
            </div>
            <div className="card plan">
              <h3>For Brands</h3>
              <div className="amt">Per 1M views</div>
              <ul>
                <li>Pay per million counted views (terms agreed per campaign)</li>
                <li>Held payment until approval</li>
                <li>Filter by district &amp; category</li>
                <li>Dedicated campaign support</li>
              </ul>
              <Link href="/signup" className="btn btn-purple" style={{ width: "100%" }}>Start a Campaign</Link>
            </div>
          </div>
        </div>
      </section>

      {/* CALCULATOR + TRUST */}
      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap"><ViewsCalculator compact />
          <div style={{ textAlign: "center", marginTop: 24, display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/trust" className="btn btn-ghost">Visit the Trust Centre →</Link>
            <Link href="/pricing" className="btn btn-ghost">See full pricing →</Link>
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
          <Faq items={faqs} />
          <div style={{ textAlign: "center", marginTop: 32 }}>
            <Link href="/help" className="btn btn-ghost">Visit Help Centre →</Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: "0 0 84px" }}>
        <div className="wrap">
          <div className="cta">
            <div>
              <h2>{t("homeCtaTitle")}</h2>
              <p>Join as a brand or a creator — it takes two minutes.</p>
            </div>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
              <Link href="/signup" className="btn btn-lime">Get Started Free</Link>
              </div>
          </div>
        </div>
      </section>
    </>
  );
}
