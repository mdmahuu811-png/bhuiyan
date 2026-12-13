"use client"; import { useEffect,useState } from "react"; import { DashShell } from "@/components/dash";
import { useAuth } from "@/lib/auth"; import { fetchMyCreator, saveCreatorProfile, requestVerification } from "@/lib/store"; import { DemoBadge } from "@/components/widgets";
const blank={name:"",username:"",category:"Comedy & Entertainment",district:"Dhaka",bio:"",facebook:"",tiktok:"",youtube:"",instagram:""};
export default function P(){const[f,setF]=useState(blank);const[msg,setMsg]=useState("");const[visible,setVisible]=useState(true);
const[verif,setVerif]=useState("Not submitted");const[live,setLive]=useState(false);const{user}=useAuth();
useEffect(()=>{try{const s=localStorage.getItem("bhuiyan-profile");if(s)setF({...blank,...JSON.parse(s)})}catch{}},[]);
useEffect(()=>{if(!user)return;fetchMyCreator(user.uid).then(d=>{if(!d)return;setLive(true);
 const prof=(d.profile as Record<string,string>)||d;const soc=(d.socials as Record<string,string>)||{};
 setF({name:String(prof.name||user.name||""),username:String(prof.username||""),category:String(prof.category||blank.category),
 district:String(prof.district||prof.location||"Dhaka"),bio:String(prof.bio||""),facebook:String(prof.facebook||soc.facebook||""),
 tiktok:String(prof.tiktok||soc.tiktok||""),youtube:String(prof.youtube||soc.youtube||""),instagram:String(prof.instagram||soc.instagram||"")});
 if(typeof d.publicVisible==="boolean")setVisible(d.publicVisible);
 setVerif(d.verified===true?"✔ Verified":String(d.verificationStatus||"Not submitted"));});},[user]);
const filled=Object.values(f).filter(v=>String(v).trim()).length;const pct=Math.round(filled/Object.keys(f).length*100);
async function save(e:React.FormEvent){e.preventDefault();localStorage.setItem("bhuiyan-profile",JSON.stringify(f));
 if(!user){setMsg("✅ Saved on this device. Log in to sync it to your account and publish your public profile.");return}
 try{await saveCreatorProfile(user.uid,f,visible,pct);setLive(true);setMsg("✅ Saved to your account — your public profile at /"+(f.username||"username")+" now reads this data.");}
 catch{setMsg("✅ Saved on this device. Cloud sync failed (Firestore rules may not be deployed yet) — nothing was lost.");}}
async function verify(){if(!user){setMsg("Log in first, then submit for verification.");return}
 try{await requestVerification(user.uid);setVerif("pending");setMsg("📨 Verification request sent. Admin reviews profile, socials and portfolio, then emails you.");}
 catch{setVerif("pending (demo)");setMsg("📨 Verification request noted on this device. Cloud sync is not enabled yet (rules not deployed).");}}
const inp=(k:string,label:string,ph="")=>(<div className="field"><label className="lbl" htmlFor={"pf-"+k}>{label}</label>
<input id={"pf-"+k} className="input" value={(f as any)[k]} placeholder={ph} onChange={e=>setF({...f,[k]:e.target.value})}/></div>);
return(<DashShell title="My profile" sub="Verification, completion and public visibility are three separate states — you control each one.">
<div style={{marginBottom:14}}><DemoBadge live={live}/></div>
<div className="tiles">
<div className="tile"><b>{pct}%</b><span>Profile complete</span></div>
<div className="tile"><b>{verif==="✔ Verified"?"✔ Verified":"⏳ "+verif}</b><span>Verification (admin review)</span></div>
<div className="tile"><b>{visible?"🌐 Public":"🔒 Hidden"}</b><span>Public visibility</span></div></div>
<div className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Profile completion"><i style={{width:pct+"%"}}/></div>
<form className="panel" onSubmit={save}>{msg&&<div className="ok" role="status">{msg}</div>}
<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:16}}>
{inp("name","Display name")}{inp("username","Username (your public link)","yourname")}{inp("category","Category")}{inp("district","District")}
{inp("facebook","Facebook page/profile")}{inp("tiktok","TikTok")}{inp("youtube","YouTube")}{inp("instagram","Instagram")}</div>
<div className="field"><label className="lbl" htmlFor="pf-bio">Bio</label><textarea id="pf-bio" className="input" rows={4} value={f.bio} onChange={e=>setF({...f,bio:e.target.value})} placeholder="What you create, your audience, why brands love working with you…"/></div>
<label style={{display:"flex",gap:10,alignItems:"center",margin:"14px 0",fontWeight:600}}>
<input type="checkbox" checked={visible} onChange={e=>setVisible(e.target.checked)}/> Show my profile publicly in the directory</label>
<div style={{display:"flex",gap:12,flexWrap:"wrap"}}><button className="btn btn-purple">Save profile</button>
<button type="button" className="btn btn-ghost" onClick={verify}>Submit for verification ✔</button></div>
</form></DashShell>)}
