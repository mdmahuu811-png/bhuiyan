"use client"; import { useState } from "react"; import Link from "next/link"; import { DashShell } from "@/components/dash"; import { LANGS,useLang,Lang } from "@/lib/i18n";
import { DataRightsPanel } from "@/components/deals";
import { SecurityPanel } from "@/components/account";
export default function P(){const{lang,setLang,t}=useLang();const[msg,setMsg]=useState("");
const[notify,setNotify]=useState({email:true,inapp:true,promo:false});
return(<DashShell title="Settings" sub="Account, language and notification preferences.">
<div className="panel lang52" style={{marginBottom:18}}><h3>{t("lang52")}</h3><p style={{color:"var(--gray)",fontSize:14,marginTop:0}}>{t("simple52Note")}</p>
<div style={{display:"flex",gap:10,flexWrap:"wrap"}}>{LANGS.map(l=>(
<button key={l.code} className={`pay ${lang===l.code?"on":""}`} onClick={()=>{setLang(l.code as Lang);setMsg("✅ "+t("langSaved52"))}}>{l.label}</button>))}</div></div>
<div className="panel" style={{marginBottom:18}}><h3>Notifications</h3>{msg&&<div className="ok">{msg}</div>}
{([["email","Email notifications"],["inapp","In-app notifications"],["promo","Tips & promotions"]] as const).map(([k,label])=>(
<label key={k} style={{display:"flex",gap:10,alignItems:"center",padding:"10px 0",fontWeight:600}}>
<input type="checkbox" checked={notify[k]} onChange={e=>setNotify({...notify,[k]:e.target.checked})}/>{label}</label>))}
<button className="btn btn-purple" onClick={()=>setMsg("✅ Preferences saved (demo).")}>Save preferences</button></div>
<SecurityPanel/>
<DataRightsPanel/>
<div className="panel"><h3>Account</h3>
<div style={{display:"flex",gap:12,flexWrap:"wrap"}}><Link href="/dashboard/profile" className="btn btn-ghost">Edit profile</Link>
<Link href="/privacy" className="btn btn-ghost">Privacy policy</Link></div>
<p style={{color:"var(--gray)",fontSize:14}}>Deletion is processed after ongoing orders complete or cancel, so held money is never lost.</p></div>
</DashShell>)}