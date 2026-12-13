"use client"; import { use,useEffect,useState } from "react"; import Link from "next/link"; import { DashShell } from "@/components/dash";
import { demoOrders } from "@/lib/data"; import { fetchOrder, type OrderDoc } from "@/lib/store"; import { DemoBadge } from "@/components/widgets";
export default function P({params}:{params:Promise<{id:string}>}){const{id}=use(params);
const demo=demoOrders.find(x=>x.id===id);const[real,setReal]=useState<OrderDoc|null>(null);
useEffect(()=>{if(!demo)fetchOrder(id).then(setReal)},[id,demo]);
const title=real?real.title:demo?demo.title:"Order";const withName=real?real.withName:demo?demo.with:"";
const amount=real?real.amount:demo?demo.amount:0;const status=real?real.status:demo?demo.status:"—";
return(<DashShell title="🧾 Invoice / receipt" sub="Printable record. Use your browser print dialog to save as PDF.">
<div style={{marginBottom:14}}><DemoBadge live={!!real}/></div>
<div className="panel" style={{maxWidth:760}}>
<div style={{display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:12}}><b style={{fontSize:24}}>bhui<span style={{color:"var(--purple)"}}>yan</span></b><span className="badge">{real?"Live order":"Demo receipt — no money moved"}</span></div>
{[["Invoice / order ref",id],["Item",title],["Counterparty",withName],["Status",status],["Amount","৳"+amount.toLocaleString("en-IN")],["Payment state",real?"As shown in order room":"Demo — no real payment taken"]].map(([k,v])=>(
<div className="row" key={k}><span style={{color:"var(--gray)",fontWeight:700}}>{k}</span><b>{v}</b></div>))}
<p style={{color:"var(--gray)",lineHeight:1.7,fontSize:14}}>Held-payment release, refund and dispute outcomes follow the order terms and evidence review. Taxes/fees, if any, are itemised here in the live system before payment is confirmed.</p>
<div style={{display:"flex",gap:10,flexWrap:"wrap"}}><button className="btn btn-purple" onClick={()=>window.print()}>🖨 Print / save PDF</button>
<Link href={`/dashboard/orders/${id}`} className="btn btn-ghost">← Back to order room</Link></div>
</div></DashShell>)}
