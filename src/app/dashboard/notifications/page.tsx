"use client"; import { useState } from "react"; import { DashShell } from "@/components/dash"; import { demoNotifications } from "@/lib/data";
export default function P(){const[read,setRead]=useState(false);return(<DashShell title="Notifications" sub="Orders, verification and payout updates. (Demo)">
<div className="panel">{demoNotifications.map((n,i)=>(<div className="row" key={i} style={{opacity:read?.55:1}}>
<span><span style={{fontSize:20,marginRight:10}}>{n.icon}</span>{n.text}</span><span className="badge gray">{n.when}</span></div>))}
<button className="btn btn-ghost" style={{marginTop:16}} onClick={()=>setRead(true)}>Mark all as read</button></div>
<div className="panel" style={{marginTop:18}}><h3>Saved-search alerts</h3>
<p style={{color:"var(--gray)",lineHeight:1.7}}>Get notified when a new verified creator matches your category, district and budget.</p>
<button className="btn btn-purple" onClick={()=>alert("Saved-search alert noted (demo).")}>Create alert</button></div></DashShell>)}