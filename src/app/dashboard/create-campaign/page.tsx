"use client"; import { useEffect,useState } from "react"; import Link from "next/link"; import { DashShell } from "@/components/dash"; import { categories } from "@/lib/data";
export default function P(){const[step,setStep]=useState(0);
const[f,setF]=useState({title:"",brand:"",category:categories[0].name,platform:"Facebook",budget:60000,creators:30,days:14,brief:"",advance:25});
const[done,setDone]=useState(false);
useEffect(()=>{try{const s=localStorage.getItem("bhuiyan-campaign-draft");if(s)setF({...f,...JSON.parse(s)})}catch{}},[]);
useEffect(()=>{localStorage.setItem("bhuiyan-campaign-draft",JSON.stringify(f))},[f]);
const per=Math.round(f.budget/Math.max(1,f.creators));
const steps=["Basics","Budget","Brief","Review"];
if(done)return(<DashShell title="Campaign created (demo)"><div className="panel empty"><div className="big">🎉</div>
<h2>{f.title||"Your campaign"}</h2><p>Draft saved. In the live system you would deposit the {f.advance}% advance (held safely) and the campaign goes live after a quick review.</p>
<Link href="/dashboard/pipeline" className="btn btn-purple">View applications pipeline</Link></div></DashShell>);
return(<DashShell title="Create campaign" sub="Draft auto-saves on this device as you type.">
<div className="stepsbar">{steps.map((s,i)=>(<span key={s} className={i<=step?"on":""}>{i+1}. {s}</span>))}</div>
<div className="panel">
{step===0&&<><div className="field"><label className="lbl">Campaign title</label><input className="input" value={f.title} onChange={e=>setF({...f,title:e.target.value})} placeholder="Logo promotion for our new product"/></div>
<div className="field"><label className="lbl">Brand name</label><input className="input" value={f.brand} onChange={e=>setF({...f,brand:e.target.value})}/></div>
<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:14}}>
<div className="field"><label className="lbl">Category</label><select className="input" value={f.category} onChange={e=>setF({...f,category:e.target.value})}>{categories.map(c=><option key={c.name}>{c.name}</option>)}</select></div>
<div className="field"><label className="lbl">Platform</label><select className="input" value={f.platform} onChange={e=>setF({...f,platform:e.target.value})}>{["Facebook","TikTok","YouTube","Instagram","All platforms"].map(p=><option key={p}>{p}</option>)}</select></div></div></>}
{step===1&&<><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:14}}>
<div className="field"><label className="lbl">Total budget (৳)</label><input className="input" type="number" value={f.budget} onChange={e=>setF({...f,budget:+e.target.value})}/></div>
<div className="field"><label className="lbl">Creators needed</label><input className="input" type="number" value={f.creators} onChange={e=>setF({...f,creators:+e.target.value})}/></div>
<div className="field"><label className="lbl">Campaign days</label><input className="input" type="number" value={f.days} onChange={e=>setF({...f,days:+e.target.value})}/></div></div>
<div className="tiles"><div className="tile"><b>৳{per.toLocaleString("en-IN")}</b><span>Budget per creator</span></div>
<div className="tile"><b>৳{Math.round(f.budget*f.advance/100).toLocaleString("en-IN")}</b><span>{f.advance}% advance (held)</span></div></div>
{per<1000&&<div className="err">⚠ Budget per creator is very low — quality creators may not apply. Consider fewer creators or a bigger budget.</div>}
<label className="lbl">Advance to deposit now</label><div style={{display:"flex",gap:10}}>{[25,50,100].map(p=>(
<button key={p} className={`pay ${f.advance===p?"on":""}`} onClick={()=>setF({...f,advance:p})}>{p}%</button>))}</div>
<p style={{fontSize:13,color:"var(--gray)"}}>Advance options preview — final policy is being set. Held money is refundable before a creator starts.</p></>}
{step===2&&<div className="field"><label className="lbl">Brief for creators</label>
<textarea className="input" rows={7} value={f.brief} onChange={e=>setF({...f,brief:e.target.value})}
placeholder="Logo placement style, mention script, do/don't, deadline, proof needed…"/></div>}
{step===3&&<div>{[["Title",f.title||"—"],["Brand",f.brand||"—"],["Category / platform",f.category+" · "+f.platform],
["Budget","৳"+f.budget.toLocaleString("en-IN")+" for "+f.creators+" creators ("+f.days+" days)"],
["Advance held",f.advance+"% = ৳"+Math.round(f.budget*f.advance/100).toLocaleString("en-IN")]].map(([k,v])=>(
<div className="row" key={k}><span style={{color:"var(--gray)",fontWeight:700}}>{k}</span><b>{v}</b></div>))}
<p style={{color:"var(--gray)",lineHeight:1.7}}>{f.brief}</p></div>}
<div style={{display:"flex",gap:12,marginTop:24,flexWrap:"wrap"}}>
{step>0&&<button className="btn btn-ghost" onClick={()=>setStep(step-1)}>← Back</button>}
{step<3?<button className="btn btn-purple" onClick={()=>setStep(step+1)}>Continue →</button>
:<button className="btn btn-lime" onClick={()=>setDone(true)}>Publish campaign (demo)</button>}
</div></div></DashShell>)}