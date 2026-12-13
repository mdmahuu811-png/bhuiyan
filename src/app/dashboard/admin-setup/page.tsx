"use client"; import { useEffect,useState } from "react"; import Link from "next/link";
import { DashShell } from "@/components/dash"; import { useAuth } from "@/lib/auth";
import { requestAdminClaim, fetchMyAdminClaim } from "@/lib/store"; import { toast } from "@/components/widgets";
export default function P(){const{user,role}=useAuth();const[claim,setClaim]=useState("…");const[busy,setBusy]=useState(false);
useEffect(()=>{if(user)fetchMyAdminClaim(user.uid).then(setClaim)},[user]);
async function req(){if(!user)return;setBusy(true);
 try{await requestAdminClaim(user.uid,user.email||"",user.name);setClaim("pending");toast("Admin request sent")}
 catch{toast("Request could not sync — rules redeploy may be pending; your details below are enough for Muse to set it up.")}
 finally{setBusy(false)}}
return(<DashShell title="🛡 Admin setup" sub="You do not need to touch any console. Muse handles the one-time setup; this page only records your request safely.">
<div className="panel" style={{marginBottom:18}}><h3>Your account</h3>
{user?<><div className="row"><span style={{color:"var(--gray)",fontWeight:700}}>Name</span><b>{user.name}</b></div>
<div className="row"><span style={{color:"var(--gray)",fontWeight:700}}>Email</span><b>{user.email||"—"}</b></div>
<div className="row"><span style={{color:"var(--gray)",fontWeight:700}}>Current role</span><b>{role}</b></div>
<div className="row"><span style={{color:"var(--gray)",fontWeight:700}}>Admin request</span><b>{claim}</b></div>
<div className="row"><span style={{color:"var(--gray)",fontWeight:700}}>Account ID (for Muse)</span><code style={{wordBreak:"break-all"}}>{user.uid}</code></div>
{role==="admin"?<p className="ok">✅ You are admin. <Link href="/dashboard/admin" style={{fontWeight:800}}>Open admin queues →</Link></p>
:<div style={{display:"flex",gap:12,flexWrap:"wrap",marginTop:16}}>
<button className="btn btn-purple" disabled={busy} onClick={req}>{busy?"Sending…":"Request admin access"}</button>
<button className="btn btn-ghost" onClick={()=>{navigator.clipboard?.writeText(user.uid);toast("Account ID copied")}}>Copy account ID</button></div>}
</>:<p>Log in first, then return here. <Link href="/login?next=/dashboard/admin-setup" style={{fontWeight:800}}>Log in →</Link></p>}
</div>
<div className="panel"><h3>How it works (safe by design)</h3>
<ol style={{lineHeight:1.9,color:"var(--gray)"}}>
<li>Nobody can make themselves admin from the website — security rules block it.</li>
<li>Your request above is recorded as <b>pending</b> only.</li>
<li>The first admin is set once by Muse (one field in Firebase: <code>users/{"{uid}"}.role = "admin"</code>). You never open the console.</li>
<li>After that, admins approve future requests from the Admin page, which writes the role automatically.</li></ol>
<p style={{color:"var(--gray)",lineHeight:1.7}}>If the request button cannot sync yet, tell Muse “admin setup” with the account ID above — that is all that is needed.</p></div>
</DashShell>)}
