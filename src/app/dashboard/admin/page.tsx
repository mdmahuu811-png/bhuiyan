"use client"; import { useEffect,useState } from "react"; import { DashShell } from "@/components/dash"; import { creators, badgeCls } from "@/lib/data";
import { useAuth } from "@/lib/auth"; import { fetchPendingUsers, fetchAdminCampaigns, setVerification, setCampaignStatus, fetchAdminTickets, setTicketStatus, replyTicket, fetchAdminDisputes, setDisputeStatus, fetchAdminClaims, decideAdminClaim, saveAnnouncement, fetchAdminReports, setReportStatus, logAudit, fetchAuditLogs, type AdminClaim, type PendingUser, type AdminCampaign, type TicketDoc, type DisputeDoc, type ReportDoc, type AuditEntry } from "@/lib/store";
import { DemoBadge, toast } from "@/components/widgets";
import { AdminTriage } from "@/components/lifecycle";
import { triageItem } from "@/lib/lifecycle";
import { AdminOpsPanel, LaunchPanel, SupportMacrosPanel, GoNoGoPanel, GrowthImplPanel, ConsolidationPanel } from "@/components/ops18";
import { EnterprisePanel, RegionalPanel, Year2Panel, SliceCPanel, SliceDEPanel } from "@/components/ops19";
import { SliceAB20Panel, Grok20Panel, StatesDispute20Panel, Remediation20Panel } from "@/components/ops20";
import { SliceC21Panel, I18nCoverage21Panel, Vendor21Panel } from "@/components/ops21";
import { SliceD22Panel, At24Panel, Mobile22Panel } from "@/components/ops22";
import { GateE23Panel, Trust23Panel, Seo23Panel } from "@/components/ops23";
import { Fork24Panel, Simple24Panel } from "@/components/ops24";
import { Mino25Panel, Trust25Panel } from "@/components/ops25";
import { Search26Panel, Asset26Panel } from "@/components/ops26";
import { Header27Panel, Campaign27Panel } from "@/components/ops27";
import { Lang28Panel, Order28Panel } from "@/components/ops28";
import { Checkout29Panel, Glossary29Panel } from "@/components/ops29";
import { Dash30Panel, Trust30Panel, Seo30Panel, Onboard30Panel } from "@/components/ops30";
import { Wordmark31Panel, Camp31Panel, Entry31Panel, Duck31Panel } from "@/components/ops31";
import { Camp32Panel, Word32Panel, Read32Panel, Mist32Panel } from "@/components/ops32";
import { Fund33Panel, Order33Panel, Icon33Panel, Qwen33Panel, Mist33Panel } from "@/components/ops33";
import { Pay34Panel, Proof34Panel, Splash34Panel, Mist34Panel } from "@/components/ops34";
import { Disp35Panel, Share35Panel, Mist35Panel } from "@/components/ops35";
import { Ver36Panel, Brand36Panel, Mist36Panel } from "@/components/ops36";
import { Notif37Panel, Supp37Panel, Masc37Panel } from "@/components/ops37";
import { Adm38Panel, Sec38Panel, Dash38Panel } from "@/components/ops38";
import { Pro39Panel, Price39Panel, Search39Panel } from "@/components/ops39";
import { Creator40Panel, Camp40Panel, Onboard40Panel, Mobile40Panel } from "@/components/ops40";
import { Data41Panel, Settings41Panel, Auth41Panel, Poe41Panel } from "@/components/ops41";
import { Dash42Panel, Order42Panel, Browse42Panel, Arena42Panel } from "@/components/ops42";
import { Checkout43Panel, Chat43Panel, Perp43Panel, Arena43Panel } from "@/components/ops43";
import { Payout44Panel, Dispute44Panel, Verify44Panel, Chat44Panel } from "@/components/ops44";
import { Notif45Panel, Support45Panel, Admin45Panel, Chat45Panel } from "@/components/ops45";
import { Priv46Panel, Analytics46Panel, Chat46Panel } from "@/components/ops46";
import { Ref47Panel, Pro47Panel, Price47Panel, Chat47Panel } from "@/components/ops47";
export default function P(){const{user,role}=useAuth();const isAdmin=role==="admin";
const[state,setState]=useState<Record<string,string>>({});const[pending,setPending]=useState<PendingUser[]|null>(null);
const[camps,setCamps]=useState<AdminCampaign[]>([]);const[campState,setCampState]=useState<Record<string,string>>({});
const[tickets,setTickets]=useState<TicketDoc[]>([]);const[ticketState,setTicketState]=useState<Record<string,string>>({});
const[disputes,setDisputes]=useState<DisputeDoc[]>([]);const[dispState,setDispState]=useState<Record<string,string>>({});
const[adminReply,setAdminReply]=useState<Record<string,string>>({});const[reports,setReports]=useState<ReportDoc[]>([]);const[repState,setRepState]=useState<Record<string,string>>({});const[audit,setAudit]=useState<AuditEntry[]>([]);
const[ann,setAnn]=useState({on:false,text:""});const[tmpl,setTmpl]=useState(0);const[claims,setClaims]=useState<AdminClaim[]>([]);const[claimState,setClaimState]=useState<Record<string,string>>({});
useEffect(()=>{try{const a=JSON.parse(localStorage.getItem("bhuiyan-announcement")||"null");if(a)setAnn(a)}catch{}},[]);
useEffect(()=>{if(isAdmin){fetchPendingUsers().then(setPending);fetchAdminCampaigns().then(setCamps);fetchAdminTickets().then(setTickets);fetchAdminDisputes().then(setDisputes);fetchAdminClaims().then(setClaims);fetchAdminReports().then(setReports);fetchAuditLogs().then(setAudit)}},[isAdmin]);
async function auditLog(action:string,target:string,detail=""){const e=await logAudit(user?.uid||"demo-admin",user?.name||"Admin (demo)",action,target,detail);setAudit(prev=>[e,...prev])}
const live=isAdmin&&pending!==null;const queue=creators.slice(0,6);
async function decide(uid:string,ok:boolean){setState({...state,[uid]:ok?"Approved":"Rejected"});
 try{await setVerification(uid,ok);await auditLog(ok?"verify.approve":"verify.reject",uid);toast(ok?"Promoter verified ✔ — badge unlocked":"Verification rejected")}
 catch{toast("Updated on screen only — cloud sync failed (check connection / permissions).")}}
async function camp(id:string,status:string){setCampState({...campState,[id]:status});
 try{await setCampaignStatus(id,status);await auditLog("campaign."+status,id);toast("Campaign "+status)}catch{toast("Updated on screen only — cloud sync failed.")}}
async function ticket(id:string,status:string){setTicketState({...ticketState,[id]:status});
 try{await setTicketStatus(id,status);await auditLog("ticket."+status,id);toast("Ticket "+status)}catch{toast("Updated on screen only — cloud sync failed.")}}
async function ticketReply(tk:TicketDoc){const text=(adminReply[tk.id]||"").trim();if(!text)return;
 setTickets(tickets.map(x=>x.id===tk.id?{...x,replies:[...x.replies,{from:"Support",text}]}:x));setAdminReply({...adminReply,[tk.id]:""});
 try{await replyTicket(tk.id,"Support",text);await setTicketStatus(tk.id,"answered");await auditLog("ticket.reply",tk.id);setTicketState({...ticketState,[tk.id]:"answered"});toast("Reply sent")}
 catch{toast("Reply shown on screen only — cloud sync failed.")}}
async function dispute(id:string,status:string){setDispState({...dispState,[id]:status});
 try{await setDisputeStatus(id,status);await auditLog("dispute."+status,id);toast("Dispute "+status)}catch{toast("Updated on screen only — cloud sync failed.")}}
const waiting=live?pending!.filter(u=>!state[u.uid]).length:queue.filter(c=>!state[c.id]).length;
if(!isAdmin)return(<DashShell title="Admin" sub="Admin access only."><div className="panel"><h3>No admin access</h3><p style={{color:"var(--gray)",lineHeight:1.7}}>This account is not an admin, so no queues or actions are shown. Admin role is granted only through the protected setup process — nobody can grant it to themselves from the website.</p></div></DashShell>); // i264 non-admin never sees demo queue/actions
return(<DashShell title="Admin · Verification & moderation" sub={isAdmin?"Review pending promoters and moderate campaigns. Approve only after checking socials and portfolio.":"Demo queue — in production only admin accounts see real data. Your role: "+role}>
<div style={{marginBottom:14}}><DemoBadge live={live}/></div>
<div className="kpis"><div className="kpi"><b>{waiting}</b><span>Waiting review</span></div>
<div className="kpi"><b>{Object.values(state).filter(s=>s==="Approved").length}</b><span>Approved today</span></div>
<div className="kpi"><b>{Object.values(state).filter(s=>s==="Rejected").length}</b><span>Rejected</span></div>
<div className="kpi"><b>{tickets.filter(x=>(ticketState[x.id]||x.status)==="open").length}</b><span>Open tickets</span></div>
<div className="kpi"><b>{disputes.filter(x=>(dispState[x.id]||x.status)==="open").length}</b><span>Open disputes</span></div></div>
<AdminTriage items={[
...disputes.map(d=>triageItem("dispute",d.id,d.reason,dispState[d.id]||d.status)),
...reports.map(r=>triageItem("report",r.id,r.reason+" · "+(r.targetName||r.targetId),repState[r.id]||r.status)),
...tickets.map(tk=>triageItem("ticket",tk.id,tk.subject,ticketState[tk.id]||tk.status)),
...(live?pending!.map(u=>triageItem("verification",u.uid,u.name+" · "+u.category,state[u.uid]||u.status)):queue.filter(c=>!state[c.id]).map(c=>triageItem("verification",c.id,c.name+" (demo)","pending"))),
...camps.filter(c=>!/live/i.test(campState[c.id]||c.status)).map(c=>triageItem("campaign",c.id,c.title,campState[c.id]||c.status)),
...claims.map(cl=>triageItem("admin-claim",cl.uid,cl.name||cl.email,claimState[cl.uid]||cl.status)),
]}/>
<Ref47Panel/><Pro47Panel/><Price47Panel/><Chat47Panel/><Priv46Panel/><Analytics46Panel/><Chat46Panel/><Notif45Panel/><Support45Panel/><Admin45Panel/><Chat45Panel/><Payout44Panel/><Dispute44Panel/><Verify44Panel/><Chat44Panel/><Checkout43Panel/><Chat43Panel/><Perp43Panel/><Arena43Panel/><Dash42Panel/><Order42Panel/><Browse42Panel/><Arena42Panel/><Data41Panel/><Settings41Panel/><Auth41Panel/><Poe41Panel/><Creator40Panel/><Camp40Panel/><Onboard40Panel/><Mobile40Panel/><Pro39Panel/><Price39Panel/><Search39Panel/><Adm38Panel/><Sec38Panel/><Dash38Panel/><Notif37Panel/><Supp37Panel/><Masc37Panel/><Ver36Panel/><Brand36Panel/><Mist36Panel/><Disp35Panel/><Share35Panel/><Mist35Panel/><Pay34Panel/><Proof34Panel/><Splash34Panel/><Mist34Panel/><Fund33Panel/><Order33Panel/><Icon33Panel/><Qwen33Panel/><Mist33Panel/><Camp32Panel/><Word32Panel/><Read32Panel/><Mist32Panel/><Wordmark31Panel/><Camp31Panel/><Entry31Panel/><Duck31Panel/><Dash30Panel/><Trust30Panel/><Seo30Panel/><Onboard30Panel/><Checkout29Panel/><Glossary29Panel/><Lang28Panel/><Order28Panel/><Header27Panel/><Campaign27Panel/><Search26Panel/><Asset26Panel/><Mino25Panel/><Trust25Panel/><Fork24Panel/><Simple24Panel/><GateE23Panel/><Trust23Panel/><Seo23Panel/><SliceD22Panel/><At24Panel/><Mobile22Panel/><SliceC21Panel/><I18nCoverage21Panel/><Vendor21Panel/><Remediation20Panel/><SliceAB20Panel/><Grok20Panel/><StatesDispute20Panel/><GoNoGoPanel/><SliceCPanel/><SliceDEPanel/><EnterprisePanel/><RegionalPanel/><Year2Panel/><GrowthImplPanel/><ConsolidationPanel/><AdminOpsPanel/><LaunchPanel/><SupportMacrosPanel/>
<div className="panel" style={{marginBottom:18}}><h3>Verification queue</h3>
{live?(pending!.length?pending!.map(u=>{const s=state[u.uid]||u.status;return(
<div className="row" key={u.uid}><div><b>{u.name}</b><div style={{color:"var(--gray)",fontSize:14}}>@{u.username} · {u.category} · {u.location}</div></div>
<div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}><span className={badgeCls(s)}>{s}</span>
<button className="btn btn-lime" style={{padding:"8px 16px",fontSize:14}} onClick={()=>decide(u.uid,true)}>✔ Approve</button>
<button className="btn btn-ghost" style={{padding:"8px 16px",fontSize:14}} onClick={()=>decide(u.uid,false)}>Reject</button></div></div>)})
:<p style={{color:"var(--gray)"}}>No promoters waiting for verification right now. 🎉</p>)
:queue.map(c=>{const s=state[c.id]||(c.verified?"Approved":"Pending review");return(
<div className="row" key={c.id}><div><b>{c.name}</b><div style={{color:"var(--gray)",fontSize:14}}>{c.category} · {c.location} · {c.followers} followers · {c.platforms.join(", ")} (demo)</div></div>
<div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}><span className={badgeCls(s)}>{s}</span>
<button className="btn btn-lime" style={{padding:"8px 16px",fontSize:14}} onClick={()=>setState({...state,[c.id]:"Approved"})}>✔ Approve</button>
<button className="btn btn-ghost" style={{padding:"8px 16px",fontSize:14}} onClick={()=>setState({...state,[c.id]:"Rejected"})}>Reject</button></div></div>)})}
<p style={{color:"var(--gray)",fontSize:14}}>Approving unlocks the verified badge on the promoter profile. Email + in-app notification follow in the live system.</p></div>
<div className="panel" style={{marginBottom:18}}><h3>Campaign moderation</h3>
{isAdmin?(camps.length?camps.map(c=>{const s=campState[c.id]||c.status;return(
<div className="row" key={c.id}><div><b>{c.title}</b><div style={{color:"var(--gray)",fontSize:14}}>{c.brand} · budget ${c.budget.toLocaleString("en-US")}</div></div>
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

<div className="panel" style={{marginBottom:18}}><h3>🚩 Guest reports queue</h3>
{isAdmin?(reports.length?reports.map(r=>{const st=repState[r.id]||r.status;return(
<div className="row" key={r.id}><div><b>{r.reason}</b>
<div style={{color:"var(--gray)",fontSize:14}}>{r.id} · {r.targetType}: {r.targetName||r.targetId} · {r.detail}{r.evidenceLink?<> · <a href={r.evidenceLink} target="_blank" rel="noreferrer" style={{fontWeight:700}}>evidence ↗</a></>:""}{r.blockRequested?" · block requested":""}</div></div>
<div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}><span className={badgeCls(st)}>{st}</span>
{["under-review","action-taken","dismissed"].map(s=>(<button key={s} className="btn btn-ghost" style={{padding:"8px 14px",fontSize:13}} onClick={async()=>{setRepState({...repState,[r.id]:s});try{await setReportStatus(r.id,s);await auditLog("report."+s,r.id,r.reason);toast("Report "+s)}catch{toast("Updated on screen only — server sync needs rules redeploy / admin access.")}}}>{s}</button>))}</div></div>)})
:<p style={{color:"var(--gray)"}}>No guest reports in Firestore yet. Reports from /report appear here after the iteration-9 rules redeploy; until then reporters keep a device copy with their receipt reference.</p>)
:<p style={{color:"var(--gray)"}}>Report queue appears here for admin accounts. Anyone can file at <a href="/report" style={{fontWeight:800}}>/report</a> without an account.</p>}
</div>
<div className="panel" style={{marginBottom:18}}><h3>🧾 Admin audit log</h3>
<p style={{color:"var(--gray)",fontSize:14,lineHeight:1.6}}>Who did what, when — verification, moderation, tickets, disputes, payouts, announcements, reports. Entries are append-only; server copy needs the iteration-9 rules redeploy, device copy is kept meanwhile.</p>
{audit.length?audit.slice(0,30).map(e=>(
<div className="row" key={e.id}><span><b>{e.action}</b> · {e.target}{e.detail?` · ${e.detail}`:""}<br/><small style={{color:"var(--gray)"}}>{e.actor}</small></span>
<span className="badge gray">{e.when?new Date(e.when).toLocaleString("en-GB"):""}</span></div>))
:<p style={{color:"var(--gray)"}}>No admin actions recorded on this device yet — actions you take above appear here.</p>}
</div>
<div className="panel" style={{marginBottom:18}}><h3>🛡 Admin access requests</h3>
{isAdmin?(claims.length?claims.map(cl=>{const s=claimState[cl.uid]||cl.status;return(
<div className="row" key={cl.uid}><div><b>{cl.name||cl.email}</b><div style={{color:"var(--gray)",fontSize:14}}>{cl.email} · {cl.uid.slice(0,10)}…</div></div>
<div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}><span className={badgeCls(s)}>{s}</span>
<button className="btn btn-lime" style={{padding:"8px 16px",fontSize:14}} onClick={async()=>{setClaimState({...claimState,[cl.uid]:"approved"});try{await decideAdminClaim(cl.uid,true);await auditLog("adminClaim.approve",cl.uid,cl.email);toast("Admin approved — role written")}catch{toast("Sync failed — check connection/permissions")}}}>✔ Make admin</button>
<button className="btn btn-ghost" style={{padding:"8px 16px",fontSize:14}} onClick={async()=>{setClaimState({...claimState,[cl.uid]:"rejected"});try{await decideAdminClaim(cl.uid,false);await auditLog("adminClaim.reject",cl.uid,cl.email)}catch{}}}>Reject</button></div></div>)})
:<p style={{color:"var(--gray)"}}>No admin requests yet. Requests from /dashboard/admin-setup appear here.</p>)
:<p style={{color:"var(--gray)"}}>Request admin access from <a href="/dashboard/admin-setup" style={{fontWeight:800}}>Admin setup</a> — Muse handles the rest.</p>}
</div>
<div className="panel" style={{marginBottom:18}}><h3>📣 Announcement banner</h3>
<p style={{color:"var(--gray)",fontSize:14,lineHeight:1.6}}>Admin saves go to server config (siteConfig, rules redeployed 2026-12-14 04:40) and show for everyone; device preview remains as fallback. <a href="/dashboard/admin-setup" style={{fontWeight:800}}>Admin setup →</a></p>
<div style={{display:"flex",gap:10,flexWrap:"wrap"}}><input className="input" style={{flex:1,minWidth:220}} placeholder="Banner text…" aria-label="Announcement text" value={ann.text} onChange={e=>setAnn({...ann,text:e.target.value})}/>
<button className="btn btn-purple" onClick={async()=>{const v={...ann,on:true};setAnn(v);localStorage.setItem("bhuiyan-announcement",JSON.stringify(v));try{await saveAnnouncement(true,v.text);await auditLog("announcement.on","siteConfig",v.text.slice(0,80));toast("Announcement ON for everyone")}catch{toast("Announcement on (this device) — server save failed, check connection/permissions")}}}>Turn on</button>
<button className="btn btn-ghost" onClick={async()=>{const v={...ann,on:false};setAnn(v);localStorage.setItem("bhuiyan-announcement",JSON.stringify(v));try{await saveAnnouncement(false,v.text);await auditLog("announcement.off","siteConfig");toast("Announcement OFF for everyone")}catch{toast("Announcement off (this device)")}}}>Turn off</button></div>
<p style={{fontSize:14}}>Status: <b>{ann.on?"ON":"OFF"}</b>{ann.text?` · “${ann.text}”`:""}</p></div>
<div className="panel"><h3>✉️ Email template previews</h3>
<div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:14}}>{["Verification approved","Proof submitted","Payout sent","Dispute opened"].map((n,i)=>(
<button key={n} className={`pay ${tmpl===i?"on":""}`} onClick={()=>setTmpl(i)} aria-pressed={tmpl===i}>{n}</button>))}</div>
<div style={{border:"1px solid var(--line)",borderRadius:14,padding:20,lineHeight:1.7}}>
<b>{["Subject: You're verified ✔ — Iftopia","Subject: Proof submitted for your order","Subject: Payout sent","Subject: Dispute opened — held money frozen"][tmpl]}</b>
<p style={{color:"var(--gray)"}}>{["Hi {name}, your promoter profile is verified. Your badge is live and you can apply to campaigns. — Team Iftopia",
"Hi {brand}, {creator} submitted the live post link. Review verified views in the order room, then approve or request a revision.",
"Hi {name}, ${amount} was sent to your {method}. Timing depends on the provider; track it in Earnings & Wallet.",
"Hi {name}, a dispute was opened on order {ref}. Held money stays frozen while both sides submit evidence and admin reviews."][tmpl]}</p>
<p style={{color:"var(--gray)",fontSize:13}}>Preview only — no email is sent from here. Variables in {"{braces}"} fill from the order/profile in the live system.</p></div></div>
</DashShell>)}
