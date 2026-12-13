"use client"; import { useEffect,useState } from "react"; import { DashShell } from "@/components/dash"; import { creators, badgeCls } from "@/lib/data";
import { useAuth } from "@/lib/auth"; import { fetchPendingUsers, fetchAdminCampaigns, setVerification, setCampaignStatus, type PendingUser, type AdminCampaign } from "@/lib/store";
import { DemoBadge, toast } from "@/components/widgets";
export default function P(){const{user,role}=useAuth();const isAdmin=role==="admin";
const[state,setState]=useState<Record<string,string>>({});const[pending,setPending]=useState<PendingUser[]|null>(null);
const[camps,setCamps]=useState<AdminCampaign[]>([]);const[campState,setCampState]=useState<Record<string,string>>({});
useEffect(()=>{if(isAdmin){fetchPendingUsers().then(setPending);fetchAdminCampaigns().then(setCamps)}},[isAdmin]);
const live=isAdmin&&pending!==null;const queue=creators.slice(0,6);
async function decide(uid:string,ok:boolean){setState({...state,[uid]:ok?"Approved":"Rejected"});
 try{await setVerification(uid,ok);toast(ok?"Creator verified ✔ — badge unlocked":"Verification rejected")}
 catch{toast("Updated on screen only — cloud sync failed (rules may not be deployed yet).")}}
async function camp(id:string,status:string){setCampState({...campState,[id]:status});
 try{await setCampaignStatus(id,status);toast("Campaign "+status)}catch{toast("Updated on screen only — cloud sync failed.")}}
const waiting=live?pending!.filter(u=>!state[u.uid]).length:queue.filter(c=>!state[c.id]).length;
return(<DashShell title="Admin · Verification & moderation" sub={isAdmin?"Review pending creators and moderate campaigns. Approve only after checking socials and portfolio.":"Demo queue — in production only admin accounts see real data. Your role: "+role}>
<div style={{marginBottom:14}}><DemoBadge live={live}/></div>
<div className="kpis"><div className="kpi"><b>{waiting}</b><span>Waiting review</span></div>
<div className="kpi"><b>{Object.values(state).filter(s=>s==="Approved").length}</b><span>Approved today</span></div>
<div className="kpi"><b>{Object.values(state).filter(s=>s==="Rejected").length}</b><span>Rejected</span></div>
<div className="kpi"><b>{camps.length}</b><span>Campaigns (live)</span></div></div>
<div className="panel" style={{marginBottom:18}}><h3>Verification queue</h3>
{live?(pending!.length?pending!.map(u=>{const s=state[u.uid]||u.status;return(
<div className="row" key={u.uid}><div><b>{u.name}</b><div style={{color:"var(--gray)",fontSize:14}}>@{u.username} · {u.category} · {u.location}</div></div>
<div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}><span className={badgeCls(s)}>{s}</span>
<button className="btn btn-lime" style={{padding:"8px 16px",fontSize:14}} onClick={()=>decide(u.uid,true)}>✔ Approve</button>
<button className="btn btn-ghost" style={{padding:"8px 16px",fontSize:14}} onClick={()=>decide(u.uid,false)}>Reject</button></div></div>)})
:<p style={{color:"var(--gray)"}}>No creators waiting for verification right now. 🎉</p>)
:queue.map(c=>{const s=state[c.id]||(c.verified?"Approved":"Pending review");return(
<div className="row" key={c.id}><div><b>{c.name}</b><div style={{color:"var(--gray)",fontSize:14}}>{c.category} · {c.location} · {c.followers} followers · {c.platforms.join(", ")} (demo)</div></div>
<div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}><span className={badgeCls(s)}>{s}</span>
<button className="btn btn-lime" style={{padding:"8px 16px",fontSize:14}} onClick={()=>setState({...state,[c.id]:"Approved"})}>✔ Approve</button>
<button className="btn btn-ghost" style={{padding:"8px 16px",fontSize:14}} onClick={()=>setState({...state,[c.id]:"Rejected"})}>Reject</button></div></div>)})}
<p style={{color:"var(--gray)",fontSize:14}}>Approving unlocks the verified badge on the creator profile. Email + in-app notification follow in the live system.</p></div>
<div className="panel"><h3>Campaign moderation</h3>
{isAdmin?(camps.length?camps.map(c=>{const s=campState[c.id]||c.status;return(
<div className="row" key={c.id}><div><b>{c.title}</b><div style={{color:"var(--gray)",fontSize:14}}>{c.brand} · budget ৳{c.budget.toLocaleString("en-IN")}</div></div>
<div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}><span className={badgeCls(s)}>{s}</span>
<button className="btn btn-lime" style={{padding:"8px 16px",fontSize:14}} onClick={()=>camp(c.id,"live")}>✔ Approve live</button>
<button className="btn btn-ghost" style={{padding:"8px 16px",fontSize:14}} onClick={()=>camp(c.id,"paused")}>⏸ Pause</button></div></div>)})
:<p style={{color:"var(--gray)"}}>No live campaigns in Firestore yet.</p>)
:<p style={{color:"var(--gray)"}}>Campaign approve/pause appears here for admin accounts{user?"":" — log in as admin"}.</p>}
</div></DashShell>)}
