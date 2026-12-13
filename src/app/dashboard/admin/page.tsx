"use client"; import { useState } from "react"; import { DashShell } from "@/components/dash"; import { creators, badgeCls } from "@/lib/data";
export default function P(){const[state,setState]=useState<Record<string,string>>({});
const queue=creators.slice(0,6);
return(<DashShell title="Admin · Verification queue" sub="Demo queue — in production only admin accounts see this. Approve only after checking socials and portfolio.">
<div className="kpis"><div className="kpi"><b>{queue.filter(c=>!state[c.id]).length}</b><span>Waiting review</span></div>
<div className="kpi"><b>{Object.values(state).filter(s=>s==="Approved").length}</b><span>Approved today</span></div>
<div className="kpi"><b>{Object.values(state).filter(s=>s==="Rejected").length}</b><span>Rejected</span></div>
<div className="kpi"><b>0</b><span>Open disputes</span></div></div>
<div className="panel">{queue.map(c=>{const s=state[c.id]||(c.verified?"Approved":"Pending review");return(
<div className="row" key={c.id}><div><b>{c.name}</b><div style={{color:"var(--gray)",fontSize:14}}>{c.category} · {c.location} · {c.followers} followers · {c.platforms.join(", ")}</div></div>
<div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}><span className={badgeCls(s)}>{s}</span>
<button className="btn btn-lime" style={{padding:"8px 16px",fontSize:14}} onClick={()=>setState({...state,[c.id]:"Approved"})}>✔ Approve</button>
<button className="btn btn-ghost" style={{padding:"8px 16px",fontSize:14}} onClick={()=>setState({...state,[c.id]:"Rejected"})}>Reject</button></div></div>)})}
<p style={{color:"var(--gray)",fontSize:14}}>Approving sends the creator an email + in-app notification and unlocks the verified badge.</p></div></DashShell>)}