import Link from "next/link";
import { MASCOT_FINAL178 } from "@/lib/mascot-url224";
export default function NotFound(){return(<div className="wrap empty" style={{padding:"100px 24px"}}><img className="empty-mascot mascot-sway" src={MASCOT_FINAL178} alt="Our chameleon mascot thinking" width={560} height={373} />
<h1>Page not found</h1><p>The page moved or never existed. Let us get you back to promoters and campaigns.</p>
<div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap"}}><Link className="btn btn-purple" href="/">Home</Link>
<Link className="btn btn-ghost" href="/creators">Promoters</Link><Link className="btn btn-ghost" href="/help">Help Centre</Link><Link className="btn btn-ghost" href="/campaigns">Campaigns</Link></div></div>)}