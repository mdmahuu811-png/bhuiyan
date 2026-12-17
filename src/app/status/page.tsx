import Link from "next/link";
import { PageHero } from "@/components/ui";
import { HealthCheck } from "@/components/health";
import { LaunchPanel } from "@/components/ops18";
export const metadata={title:"Status — Iftopia",description:"Current service status and known preview limitations."};
const rows=[["Website","Live preview","Public pages, promoters, campaigns, blog and help are reachable; the platform is still in launch preview."],
["Accounts","Preview","Email/Google sign-in is wired; please report any login error with a screenshot."],
["Database sync","Preview","Signed-in data syncs under the currently deployed Firestore rules. Newer rule changes take effect only after a console redeploy — until then they are not live."],
["Payments","Preview","Campaigns are posted by Iftopia; promoter payout requests are recorded and verified before any payment."],
["Announcement & admin claims","Preview","Announcement and admin-claim sync depend on the deployed rules and the first admin being set in the console; this page does not prove either is done."],
["Payouts","Preview","Payout requests are recorded in preview; method, minimum and timing will be confirmed before live launch."]];
export default function P(){return(<><PageHero title="Service status" sub="Honest status, including what is still preview."/>
<section className="sec"><div className="wrap" style={{maxWidth:860}}>
<div className="panel"><h3>Current status</h3>{rows.map(([a,b,c])=>(<div className="row" key={a}><div><b>{a}</b><div style={{color:"var(--gray)",fontSize:14,lineHeight:1.6}}>{c}</div></div><span className={b.startsWith("Live")?"badge green":"badge amber"}>{b}</span></div>))}
<p style={{color:"var(--gray)",lineHeight:1.7}}>Planned maintenance will be announced here and with a site banner before it starts. Something broken? <Link href="/dashboard/support" style={{fontWeight:800}}>Open a support ticket</Link> or see the <Link href="/help" style={{fontWeight:800}}>Help Centre</Link>.</p><HealthCheck/></div><div style={{marginTop:22}}><LaunchPanel/></div>
</div></section></>)}
