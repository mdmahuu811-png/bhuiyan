import { LineIcon } from "@/components/line-icon";
import { PageHero } from "@/components/ui"; import Link from "next/link"; import { CompareDirect } from "@/components/estimators"; import { PolicyPanel30 } from "@/components/ops30";
export const metadata={title:"Trust Centre — Iftopia",description:"How Pending to Available earnings, counted views and anti-fraud checks work for promoters."};
const items=[["lock","Pending to Available","Earnings stay Pending while proof and counted views are reviewed, then become Available for payout. No company deposit is held or refunded on this website."],
["eye","Counted views","Views are counted from the live post link — never from screenshots alone."],
["check","Verified promoters","Profiles are reviewed by admin before the verified badge appears. Verification, profile completion and public visibility are separate, honest states."],
["shield","Anti-fraud checklist","Live-link proof, view-source checks, duplicate-post detection and off-platform payment warnings."],
["scale78","Fair disputes","If something goes wrong, the related earning stays Pending while evidence is reviewed. A human decides — not an algorithm."],
["star","No ratings for sale","Promoters are not ranked by bought ratings or packages; campaigns show the rate before you apply."]];
export default function P(){return(<><PageHero title="Trust centre" sub="Here is how Pending to Available earnings, proof and dispute review work — and their limits."/>
<section className="sec"><div className="wrap"><div className="grid3">{items.map(([i,h,p])=>(
<div className="card step" key={h}><div className="tile78"><LineIcon name={i} size={24} /></div><h3>{h}</h3><p>{p}</p></div>))}</div>
<div style={{marginTop:36}}><CompareDirect/></div><PolicyPanel30/><div style={{textAlign:"center",marginTop:40,display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap"}}><Link href="/view-verification" className="btn btn-ghost">How view verification works →</Link><Link href="/signup" className="btn btn-purple">Join free →</Link></div></div></section></>)}