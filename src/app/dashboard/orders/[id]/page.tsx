"use client"; import { use,useState } from "react"; import Link from "next/link"; import { DashShell } from "@/components/dash"; import { demoOrders, badgeCls } from "@/lib/data";
export default function P({params}:{params:Promise<{id:string}>}){const{id}=use(params);
const o=demoOrders.find(x=>x.id===id)||demoOrders[0];const[link,setLink]=useState("");const[stage,setStage]=useState(o.status);
return(<DashShell title={"Order room · "+o.id} sub={o.title+" — with "+o.with+" (demo)"}>
<div className="tiles"><div className="tile"><b>৳{o.amount.toLocaleString("en-IN")}</b><span>Held safely by platform</span></div>
<div className="tile"><b>{stage}</b><span>Current stage</span></div><div className="tile"><b>{o.due}</b><span>Deadline</span></div></div>
<div className="stepsbar">{["Funded","In progress","Proof submitted","Approved","Paid"].map(s=>(
<span key={s} className={["Funded","In progress",stage].includes(s)||s===stage?"on":""}>{s}</span>))}</div>
<div className="panel" style={{marginBottom:18}}><h3>Submit proof</h3>
<p style={{color:"var(--gray)",lineHeight:1.7}}>Paste the live post link. Views are verified from the link itself — screenshots alone are never enough.</p>
<div style={{display:"flex",gap:10,flexWrap:"wrap"}}><input className="input" style={{flex:1,minWidth:240}} placeholder="https://facebook.com/…/videos/…" value={link} onChange={e=>setLink(e.target.value)} aria-label="Live post link"/>
<button className="btn btn-lime" onClick={()=>link&&setStage("Proof submitted")}>Submit proof</button></div>
{stage==="Proof submitted"&&<div className="ok" style={{marginTop:14}}>✅ Proof received (demo). Brand reviews views, then approves release.</div>}</div>
<div className="panel"><h3>Brand actions (preview)</h3>
<div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
<button className="btn btn-purple" onClick={()=>setStage("Approved")}>✔ Approve & release</button>
<button className="btn btn-ghost" onClick={()=>setStage("In progress")}>↩ Request revision</button>
<Link href="/dashboard/messages" className="btn btn-ghost">💬 Message</Link>
<Link href="/contact" className="btn btn-ghost">⚖️ Open dispute</Link></div>
<p style={{color:"var(--gray)",fontSize:14}}>Disputes freeze held money while both sides submit evidence.</p></div>
</DashShell>)}