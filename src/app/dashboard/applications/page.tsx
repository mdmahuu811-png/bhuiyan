"use client"; import { useEffect,useState } from "react"; import Link from "next/link"; import { DashShell } from "@/components/dash";
import { demoApplications, badgeCls } from "@/lib/data"; import { useAuth } from "@/lib/auth"; import { fetchMyApplications, type AppDoc } from "@/lib/store"; import { DemoBadge } from "@/components/widgets";
export default function P(){const{user}=useAuth();const[real,setReal]=useState<AppDoc[]|null>(null);
useEffect(()=>{if(user)fetchMyApplications(user.uid).then(setReal)},[user]);
const live=!!real&&real.length>0;
return(<DashShell title="My applications" sub="Every campaign you applied to, with live status.">
<div style={{marginBottom:14}}><DemoBadge live={live}/></div>
<div className="panel">
{live?real!.map(a=>(<div className="row" key={a.id}>
<div><b>{a.campaignTitle}</b><div style={{color:"var(--gray)",fontSize:14}}>{a.id.slice(0,8)} · your price ৳{a.quote.toLocaleString("en-IN")}{a.expectedViews?" · expected views "+a.expectedViews:""}</div></div>
<span className={badgeCls(a.status)}>{a.status}</span></div>))
:demoApplications.map(a=>(<div className="row" key={a.id}>
<div><b>{a.campaign}</b><div style={{color:"var(--gray)",fontSize:14}}>{a.id} · applied {a.when} · your price ৳{a.price.toLocaleString("en-IN")} (demo)</div></div>
<span className={badgeCls(a.status)}>{a.status}</span></div>))}
{user&&real&&real.length===0&&<p style={{color:"var(--gray)"}}>No real applications yet — sample rows above show how it will look. Apply to a campaign and it appears here.</p>}
<div style={{marginTop:18}}><Link href="/campaigns" className="btn btn-lime">Browse more campaigns →</Link></div></div></DashShell>)}
