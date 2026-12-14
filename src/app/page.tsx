"use client";
import Link from "next/link";
import { useState } from "react";
import { useLang } from "@/lib/i18n";
import { creators, categories, campaigns, faqs, SITE_STATS } from "@/lib/data";
import { CreatorCard, CampaignCard, Faq } from "@/components/ui";
import ViewsCalculator from "@/components/calc";
import { EscrowPipeline, LogoMockPreview } from "@/components/widgets";
import { slugify } from "@/lib/data";
import { JsonLd } from "@/components/seo";
import { faqLd } from "@/lib/seo";
import { MASCOT_POSE_MEGAPHONE } from "@/lib/mascot";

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
  const { t } = useLang();
  const [tab, setTab] = useState<"brand" | "creator">("brand");
  const steps = tab === "brand" ? brandSteps : creatorSteps;
  return (
    <>
      <JsonLd data={faqLd(faqs)} />
      {/* HERO */}
      <section className="hero">
        <div className="wrap hero-in">
          <span className="hero-badge">✦ {t("heroBadge")}</span>
          <img className="hero-mascot mascot-bob" src={MASCOT_POSE_MEGAPHONE} alt={t("mascotAlt")} width={640} height={427} fetchPriority="high" />
          <h1>{t("heroTitleA")} <em>{t("heroTitleB")}</em></h1>
          <p className="hero-sub">{t("heroSub")}</p>
          <form className="searchbar" action="/creators">
            <input name="q" placeholder={t("searchPh")} aria-label="Search creators" />
            <button className="btn btn-lime" type="submit">🔍 {t("search")}</button>
          </form>
          <div className="hero-chips">
            {categories.slice(0, 5).map((c) => (
              <Link key={c.name} href={`/categories/${slugify(c.name)}`}>{c.icon} {c.name}</Link>
            ))}
          </div>
          <div style={{ display: "flex", gap: 14, justifyContent: "center", marginTop: 34, flexWrap: "wrap" }}>
            <Link href="/creators" className="btn btn-lime">{t("hireBtn")} →</Link>
            <Link href="/signup" className="btn btn-white">{t("earnBtn")}</Link>
          </div>
          <div className="stats">
            <div className="stat"><b>{SITE_STATS.demoCreators}</b><span>Demo creators shown</span></div>
            <div className="stat"><b>{SITE_STATS.demoCampaigns}</b><span>Demo live campaigns</span></div>
            <div className="stat"><b>{SITE_STATS.categories}</b><span>Categories</span></div>
            <div className="stat"><b>{SITE_STATS.districtsWelcome}</b><span>Districts welcome</span></div>
          </div>
          <p style={{ color: "#c4b5fd", fontSize: 13, marginTop: 14 }}>◐ Launch preview: sample profiles while real creators onboard — counts above are the actual profiles shown, never inflated.</p>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow">Categories</span>
            <h2>{t("homeCatTitle")}</h2>
            <p>From village lifestyle to tech reviews — find creators whose viewers are already your customers.</p>
          </div>
          <div className="grid4">
            {categories.map((c) => (
              <Link key={c.name} href="/categories" className="card cat">
                <div className="cat-ic">{c.icon}</div>
                <h3>{c.name}</h3>
                <p>{c.desc}</p>
                <p style={{ marginTop: 12, fontWeight: 700, color: "var(--purple)" }}>{creators.filter((x) => x.category === c.name).length} demo creators →</p>
              </Link>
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
            <p>Sample profiles below while real creators onboard — starting price is the lowest package price the brand pays.</p>
          </div>
          <div className="grid3">
            {creators.slice(0, 6).map((c) => <CreatorCard key={c.id} c={c} />)}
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
            <p>Money is held under the order terms until work is delivered and approved. Advance stays held until delivery is approved or a dispute is decided.</p>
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
          <div className="grid3" style={{ marginTop: 24 }}>
            {[
              ["🛡", "Held-payment process", "Campaign money stays with the platform until the creator delivers and you approve."],
              ["👁", "Verified view counting", "Every job is proven with a live post link and screenshot before payment releases."],
              ["💸", "Local payout options", "Creators withdraw to bKash, Nagad, Rocket, Upay or bank — no foreign cards needed."],
            ].map(([icon, title, desc]) => (
              <div key={title} className="card step">
                <div className="cat-ic">{icon}</div><h3>{title}</h3><p>{desc}</p>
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
            <p>Sample campaigns while real brands onboard. Funded status is shown on each card.</p>
          </div>
          <div className="grid3">
            {campaigns.map((c) => <CampaignCard key={c.id} c={c} />)}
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
            <p>Creators join free and keep earning. Pro unlocks more for serious promoters.</p>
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

      {/* TESTIMONIALS */}
      <section className="sec" style={{ background: "var(--lav)" }}>
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow">Sample stories · Demo testimonials</span>
            <h2>How it should feel — sample stories</h2><p>Illustrative demo quotes, not real customer testimonials yet.</p>
          </div>
          <div className="grid3">
            {[
              ["Our logo reached 3 lakh people in two weeks through village creators. We paid per views counted from the live links — that fairness is rare.", "Demo Brand Owner", "Food brand, Dhaka"],
              ["I was already posting daily. Now the same videos carry a logo and pay my rent. Withdrawal to bKash was smooth.", "Demo Creator", "Comedy creator, Chattogram"],
              ["Finding 30 fashion creators used to take a week of messages. Here it took one afternoon, with prices upfront.", "Demo Marketer", "Fashion page, Dhaka"],
            ].map(([quote, name, role]) => (
              <div key={name} className="card quote">
                <div className="stars">★★★★★</div>
                <p>“{quote}”</p>
                <b>{name}</b>
                <div style={{ color: "var(--gray)", fontSize: 14 }}>{role}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CALCULATOR + TRUST */}
      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap"><ViewsCalculator compact />
          <div className="grid3" style={{ marginTop: 28 }}>
            {[["🔒 Held payments","Deposits stay with the platform until the live post is approved."],["👁 Verified views","Views checked from the live link — both sides see the same numbers."],["✔ Verified creators","Admin-reviewed profiles with honest completion and visibility states."]].map(([h,pp]) => (
              <div className="card step" key={h}><h3>{h}</h3><p>{pp}</p></div>))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 22, marginTop: 28 }}>
            <LogoMockPreview />
            <EscrowPipeline />
          </div>
          <div style={{ textAlign: "center", marginTop: 28, display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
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
              <Link href="/creators" className="btn btn-white">Browse Creators</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
