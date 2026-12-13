"use client"; import { useEffect,useState } from "react"; import { DashShell } from "@/components/dash"; import { creators, badgeCls } from "@/lib/data";
import { useAuth } from "@/lib/auth"; import { fetchPendingUsers, fetchAdminCampaigns, setVerification, setCampaignStatus, fetchAdminTickets, setTicketStatus, replyTicket, fetchAdminDisputes, setDisputeStatus, type PendingUser, type AdminCampaign, type TicketDoc, type DisputeDoc } from "@/lib/store";
import { DemoBadge, toast } from "@/components/widgets";
export default function P(){const{user,role}=useAuth();const isAdmin=role==="admin";
const[state,setState]=useState<Record<string,string>>({});const[pending,setPending]=useState<PendingUser[]|null>(null);
const[camps,setCamps]=useState<AdminCampaign[]>([]);const[campState,setCampState]=useState<Record<string,string>>({});
const[tickets,setTickets]=useState<TicketDoc[]>([]);const[ticketState,setTicketState]=useState<Record<string,string>>({});
const[disputes,setDisputes]=useState<DisputeDoc[]>([]);const[dispState,setDispState]=useState<Record<string,string>>({});
const[adminReply,setAdminReply]=useState<Record<string,string>>({});
const[ann,setAnn]=useState({on:false,text:""});const[tmpl,setTmpl]=useState(0);
useEffect(()=>{try{const a=JSON.parse(localStorage.getItem("bhuiyan-announcement")||"null");if(a)setAnn(a)}catch{}},[]);
useEffect(()=>{if(isAdmin){fetchPendingUsers().then(setPending);fetchAdminCampaigns().then(setCamps);fetchAdminTickets().then(setTickets);fetchAdminDisputes().then(setDisputes)}},[isAdmin]);
const live=isAdmin&&pending!==null;const queue=creators.slice(0,6);
async function decide(uid:string,ok:boolean){setState({...state,[uid]:ok?"Approved":"Rejected"});
 try{await setVerification(uid,ok);toast(ok?"Creator verified ✔ — badge unlocked":"Verification rejected")}
 catch{toast("Updated on screen only — cloud sync failed (check connection / permissions).")}}
async function camp(id:string,status:string){setCampState({...campState,[id]:status});
 try{await setCampaignStatus(id,status);toast("Campaign "+status)}catch{toast("Updated on screen only — cloud sync failed.")}}
async function ticket(id:string,status:string){setTicketState({...ticketState,[id]:status});
 try{await setTicketStatus(id,status);toast("Ticket "+status)}catch{toast("Updated on screen only — cloud sync failed.")}}
async function ticketReply(tk:TicketDoc){const text=(adminReply[tk.id]||"").trim();if(!text)return;
 setTickets(tickets.map(x=>x.id===tk.id?{...x,replies:[...x.replies,{from:"Support",text}]}:x));setAdminReply({...adminReply,[tk.id]:""});
 try{await replyTicket(tk.id,"Support",text);await setTicketStatus(tk.id,"answered");setTicketState({...ticketState,[tk.id]:"answered"});toast("Reply sent")}
 catch{toast("Reply shown on screen only — cloud sync failed.")}}
async function dispute(id:string,status:string){setDispState({...dispState,[id]:status});
 try{await setDisputeStatus(id,status);toast("Dispute "+status)}catch{toast("Updated on screen only — cloud sync failed.")}}
const waiting=live?pending!.filter(u=>!state[u.uid]).length:queue.filter(c=>!state[c.id]).length;
return(<DashShell title="Admin · Verification & moderation" sub={isAdmin?"Review pending creators and moderate campaigns. Approve only after checking socials and portfolio.":"Demo queue — in production only admin accounts see real data. Your role: "+role}>
<div style={{marginBottom:14}}><DemoBadge live={live}/></div>
<div className="kpis"><div className="kpi"><b>{waiting}</b><span>Waiting review</span></div>
<div className="kpi"><b>{Object.values(state).filter(s=>s==="Approved").length}</b><span>Approved today</span></div>
<div className="kpi"><b>{Object.values(state).filter(s=>s==="Rejected").length}</b><span>Rejected</span></div>
<div className="kpi"><b>{tickets.filter(x=>(ticketState[x.id]||x.status)==="open").length}</b><span>Open tickets</span></div>
<div className="kpi"><b>{disputes.filter(x=>(dispState[x.id]||x.status)==="open").length}</b><span>Open disputes</span></div></div>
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
<div className="panel" style={{marginBottom:18}}><h3>Campaign moderation</h3>
{isAdmin?(camps.length?camps.map(c=>{const s=campState[c.id]||c.status;return(
<div className="row" key={c.id}><div><b>{c.title}</b><div style={{color:"var(--gray)",fontSize:14}}>{c.brand} · budget ৳{c.budget.toLocaleString("en-IN")}</div></div>
<div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}><span className={badgeCls(s)}>{s}</span>
<button className="btn btn-lime" style={{padding:"8px 16px",fontSize:14}} onClick={()=>camp(c.id,"live")}>✔ Approve live</button>
<button className="btn btn-ghost" style={{padding:"8px 16px",fontSize:14}} onClick={()=>camp(c.id,"paused")}>⏸ Pause</button></div></div>)})
:<p style={{color:"var(--gray)"}}>No live campaigns in Firestore yet.</p>)
:<p style={{color:"var(--gray)"}}>Campaign approve/pause appears here for admin accounts{user?"":" — log in as admin"}.</p>}
</div>
<div className="panel" style={{marginBottom:18}}><h3>🎧 Support ticket queue</h3>
{isAdmin?(tickets.length?tickets.map(tk=>{const st=ticketState[tk.id]||tk.status;return(
<div key={tk.id} style={{borderTop:"1px solid var(--line)",padding:"14px 0"}}>
<div style={{display:"flex",justifyContent:"space-between",gap:10,flexWrap:"wrap"}}><b>{tk.subject}</b><span className={badgeCls(st)}>{st}</span></div>
<p style={{color:"var(--gray)",fontSize:13,margin:"4px 0"}}>{tk.category} · ref {tk.id.slice(0,8)}</p>
<p style={{lineHeight:1.6,margin:"6px 0"}}>{tk.body}</p>
{tk.replies.map((r,i)=>(<div key={i} className="ok" style={{marginTop:8}}><b>{r.from}:</b> {r.text}</div>))}
<div style={{display:"flex",gap:8,marginTop:12,flexWrap:"wrap"}}>
<input className="input" style={{flex:1,minWidth:200}} placeholder="Reply as Support…" aria-label={"Reply to "+tk.subject} value={adminReply[tk.id]||""} onChange={e=>setAdminReply({...adminReply,[tk.id]:e.target.value})}/>
<button className="btn btn-purple" onClick={()=>ticketReply(tk)}>Reply</button>
<button className="btn btn-ghost" onClick={()=>ticket(tk.id,"closed")}>Close</button>
<button className="btn btn-ghost" onClick={()=>ticket(tk.id,"open")}>Reopen</button></div></div>)})
:<p style={{color:"var(--gray)"}}>No support tickets in Firestore yet.</p>)
:<p style={{color:"var(--gray)"}}>Ticket queue appears here for admin accounts.</p>}
</div>
<div className="panel"><h3>⚖️ Dispute queue</h3>
{isAdmin?(disputes.length?disputes.map(d=>{const st=dispState[d.id]||d.status;return(
<div className="row" key={d.id}><div><b>{d.reason}</b>
<div style={{color:"var(--gray)",fontSize:14}}>Order {d.orderId.slice(0,12)} · {d.detail}{d.evidenceLink?<> · <a href={d.evidenceLink} target="_blank" rel="noreferrer" style={{fontWeight:700}}>evidence ↗</a></>:""}</div></div>
<div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}><span className={badgeCls(st)}>{st}</span>
<button className="btn btn-lime" style={{padding:"8px 16px",fontSize:14}} onClick={()=>dispute(d.id,"resolved-brand")}>Refund brand</button>
<button className="btn btn-ghost" style={{padding:"8px 16px",fontSize:14}} onClick={()=>dispute(d.id,"resolved-creator")}>Release to creator</button>
<button className="btn btn-ghost" style={{padding:"8px 16px",fontSize:14}} onClick={()=>dispute(d.id,"under-review")}>Under review</button></div></div>)})
:<p style={{color:"var(--gray)"}}>No disputes in Firestore yet. Held money freezes automatically when one opens.</p>)
:<p style={{color:"var(--gray)"}}>Dispute queue appears here for admin accounts.</p>}
</div>

