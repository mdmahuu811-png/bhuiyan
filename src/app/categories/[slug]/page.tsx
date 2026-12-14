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
            <span style={{ color: "var(--gray)" }}>{loading ? "Loading…" : `${inCat.length} creators · ${camps.length} campaigns in this category`}</span></p>
          <div className="sec-head" style={{ textAlign: "left", margin: "24px 0" }}><h2 style={{ fontSize: 30 }}>Creators</h2></div>
          {loading ? <div className="skel" style={{ minHeight: 240 }} />
            : inCat.length ? <div className="grid3">{inCat.map((c) => <CreatorCard key={c.id} c={c} />)}</div>
            : <div className="panel empty"><div className="big80"><LineIcon name="clapper" size={44} /></div><h3>No creators here yet</h3>
                <p>Be the first {cat.name} promoter here — complete your profile and apply to live campaigns.</p>
                <Link href="/signup?role=creator" className="btn btn-lime">Join as a creator</Link></div>}
          <div className="sec-head" style={{ textAlign: "left", margin: "48px 0 24px" }}><h2 style={{ fontSize: 30 }}>Live campaigns</h2></div>
          {camps.length ? <div className="grid3">{camps.map((c) => <CampaignCard key={c.id} c={c} />)}</div>
            : <div className="panel empty"><div className="big80"><LineIcon name="megaphone" size={44} /></div><h3>No live campaigns in {cat.name} right now</h3>
                <Link href="/campaigns" className="btn btn-purple">Create the first campaign</Link></div>}
          <div className="sec-head" style={{ marginTop: 64 }}><h2>{cat.name} FAQ</h2></div>
          <Faq items={[
            { q: `How do I hire a ${cat.name} creator?`, a: "Open a profile, compare followers, average views and packages, then order. Your deposit is held under the order terms; release follows approval or a dispute decision." },
            { q: "How is payment calculated?", a: "Packages are fixed-price, or campaigns can pay per million verified views at a rate agreed before work starts. Views are counted from the live link into a dated ledger." },
            { q: `I create ${cat.name} content — how do I join?`, a: "Sign up as a creator, complete your profile with platform links and portfolio, add packages, and submit for verification." },
          ]} />
        </div>
      </section>
    </>
  );
}
