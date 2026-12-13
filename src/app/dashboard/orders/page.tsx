"use client"; import { useEffect,useState } from "react"; import Link from "next/link"; import { DashShell } from "@/components/dash";
import { demoOrders, badgeCls } from "@/lib/data"; import { useAuth } from "@/lib/auth"; import { fetchMyOrders, type OrderDoc } from "@/lib/store"; import { DemoBadge } from "@/components/widgets"; import { RepeatOrderLink } from "@/components/showcase"; import { useLang } from "@/lib/i18n";
export default function P(){const{user}=useAuth();const{t}=useLang();const[real,setReal]=useState<OrderDoc[]|null>(null);
useEffect(()=>{if(user)fetchMyOrders(user.uid).then(setReal)},[user]);
const live=!!real&&real.length>0;
return(<DashShell title="My orders" sub="Orders, proof submission and approvals live here.">
<div style={{marginBottom:14}}><DemoBadge live={live}/></div>
<div className="panel">
{live?real!.map(o=>(<div className="row" key={o.id}>
<div><Link href={`/dashboard/orders/${o.id}`} style={{fontWeight:800,color:"var(--purple-deep)"}}>{o.title}</Link>
<div style={{color:"var(--gray)",fontSize:14}}>{o.id.slice(0,8)} · with {o.withName}</div></div>
<div style={{display:"flex",gap:12,alignItems:"center",flexWrap:"wrap"}}><b>৳{o.amount.toLocaleString("en-IN")}</b><span className={badgeCls(o.status)}>{o.status}</span><RepeatOrderLink creatorUsername={o.creatorUsername}/></div></div>))
:demoOrders.map(o=>(<div className="row" key={o.id}>
<div><Link href={`/dashboard/orders/${o.id}`} style={{fontWeight:800,color:"var(--purple-deep)"}}>{o.title}</Link>
<div style={{color:"var(--gray)",fontSize:14}}>{o.id} · with {o.with} · {o.due} (demo)</div></div>
<div style={{display:"flex",gap:12,alignItems:"center"}}><b>৳{o.amount.toLocaleString("en-IN")}</b><span className={badgeCls(o.status)}>{o.status}</span></div></div>))}
<p style={{color:"var(--gray)",fontSize:14,lineHeight:1.7}}>{t("repeatNote")}</p>
{user&&real&&real.length===0&&<p style={{color:"var(--gray)"}}>No real orders yet — sample rows show how it will look.</p>}
</div></DashShell>)}
