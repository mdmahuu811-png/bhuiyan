"use client"; import { useEffect,useState } from "react"; import { DashShell } from "@/components/dash"; import { creators } from "@/lib/data";
import { useAuth } from "@/lib/auth"; import { fetchBrandApplications, updateApplicationStatus, type AppDoc } from "@/lib/store"; import { DemoBadge, toast } from "@/components/widgets";
import { ApplicantCompare } from "@/components/account";
const cols=["Applied","Shortlisted","Selected","Rejected"];
const norm=(s:string)=>cols.find(c=>c.toLowerCase()===s.toLowerCase())||"Applied";
export default function P(){const{user}=useAuth();const[real,setReal]=useState<AppDoc[]|null>(null);
const[state,setState]=useState<Record<string,string>>({[creators[0].id]:"Shortlisted",[creators[1].id]:"Applied",[creators[2].id]:"Applied",[creators[6].id]:"Selected",[creators[3].id]:"Applied"});
useEffect(()=>{if(user)fetchBrandApplications(user.uid).then(setReal)},[user]);
const live=!!real&&real.length>0;
async function move(a:AppDoc,col:string){setReal(real!.map(x=>x.id===a.id?{...x,status:col.toLowerCase()}:x));
 try{await updateApplicationStatus(a.id,col.toLowerCase());toast(a.creatorName+" → "+col)}
 catch{toast("Saved on screen only — cloud sync failed (check connection / permissions).")}}
return(<DashShell title="Applications pipeline" sub="Review creator applications for your campaigns and move them through stages.">
<div style={{marginBottom:14}}><DemoBadge live={live}/></div>
<ApplicantCompare rows={live?real!.map(a=>({name:a.creatorName,quote:a.quote,expectedViews:+a.expectedViews||0,status:a.status})):creators.filter(c=>state[c.id]).map(c=>({name:c.name,quote:c.fromPrice,expectedViews:c.avgViews||0,status:state[c.id],demo:true}))}/>
<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:16}}>
{cols.map(col=>{const items=live?real!.filter(a=>norm(a.status)===col):[];const demo=live?[]:creators.filter(c=>state[c.id]===col);
return(<div key={col}><h3>{col} <span className="badge">{live?items.length:demo.length}</span></h3>
{items.map(a=>(<div className="panel" key={a.id} style={{marginBottom:12,padding:18}}>
<b>{a.creatorName}</b><div style={{color:"var(--gray)",fontSize:14,margin:"6px 0"}}>{a.campaignTitle} · quote ${a.quote.toLocaleString("en-US")}{a.expectedViews?" · ~"+a.expectedViews+" views":""}</div>
<div style={{display:"flex",gap:8,flexWrap:"wrap"}}>{cols.filter(x=>x!==col).map(x=>(
<button key={x} className="btn btn-ghost" style={{padding:"7px 12px",fontSize:13}} aria-label={"Move "+a.creatorName+" to "+x} onClick={()=>move(a,x)}>{x}</button>))}</div></div>))}
{demo.map(c=>(<div className="panel" key={c.id} style={{marginBottom:12,padding:18}}>
<b>{c.name}</b>{c.verified&&" ✔"}<div style={{color:"var(--gray)",fontSize:14,margin:"6px 0"}}>{c.category} · {c.followers} followers · from ${c.fromPrice.toLocaleString("en-US")} (demo)</div>
<div style={{display:"flex",gap:8,flexWrap:"wrap"}}>{cols.filter(x=>x!==col).map(x=>(
<button key={x} className="btn btn-ghost" style={{padding:"7px 12px",fontSize:13}} onClick={()=>setState({...state,[c.id]:x})}>{x}</button>))}</div></div>))}
{(live?items.length:demo.length)===0&&<div className="empty" style={{padding:28}}>No creators here yet</div>}
</div>)})}</div></DashShell>)}
