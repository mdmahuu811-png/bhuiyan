"use client"; import { use,useEffect,useState } from "react"; import Link from "next/link"; import { DashShell } from "@/components/dash";
import { demoOrders } from "@/lib/data"; import { fetchOrder, updateOrder, type OrderDoc } from "@/lib/store"; import { DemoBadge, toast } from "@/components/widgets";
export default function P({params}:{params:Promise<{id:string}>}){const{id}=use(params);
const demo=demoOrders.find(x=>x.id===id);const[real,setReal]=useState<OrderDoc|null>(null);
const[link,setLink]=useState("");const[stage,setStage]=useState(demo?.status||"Loading…");
useEffect(()=>{if(!demo)fetchOrder(id).then(o=>{setReal(o);setStage(o?o.status:"Not found");if(o?.proofLink)setLink(o.proofLink)})},[id,demo]);
const title=real?real.title:demo?demo.title:"Order";const withName=real?real.withName:demo?demo.with:"";
const amount=real?real.amount:demo?demo.amount:0;const live=!!real;
async function transition(status:string,patch:Record<string,unknown>={}){setStage(status);
 if(!real){toast("Demo order — stage updated on screen only.");return}
 try{await updateOrder(real.id,{status,...patch});toast("Order updated: "+status)}
 catch{toast("Updated on screen only — cloud sync failed (rules may not be deployed yet).")}}
return(<DashShell title={"Order room · "+id.slice(0,12)} sub={title+" — with "+withName}>
<div style={{marginBottom:14}}><DemoBadge live={live}/></div>
<div className="tiles"><div className="tile"><b>৳{amount.toLocaleString("en-IN")}</b><span>Held safely by platform</span></div>
<div className="tile"><b>{stage}</b><span>Current stage</span></div><div className="tile"><b>{demo?demo.due:"—"}</b><span>Deadline</span></div></div>
<div className="stepsbar" aria-label="Order progress">{["Funded","In progress","Proof submitted","Approved","Paid"].map(s=>(
<span key={s} className={["Funded","In progress",stage].includes(s)||s===stage?"on":""}>{s}</span>))}</div>
<div className="panel" style={{marginBottom:18}}><h3>Submit proof</h3>
<p style={{color:"var(--gray)",lineHeight:1.7}}>Paste the live post link. Views are verified from the link itself — screenshots alone are never enough. <Link href="/view-verification" style={{fontWeight:700}}>How view verification works →</Link></p>
<div style={{display:"flex",gap:10,flexWrap:"wrap"}}><input className="input" style={{flex:1,minWidth:240}} placeholder="https://facebook.com/…/videos/…" value={link} onChange={e=>setLink(e.target.value)} aria-label="Live post link"/>
<button className="btn btn-lime" onClick={()=>link?transition("Proof submitted",{proofLink:link}):toast("Paste the live post link first.")}>Submit proof</button></div>
{stage==="Proof submitted"&&<div className="ok" style={{marginTop:14}} role="status">✅ Proof received{live?" and saved":" (demo)"}. Brand reviews views, then approves release.</div>}</div>
<div className="panel"><h3>Brand actions</h3>
<div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
<button className="btn btn-purple" onClick={()=>transition("Approved")}>✔ Approve & release</button>
<button className="btn btn-ghost" onClick={()=>transition("In progress")}>↩ Request revision</button>
<Link href="/dashboard/messages" className="btn btn-ghost">💬 Message</Link>
<Link href="/contact" className="btn btn-ghost">⚖️ Open dispute</Link></div>
<p style={{color:"var(--gray)",fontSize:14}}>Disputes freeze held money while both sides submit evidence.</p></div>
</DashShell>)}
