"use client"; import { useEffect,useState } from "react"; import { DashShell } from "@/components/dash";
export default function P(){const[f,setF]=useState({name:"",username:"",category:"Comedy & Entertainment",district:"Dhaka",bio:"",facebook:"",tiktok:"",youtube:"",instagram:""});
const[msg,setMsg]=useState("");const[visible,setVisible]=useState(true);
useEffect(()=>{try{const s=localStorage.getItem("bhuiyan-profile");if(s)setF({...f,...JSON.parse(s)})}catch{}},[]);
const filled=Object.values(f).filter(v=>String(v).trim()).length;const pct=Math.round(filled/Object.keys(f).length*100);
async function save(e:React.FormEvent){e.preventDefault();localStorage.setItem("bhuiyan-profile",JSON.stringify(f));
 try{const{auth,db}=await import("@/lib/firebase");const{doc,setDoc}=await import("firebase/firestore");
  if(auth.currentUser){await setDoc(doc(db,"users",auth.currentUser.uid),{profile:f,profileComplete:pct,publicVisible:visible},{merge:true});setMsg("✅ Saved to your account.");}
  else setMsg("✅ Saved on this device. Log in to sync it to your account.");}
 catch{setMsg("✅ Saved on this device. Cloud sync is not enabled yet — nothing was lost.");}}
const inp=(k:string,label:string,ph="")=>(<div className="field"><label className="lbl">{label}</label>
<input className="input" value={(f as any)[k]} placeholder={ph} onChange={e=>setF({...f,[k]:e.target.value})}/></div>);
return(<DashShell title="My profile" sub="Verification, completion and public visibility are three separate states — you control each one.">
<div className="tiles">
<div className="tile"><b>{pct}%</b><span>Profile complete</span></div>
<div className="tile"><b>⏳ Pending</b><span>Verification (admin review)</span></div>
<div className="tile"><b>{visible?"🌐 Public":"🔒 Hidden"}</b><span>Public visibility</span></div></div>
<div className="progress"><i style={{width:pct+"%"}}/></div>
<form className="panel" onSubmit={save}>{msg&&<div className="ok">{msg}</div>}
<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:16}}>
{inp("name","Display name")}{inp("username","Username (your public link)","yourname")}{inp("category","Category")}{inp("district","District")}
{inp("facebook","Facebook page/profile")}{inp("tiktok","TikTok")}{inp("youtube","YouTube")}{inp("instagram","Instagram")}</div>
<div className="field"><label className="lbl">Bio</label><textarea className="input" rows={4} value={f.bio} onChange={e=>setF({...f,bio:e.target.value})} placeholder="What you create, your audience, why brands love working with you…"/></div>
<label style={{display:"flex",gap:10,alignItems:"center",margin:"14px 0",fontWeight:600}}>
<input type="checkbox" checked={visible} onChange={e=>setVisible(e.target.checked)}/> Show my profile publicly in the directory</label>
<div style={{display:"flex",gap:12,flexWrap:"wrap"}}><button className="btn btn-purple">Save profile</button>
<button type="button" className="btn btn-ghost" onClick={()=>setMsg("📨 Verification request noted (demo). Admin reviews profile, socials and portfolio, then emails you.")}>Submit for verification ✔</button></div>
</form></DashShell>)}