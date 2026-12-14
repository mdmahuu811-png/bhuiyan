import Link from "next/link";
import { PageHero } from "@/components/ui";
import { HealthCheck } from "@/components/health";
import { LaunchPanel } from "@/components/ops18";
export const metadata={title:"Status — bhuiyan",description:"Current service status and known preview limitations."};
const rows=[["Website","Operational","Public pages, directory, campaigns, blog and help are live."],
["Accounts","Preview","Email/Google sign-in is wired; please report any login error with a screenshot."],
["Database sync","Enabled","Firestore security rules published and redeployed 2026-12-14 04:40 Asia/Dhaka (siteConfig announcement + admin claim sync live per rules); signed-in data syncs per those rules. Demo/sample data stays labelled until real profiles onboard."],
["Payments","Demo only","Checkout is a labelled demo — no real money moves yet."],
["Announcement & admin claims","Enabled","Server announcement banner and admin claim requests sync per the redeployed rules; first admin is set once in the console, then claims are approved in-app."],
["Payouts","Preview","Payout requests are recorded in preview; method, minimum and timing will be confirmed before live launch."]];
export default function P(){return(<><PageHero title="Service status" sub="Honest status, including what is still preview."/>
<section className="sec"><div className="wrap" style={{maxWidth:860}}>
<div className="panel"><h3>Current status</h3>{rows.map(([a,b,c])=>(<div className="row" key={a}><div><b>{a}</b><div style={{color:"var(--gray)",fontSize:14,lineHeight:1.6}}>{c}</div></div><span className={b==="Operational"?"badge green":"badge amber"}>{b}</span></div>))}
<p style={{color:"var(--gray)",lineHeight:1.7}}>Planned maintenance will be announced here and with a site banner before it starts. Something broken? <Link href="/dashboard/support" style={{fontWeight:800}}>Open a support ticket</Link> or see the <Link href="/help" style={{fontWeight:800}}>Help Centre</Link>.</p><HealthCheck/></div><div style={{marginTop:22}}><LaunchPanel/></div>
</div></section></>)}