<div className="panel" style={{marginBottom:18}}><h3>📣 Announcement banner (this device)</h3>
<p style={{color:"var(--gray)",fontSize:14,lineHeight:1.6}}>Preview toggle saved locally — shows at the top of the site on this browser. Server-wide announcements need backend config.</p>
<div style={{display:"flex",gap:10,flexWrap:"wrap"}}><input className="input" style={{flex:1,minWidth:220}} placeholder="Banner text…" aria-label="Announcement text" value={ann.text} onChange={e=>setAnn({...ann,text:e.target.value})}/>
<button className="btn btn-purple" onClick={()=>{const v={...ann,on:true};setAnn(v);localStorage.setItem("bhuiyan-announcement",JSON.stringify(v));toast("Announcement on (this device) — reload to see it")}}>Turn on</button>
<button className="btn btn-ghost" onClick={()=>{const v={...ann,on:false};setAnn(v);localStorage.setItem("bhuiyan-announcement",JSON.stringify(v));toast("Announcement off")}}>Turn off</button></div>
<p style={{fontSize:14}}>Status: <b>{ann.on?"ON":"OFF"}</b>{ann.text?` · “${ann.text}”`:""}</p></div>
<div className="panel"><h3>✉️ Email template previews</h3>
<div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:14}}>{["Verification approved","Proof submitted","Payout sent","Dispute opened"].map((n,i)=>(
<button key={n} className={`pay ${tmpl===i?"on":""}`} onClick={()=>setTmpl(i)} aria-pressed={tmpl===i}>{n}</button>))}</div>
<div style={{border:"1px solid var(--line)",borderRadius:14,padding:20,lineHeight:1.7}}>
<b>{["Subject: You're verified ✔ — bhuiyan","Subject: Proof submitted for your order","Subject: Payout sent","Subject: Dispute opened — held money frozen"][tmpl]}</b>
<p style={{color:"var(--gray)"}}>{["Hi {name}, your creator profile is verified. Your badge is live and you can apply to campaigns. — Team bhuiyan",
"Hi {brand}, {creator} submitted the live post link. Review verified views in the order room, then approve or request a revision.",
"Hi {name}, ৳{amount} was sent to your {method}. Timing depends on the provider; track it in Earnings & Wallet.",
"Hi {name}, a dispute was opened on order {ref}. Held money stays frozen while both sides submit evidence and admin reviews."][tmpl]}</p>
<p style={{color:"var(--gray)",fontSize:13}}>Preview only — no email is sent from here. Variables in {"{braces}"} fill from the order/profile in the live system.</p></div></div>
</DashShell>)}
