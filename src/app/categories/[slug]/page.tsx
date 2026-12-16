"use client";
import Link from "next/link";
import { LineIcon } from "@/components/line-icon";
import { use, useEffect, useState } from "react";
import { categories, slugify, type Creator, type Campaign } from "@/lib/data";
import { CreatorCard, CampaignCard, Faq, PageHero } from "@/components/ui";
import { DemoBadge } from "@/components/widgets";
import { fetchCampaigns, fetchCreators } from "@/lib/store";

export default function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const cat = categories.find((c) => slugify(c.name) === slug);
  const [creators, setCreators] = useState<Creator[]>([]); const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [live, setLive] = useState(false); const [loading, setLoading] = useState(true);
  useEffect(() => {
    Promise.all([fetchCreators(), fetchCampaigns()]).then(([a, b]) => {
      setCreators(a.items); setCampaigns(b.items); setLive(a.live || b.live);
    }).finally(() => setLoading(false));
  }, []);
  if (!cat) return <div className="wrap empty"><div className="big80"><LineIcon name="search" size={44} /></div><h1>Category not found</h1><Link className="btn btn-purple" href="/categories">All categories</Link></div>;
  const inCat = creators.filter((c) => c.category === cat.name);
  const camps = campaigns.filter((c) => c.category === cat.name);
  return (
    <>
      <PageHero title={`${cat.icon} ${cat.name}`} sub={cat.desc} />
      <section className="sec" style={{ paddingTop: 48 }}>
        <div className="wrap">
          <p style={{ display: "flex", gap: 10, alignItems: "center" }}><DemoBadge live={live} />
            <span style={{ color: "var(--gray)" }}>{loading ? "Loading…" : `${inCat.length} ${live ? "" : "demo "}promoter${inCat.length===1?"":"s"} · ${camps.length} ${live ? "" : "demo "}campaign${camps.length===1?"":"s"} in this category`}</span></p>
          <div className="sec-head" style={{ textAlign: "left", margin: "24px 0" }}><h2 style={{ fontSize: 30 }}>Promoters</h2></div>
          {loading ? <div className="skel" style={{ minHeight: 240 }} />
            : inCat.length ? <div className="grid3">{inCat.map((c) => <CreatorCard key={c.id} c={c} />)}</div>
            : <div className="panel empty"><div className="big80"><LineIcon name="clapper" size={44} /></div><h3>No promoters here yet</h3>
                <p>Be the first {cat.name} promoter here — complete your profile and apply to live campaigns.</p>
                <Link href="/signup?role=creator" className="btn btn-lime">Join as a promoter</Link></div>}
          <div className="sec-head" style={{ textAlign: "left", margin: "48px 0 24px" }}><h2 style={{ fontSize: 30 }}>{live ? "Live campaigns" : "Sample campaigns"}</h2></div>
          {camps.length ? <div className="grid3">{camps.map((c) => <CampaignCard key={c.id} c={c} />)}</div>
            : <div className="panel empty"><div className="big80"><LineIcon name="megaphone" size={44} /></div><h3>{`No campaigns in ${cat.name} right now`}</h3>
                <Link href="/campaigns" className="btn btn-purple">Browse campaigns</Link></div>}
          <div className="sec-head" style={{ marginTop: 64 }}><h2>{`${cat.name} FAQ`}</h2></div>
          <Faq items={[
            { q: `How do ${cat.name} promoters earn here?`, a: "Iftopia posts each campaign. Promoters apply, place the logo in their videos, submit the live post link as proof, and earn US dollars per million counted views at the rate shown on the campaign." },
            { q: "How is payment calculated?", a: "Each campaign shows its rate in US dollars per million counted views before you apply. Views are counted from the live post link; payout is to bKash, Nagad or Binance." },
            { q: `I create ${cat.name} content — how do I join?`, a: "Sign up as a promoter, complete your profile with your Facebook, TikTok or YouTube channel links, then apply to campaigns." },
          ]} />
        </div>
      </section>
    </>
  );
}
