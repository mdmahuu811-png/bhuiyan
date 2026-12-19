"use client"; import { use,useEffect,useState } from "react"; import Link from "next/link"; import { DashShell } from "@/components/dash";
import { demoOrders } from "@/lib/data"; import { fetchOrder, type OrderDoc } from "@/lib/store"; import { DemoBadge } from "@/components/widgets"; import { useAuth } from "@/lib/auth";
export default function P({params}:{params:Promise<{id:string}>}){const{id}=use(params);const{user}=useAuth();
const demo=demoOrders.find(x=>x.id===id);const[real,setReal]=useState<OrderDoc|null>(null);const[loaded397,setLoaded397]=useState(!!demo);const[retry397,setRetry397]=useState(0); // i397 no $0 demo flash/print for real orders
const uid402=user?.uid??null;const[seenUid402,setSeenUid402]=useState(uid402);
if(seenUid402!==uid402){setSeenUid402(uid402);setReal(null);setLoaded397(!!demo)} // overnight-local account switch: previous account invoice never linger into next account
useEffect(()=>{let alive402=true;if(!demo){setLoaded397(false);fetchOrder(id).then(o=>{if(!alive402)return;setReal(o);setLoaded397(true)}).catch(()=>{if(alive402)setLoaded397(true)})}return()=>{alive402=false}},[id,demo,retry397,uid402]); // overnight-local stale invoice fetch never overwrites next account
const title=real?real.title:demo?demo.title:"Order";const withName=real?real.withName:demo?demo.with:"";
const amount=real?real.amount:demo?demo.amount:0;const status=real?real.status:demo?demo.status:"—";
if(!loaded397)return(<DashShell title="Invoice / receipt" sub=""><div className="skel393" role="status" aria-busy="true" aria-label="Loading invoice"><i/><i/><i/></div></DashShell>);
if(!demo&&!real)return(<DashShell title="Invoice / receipt" sub=""><div className="panel" style={{maxWidth:760}}><p role="alert">Order not found — this invoice link does not match an order.</p><div style={{display:"flex",gap:10,flexWrap:"wrap"}}><button className="btn btn-purple" onClick={()=>setRetry397(x=>x+1)}>Retry</button><Link href="/dashboard/my-work?view=orders" className="btn btn-ghost">My Orders</Link></div></div></DashShell>);
return(<DashShell title="Invoice / receipt" sub="Printable record. Use your browser print dialog to save as PDF.">
<div style={{marginBottom:14}}><DemoBadge live={!!real}/></div>
<div className="panel" style={{maxWidth:760}}>
<div style={{display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:12}}><b style={{fontSize:24}}>bhui<span style={{color:"var(--purple)"}}>yan</span></b><span className="badge">{real?"Live order":"Demo receipt — no money moved"}</span></div>
{[["Invoice / order ref",id],["Item",title],["Counterparty",withName],["Status",status],["Amount","$"+amount.toLocaleString("en-US")],["Payment state",real?"As shown in your order":"Demo — no real payment taken"]].map(([k,v])=>(
<div className="row" key={k}><span style={{color:"var(--gray)",fontWeight:700}}>{k}</span><b>{v}</b></div>))}
<p style={{color:"var(--gray)",lineHeight:1.7,fontSize:14}}>Earnings, cancellation and dispute outcomes follow the order terms and evidence review. Taxes/fees, if any, are itemised here in the live system before payment is confirmed.</p>
<div style={{display:"flex",gap:10,flexWrap:"wrap"}}><button className="btn btn-purple" onClick={()=>window.print()}>🖨 Print / save PDF</button>
<Link href={`/dashboard/orders/${id}`} className="btn btn-ghost">← Back to your order</Link></div>
</div></DashShell>)}
