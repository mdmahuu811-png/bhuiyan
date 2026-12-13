import Link from "next/link";
import { CreatorCard, Faq, HeroT, T } from "@/components/ui";
import { creators, faqs } from "@/lib/data";
import ViewsCalculator from "@/components/calc"; import { RoiEstimator, CompareDirect } from "@/components/estimators";
export const metadata={title:"Hire Creators — bhuiyan",description:"Hire verified Bangladeshi creators to carry your brand logo. Held payment, verified views."};
export default function P(){return(<>
<HeroT titleKey="hireTitle" subKey="hireSub"/>
<section className="sec"><div className="wrap">
<div className="grid3">{[["1 · Post or pick","Create a campaign or hire a creator package directly. Filter by category, district, platform and followers."],["2 · Deposit is held","Your advance stays with the platform. Creators start only on funded work; release follows approval or a dispute decision."],["3 · Approve & pay for views","Check the live link and dated view ledger, approve, and release follows the order terms. Rates are agreed per campaign."]].map(([h,p])=>(
<div className="card step" key={h}><h3>{h}</h3><p>{p}</p></div>))}</div>
<div style={{display:"flex",gap:14,justifyContent:"center",marginTop:40,flexWrap:"wrap"}}>
<Link href="/dashboard/create-campaign" className="btn btn-lime"><T k="hireCta"/> →</Link>
<Link href="/creators" className="btn btn-ghost"><T k="browseCreators"/></Link></div>
</div></section>
<section className="sec" style={{background:"var(--lav)"}}><div className="wrap">
<div className="sec-head"><span className="eyebrow">Featured</span><h2><T k="featuredReady"/></h2></div>
<div className="grid3">{creators.slice(0,3).map(c=><CreatorCard key={c.id} c={c}/>)}</div></div></section>
<section className="sec"><div className="wrap"><ViewsCalculator compact/><div style={{marginTop:28}}><RoiEstimator/><CompareDirect/></div></div></section>
<section className="sec" style={{paddingTop:0}}><div className="wrap"><div className="sec-head"><h2><T k="brandQuestions"/></h2></div><Faq items={faqs}/></div></section>
</>)}