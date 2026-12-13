import { PageHero } from "@/components/ui"; import ViewsCalculator from "@/components/calc"; import { RoiEstimator } from "@/components/estimators"; import Link from "next/link";
export const metadata={title:"Per-Million-Views Calculator — bhuiyan",description:"See how logo-promotion pricing per million verified views works."};
export default function P(){return(<><PageHero title="Views calculator" sub="Transparent maths: enter your own rate and see exactly where every taka goes."/>
<section className="sec"><div className="wrap"><ViewsCalculator/><div style={{marginTop:28}}><RoiEstimator/></div>
<div style={{textAlign:"center",marginTop:36}}><Link href="/hire-creator" className="btn btn-purple">Start a campaign →</Link></div></div></section></>)}