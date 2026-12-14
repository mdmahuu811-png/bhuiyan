import Link from "next/link";
import { MASCOT_POSE_THINKING } from "@/lib/mascot";
export default function NotFound(){return(<div className="wrap empty" style={{padding:"100px 24px"}}><img className="empty-mascot mascot-sway" src={MASCOT_POSE_THINKING} alt="Our chameleon mascot thinking" width={560} height={373} />
<h1>Page not found</h1><p>The page moved or never existed. Let us get you back to creators and campaigns.</p>
<div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap"}}><Link className="btn btn-purple" href="/">Home</Link>
<Link className="btn btn-ghost" href="/creators">Creators</Link><Link className="btn btn-ghost" href="/campaigns">Campaigns</Link></div></div>)}