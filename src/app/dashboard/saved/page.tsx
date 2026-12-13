"use client"; import { useEffect,useState } from "react"; import Link from "next/link"; import { DashShell } from "@/components/dash"; import { creators } from "@/lib/data"; import { CreatorCard } from "@/components/ui"; import { useAuth } from "@/lib/auth"; import { useLang } from "@/lib/i18n";
export default function P(){const{user}=useAuth();const{t}=useLang();const[merged,setMerged]=useState<boolean|null>(null);const[saved,setSaved]=useState<string[]>([]);const[compare,setCompare]=useState<string[]>([]);const[recent,setRecent]=useState<string[]>([]);
useEffect(()=>{let guest:string[]=[];try{guest=JSON.parse(localStorage.getItem("bhuiyan-saved")||"[]");setSaved(guest);setRecent(JSON.parse(localStorage.getItem("bhuiyan-recent")||"[]"))}catch{}
if(user){import("@/lib/store").then(m=>m.mergeGuestShortlist(user.uid,guest)).then(({merged})=>{setSaved(merged);setMerged(true);try{localStorage.setItem("bhuiyan-saved",JSON.stringify(merged))}catch{}}).catch(()=>setMerged(false));}},[user]);
const list=creators.filter(c=>saved.includes(c.username||""));
const cmp=creators.filter(c=>compare.includes(c.username||""));const recentList=recent.map(u=>creators.find(c=>c.username===u)).filter(Boolean) as typeof creators;
return(<DashShell title="Saved creators" sub="Your shortlist from creator profiles. Tick compare to see creators side by side.">
<p style={{color:"var(--gray)",marginTop:0}}>{merged?t("shortlistMerged"):t("shortlistDevice")}</p>
{list.length===0?<div className="panel empty"><div className="big">🤍</div><h3>No saved creators yet</h3>
<p>Tap “Save creator” on any profile and they will appear here.</p><Link href="/creators" className="btn btn-purple">Browse creators</Link></div>
:<><div style={{display:"flex",gap:16,flexWrap:"wrap",marginBottom:18}}>{list.map(c=>(
<label key={c.id} style={{fontWeight:700,display:"flex",gap:8,alignItems:"center"}}>
<input type="checkbox" checked={compare.includes(c.username||"")}
onChange={e=>setCompare(e.target.checked?[...compare,c.username||""]:compare.filter(x=>x!==c.username))}/> Compare {c.name}</label>))}</div>
{cmp.length>1&&<div className="panel" style={{marginBottom:18,overflowX:"auto"}}><h3>Compare</h3>
<table style={{width:"100%",borderCollapse:"collapse",minWidth:520}}><tbody>
{[["Creator",cmp.map(c=>c.name)],["Followers",cmp.map(c=>c.followers)],["Reach",cmp.map(c=>c.reach)],
["Rating",cmp.map(c=>"⭐ "+c.rating.toFixed(1))],["Jobs",cmp.map(c=>String(c.jobs))],
["Brand pays from",cmp.map(c=>"৳"+c.fromPrice.toLocaleString("en-IN"))],["Avg views",cmp.map(c=>c.avgViews?c.avgViews.toLocaleString("en-IN"):"—")],["Est. ৳ / 1M views",cmp.map(c=>c.avgViews?"৳"+Math.round(c.fromPrice/(c.avgViews/1000000)).toLocaleString("en-IN"):"—")],["Category",cmp.map(c=>c.category)],["Location",cmp.map(c=>c.location)],["Platforms",cmp.map(c=>c.platforms.join(", "))],["Verified",cmp.map(c=>c.verified?"✔ Yes":"Pending")]].map(([k,vals])=>(
<tr key={k as string}><td style={{padding:10,fontWeight:800,borderBottom:"1px solid #f1f5f9"}}>{k}</td>
{(vals as string[]).map((v,i)=>(<td key={i} style={{padding:10,borderBottom:"1px solid #f1f5f9"}}>{v}</td>))}</tr>))}
</tbody></table></div>}
<div className="grid3">{list.map(c=><CreatorCard key={c.id} c={c}/>)}</div></>}
{recentList.length>0&&<><h2 style={{marginTop:36}}>🕘 Recently viewed</h2><div className="grid3">{recentList.slice(0,3).map(c=><CreatorCard key={c.id} c={c}/>)}</div></>}
</DashShell>)}