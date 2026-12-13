import Link from "next/link";
import { Faq, HeroT, T } from "@/components/ui";
import { campaigns, faqs } from "@/lib/data";
import { CampaignCard } from "@/components/ui"; import { EarningsEstimator } from "@/components/estimators";
export const metadata={title:"Earn as a Creator — bhuiyan",description:"Earn from your audience: carry brand logos in your videos and get paid per million verified views."};
export default function P(){return(<>
<HeroT titleKey="sponsorTitle" subKey="sponsorSub"/>
<section className="sec"><div className="wrap">
<div className="grid3">{[["Create your profile","Add Facebook, TikTok, YouTube or Instagram, portfolio and packages. Takes minutes."],["Get verified ✔","Admin reviews your profile. Verified creators get the badge brands trust and unlock more campaigns."],["Apply, deliver, withdraw","Apply to campaigns or accept direct orders. Submit the live link, get approved, withdraw your earnings."]].map(([h,p])=>(
<div className="card step" key={h}><h3>{h}</h3><p>{p}</p></div>))}</div>
<div className="tiles" style={{marginTop:36}}>{[["0 ৳","Free to join"],["First job","No platform fee"],["1–2 days","Typical verification"],["bKash + more","Fast withdrawals"]].map(([b,s])=>(
<div className="tile" key={s}><b>{b}</b><span>{s}</span></div>))}</div>
<div style={{marginTop:36}}><EarningsEstimator/></div><div style={{textAlign:"center",marginTop:30}}><Link href="/signup" className="btn btn-lime"><T k="becomeCreator"/> →</Link></div>
</div></section>
<section className="sec" style={{background:"var(--lav)"}}><div className="wrap">
<div className="sec-head"><span className="eyebrow">Live now</span><h2><T k="campaignsWaiting"/></h2></div>
<div className="grid3">{campaigns.map(c=><CampaignCard key={c.id} c={c}/>)}</div></div></section>
<section className="sec"><div className="wrap"><div className="sec-head"><h2><T k="creatorQuestions"/></h2></div><Faq items={faqs}/></div></section>
</>)}