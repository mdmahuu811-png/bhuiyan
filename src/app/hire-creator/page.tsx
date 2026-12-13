import Link from "next/link";
import { PageHero, CreatorCard, Faq } from "@/components/ui";
import { creators, faqs } from "@/lib/data";
import ViewsCalculator from "@/components/calc"; import { RoiEstimator, CompareDirect } from "@/components/estimators";
export const metadata={title:"Hire Creators — bhuiyan",description:"Hire verified Bangladeshi creators to carry your brand logo. Held payment, verified views."};
export default function P(){return(<>
<PageHero title="Hire creators. Grow your brand." sub="Your logo inside videos millions already watch — with payment held safely until you approve the live post."/>
<section className="sec"><div className="wrap">
<div className="grid3">{[["1 · Post or pick","Create a campaign or hire a creator package directly. Filter by category, district, platform and followers."],["2 · Deposit is held","Your advance stays with the platform. Creators start only on funded work; you never pay for undelivered work."],["3 · Approve & pay for views","Check the live link and verified views, approve, and payment releases. Pay per million verified views."]].map(([h,p])=>(
<div className="card step" key={h}><h3>{h}</h3><p>{p}</p></div>))}</div>
<div style={{display:"flex",gap:14,justifyContent:"center",marginTop:40,flexWrap:"wrap"}}>
<Link href="/dashboard/create-campaign" className="btn btn-lime">Create a campaign →</Link>
<Link href="/creators" className="btn btn-ghost">Browse creators</Link></div>
</div></section>
<section className="sec" style={{background:"var(--lav)"}}><div className="wrap">
<div className="sec-head"><span className="eyebrow">Featured</span><h2>Creators ready for your logo</h2></div>
<div className="grid3">{creators.slice(0,3).map(c=><CreatorCard key={c.id} c={c}/>)}</div></div></section>
<section className="sec"><div className="wrap"><ViewsCalculator compact/><div style={{marginTop:28}}><RoiEstimator/><CompareDirect/></div></div></section>
<section className="sec" style={{paddingTop:0}}><div className="wrap"><div className="sec-head"><h2>Brand questions</h2></div><Faq items={faqs}/></div></section>
</>)}