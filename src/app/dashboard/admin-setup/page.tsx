"use client"; import Link from "next/link";
import { DashShell } from "@/components/dash"; import { useAuth } from "@/lib/auth";
// i304 owner-only admin: no application/request process on the site.
// i324 Admin is the owner's verified Gmail only; logging in with that
// account is what grants admin access. No role field, no application.
export default function P(){const{user,role,loading}=useAuth();
return(<DashShell title="🛡 Admin" sub="Admin access is owner-only. There is no application process on this site.">
<div className="panel" style={{marginBottom:18}}><h3>Your account</h3>
{loading?<p style={{color:"var(--gray)"}}>Checking your account…</p>:user?<><div className="row"><span style={{color:"var(--gray)",fontWeight:700}}>Name</span><b>{user.name}</b></div>
<div className="row"><span style={{color:"var(--gray)",fontWeight:700}}>Email</span><b>{user.email||"—"}</b></div>
<div className="row"><span style={{color:"var(--gray)",fontWeight:700}}>Current role</span><b>{role}</b></div>
{role==="admin"?<p className="ok">✅ You are admin. <Link href="/dashboard/admin" style={{fontWeight:800}}>Open admin queues →</Link></p>
:<p style={{color:"var(--gray)",lineHeight:1.7}}>This account is not the admin account. Admin access belongs to the site owner only and cannot be requested or applied for here.</p>}
</>:<p>Log in first, then return here. <Link href="/login?next=/dashboard/admin-setup" style={{fontWeight:800}}>Log in →</Link></p>}
</div>
</DashShell>)}
