"use client"; import { useState } from "react"; import { DashShell } from "@/components/dash"; import { creators, badgeCls } from "@/lib/data";
const cols=["Applied","Shortlisted","Selected","Rejected"];
export default function P(){const[state,setState]=useState<Record<string,string>>({[creators[0].id]:"Shortlisted",[creators[1].id]:"Applied",[creators[2].id]:"Applied",[creators[6].id]:"Selected",[creators[3].id]:"Applied"});
return(<DashShell title="Applications pipeline" sub="Review creator applications for your campaign and move them through stages. (Demo)">
<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:16}}>
{cols.map(col=>(<div key={col}><h3>{col} <span className="badge">{creators.filter(c=>state[c.id]===col).length}</span></h3>
{creators.filter(c=>state[c.id]===col).map(c=>(<div className="panel" key={c.id} style={{marginBottom:12,padding:18}}>
<b>{c.name}</b>{c.verified&&" ✔"}<div style={{color:"var(--gray)",fontSize:14,margin:"6px 0"}}>{c.category} · {c.followers} followers · from ৳{c.fromPrice.toLocaleString("en-IN")}</div>
<div style={{display:"flex",gap:8,flexWrap:"wrap"}}>{cols.filter(x=>x!==col).map(x=>(
<button key={x} className="btn btn-ghost" style={{padding:"7px 12px",fontSize:13}} onClick={()=>setState({...state,[c.id]:x})}>{x}</button>))}</div></div>))}
{creators.filter(c=>state[c.id]===col).length===0&&<div className="empty" style={{padding:28}}>No creators here yet</div>}
</div>))}</div></DashShell>)}