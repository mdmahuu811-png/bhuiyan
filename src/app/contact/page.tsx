"use client"; import { useState } from "react"; import { PageHero } from "@/components/ui"; import Link from "next/link";
export default function P(){const[done,setDone]=useState(false);return(<><PageHero title="Contact us" sub="We aim to reply within 24–48 hours on working days, in English or Bangla — an aim, not a guarantee; support hours are being finalised."/>
<section className="sec"><div className="wrap" style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))",gap:24,alignItems:"start"}}>
<div className="panel"><h3>Reach us</h3><p style={{color:"var(--gray)",lineHeight:1.9}}>📧 Email support via the form<br/>📍 Dhaka, Bangladesh<br/>🕘 Sat–Thu, 10am–8pm (Asia/Dhaka)<br/>🌐 English · বাংলা · हिन्दी · नेपाली</p>
<p style={{color:"var(--gray)"}}>Order problem? Open the order room first — evidence there resolves disputes fastest. <Link href="/help" style={{color:"var(--purple)",fontWeight:800}}>Help centre →</Link></p></div>
<div className="panel"><h3>Send a message</h3>{done?<div className="ok">✅ Message saved (demo). We will reply to your email.</div>:
<form onSubmit={e=>{e.preventDefault();setDone(true)}}>
<div className="field"><label className="lbl">Topic</label><select className="input" aria-label="Topic"><option>General question</option><option>Order / payment problem</option><option>Verification</option><option>Report a problem</option><option>Partnership</option></select></div>
<div className="field"><label className="lbl">Email</label><input className="input" type="email" required placeholder="you@example.com"/></div>
<div className="field"><label className="lbl">Order / campaign reference (optional)</label><input className="input" placeholder="ORD-1001"/></div>
<div className="field"><label className="lbl">Message</label><textarea className="input" rows={5} required/></div>
<button className="btn btn-purple" style={{width:"100%"}}>Send message</button></form>}</div>
</div></section></>)}