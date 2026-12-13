"use client"; import { useState } from "react"; import { DashShell } from "@/components/dash"; import { paymentMethods } from "@/lib/data";
export default function P(){const[method,setMethod]=useState("bKash");const[num,setNum]=useState("");const[msg,setMsg]=useState("");
return(<DashShell title="Earnings & wallet" sub="Demo balances — real earnings appear here after your first approved order.">
<div className="kpis"><div className="kpi"><b>৳4,500</b><span>Available</span></div>
<div className="kpi"><b>৳6,000</b><span>Pending (held)</span></div>
<div className="kpi"><b>৳13,500</b><span>Lifetime earned</span></div>
<div className="kpi"><b>3</b><span>Completed orders</span></div></div>
<div className="panel" style={{marginBottom:18}}><h3>Withdraw</h3>{msg&&<div className="ok">{msg}</div>}
<div className="paygrid" style={{marginBottom:16}}>{paymentMethods.map(m=>(
<button key={m} className={`pay ${method===m?"on":""}`} onClick={()=>setMethod(m)} aria-pressed={method===m}>{m}</button>))}</div>
<div style={{display:"flex",gap:10,flexWrap:"wrap"}}><input className="input" style={{flex:1,minWidth:220}} placeholder={method+" account number / ID"} value={num} onChange={e=>setNum(e.target.value)} aria-label="Payout account"/>
<button className="btn btn-lime" onClick={()=>setMsg(num?"✅ Payout method saved (demo). Withdrawals unlock with real balance.":"Enter your account number first.")}>Save & withdraw</button></div>
<p style={{color:"var(--gray)",fontSize:14}}>Minimum withdrawal and timing are shown before you confirm. First job has no platform fee.</p></div>
<div className="panel"><h3>Recent activity</h3>
{[["Proof approved — fashion Eid post","+৳4,500"],["Order funded — tea brand (held)","৳6,000 held"],["Order completed — gadget review","+৳3,000"]].map(([t,a])=>(
<div className="row" key={t}><span>{t}</span><b>{a}</b></div>))}</div></DashShell>)}