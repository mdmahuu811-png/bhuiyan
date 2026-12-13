"use client"; import { useState } from "react"; import { DashShell } from "@/components/dash"; import { demoThreads } from "@/lib/data";
export default function P(){const[active,setActive]=useState(demoThreads[0]);
const[msgs,setMsgs]=useState<Record<string,{me:boolean;text:string}[]>>({t1:[{me:false,text:"Assalamu alaikum! Logo file is ready."},{me:true,text:"Wa alaikum assalam, posting tomorrow inshaAllah."},{me:false,text:"Please share the live link once posted 🙏"}],
t2:[{me:false,text:"Eid post looks great, approving today."}],t3:[{me:false,text:"Your verification is under review."}]});
const[draft,setDraft]=useState("");
function send(){if(!draft.trim())return;setMsgs({...msgs,[active.id]:[...(msgs[active.id]||[]),{me:true,text:draft}]});setDraft("")}
return(<DashShell title="Messages" sub="Chat stays on-platform so orders, proof and payments stay protected. (Demo threads)">
<div className="panel msg-grid"><div style={{borderRight:"1px solid var(--border)"}}>
{demoThreads.map(t=>(<button key={t.id} className={`thread ${active.id===t.id?"on":""}`} onClick={()=>setActive(t)}>
<b>{t.name}</b>{t.unread>0&&<span className="badge" style={{marginLeft:8}}>{t.unread} new</span>}
<div style={{color:"var(--gray)",fontSize:14,marginTop:4}}>{t.last} · {t.when}</div></button>))}</div>
<div style={{padding:22}}><h3 style={{marginTop:0}}>{active.name}</h3>
{(msgs[active.id]||[]).map((m,i)=>(<div key={i} className={`bubble ${m.me?"me":"them"}`}>{m.text}</div>))}
<div style={{display:"flex",gap:10,marginTop:16}}><input className="input" value={draft} onChange={e=>setDraft(e.target.value)}
onKeyDown={e=>e.key==="Enter"&&send()} placeholder="Write a message…" aria-label="Message"/>
<button className="btn btn-purple" onClick={send}>Send</button></div>
<p style={{fontSize:13,color:"var(--gray)"}}>⚠ Never pay outside the platform — held-payment protection only applies here.</p>
</div></div></DashShell>)}