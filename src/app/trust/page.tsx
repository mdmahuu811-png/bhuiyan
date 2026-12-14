import { LineIcon } from "@/components/line-icon";
import { PageHero } from "@/components/ui"; import Link from "next/link"; import { CompareDirect } from "@/components/estimators"; import { PolicyPanel30 } from "@/components/ops30";
export const metadata={title:"Trust Centre — bhuiyan",description:"How held payments, verified views and anti-fraud checks explain the checks for brands and creators."};
const items=[["lock","Held payments","Campaign payment is held by the platform under the order terms; release follows approval or a dispute decision. Refund before a creator is selected follows the stage rules in the refund policy."],
["eye","Verified views","Views are checked from the live post link — never from screenshots alone. Both sides see the same numbers before money moves."],
["check","Verified creators","Profiles are reviewed by admin before the verified badge appears. Verification, profile completion and public visibility are separate, honest states."],
["shield","Anti-fraud checklist","Live-link proof, view-source checks, duplicate-post detection, off-platform payment warnings and a dispute room with evidence from both sides."],
["scale78","Fair disputes","If something goes wrong, held money freezes while both sides submit evidence. A human decides — not an algorithm."],
["star","Real reviews","Reviews come only from completed, paid orders, so ratings cannot be bought."]];
export default function P(){return(<><PageHero title="Trust centre" sub="Here is how held payment, proof and dispute review work — and their limits."/>
<section className="sec"><div className="wrap"><div className="grid3">{items.map(([i,h,p])=>(
<div className="card step" key={h}><div className="tile78"><LineIcon name={i} size={24} /></div><h3>{h}</h3><p>{p}</p></div>))}</div>
<div style={{marginTop:36}}><CompareDirect/></div><PolicyPanel30/><div style={{textAlign:"center",marginTop:40,display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap"}}><Link href="/view-verification" className="btn btn-ghost">How view verification works →</Link><Link href="/signup" className="btn btn-purple">Join free →</Link></div></div></section></>)}