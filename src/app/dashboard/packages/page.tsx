"use client"; import { useEffect,useState } from "react"; import { DashShell } from "@/components/dash";
import { useAuth } from "@/lib/auth"; import { useLang } from "@/lib/i18n"; import { fetchMyCreator, savePackages, type PkgForm } from "@/lib/store"; import { DemoBadge } from "@/components/widgets";
import { RightsMatrix } from "@/components/proof";
import { DEFAULT_RIGHTS } from "@/lib/proof";
const seed:PkgForm[]=[{name:"Basic Logo Placement",price:3000,days:3,desc:"Logo in 1 video + pinned comment"},{name:"Standard Promotion",price:5400,days:5,desc:"Logo + mention in 2 videos"}];
export default function P(){const[pkgs,setPkgs]=useState<PkgForm[]>(seed);const[msg,setMsg]=useState("");const[live,setLive]=useState(false);const{user}=useAuth();const{t}=useLang();
useEffect(()=>{try{const s=localStorage.getItem("bhuiyan-packages");if(s)setPkgs(JSON.parse(s))}catch{}},[]);
useEffect(()=>{if(!user)return;fetchMyCreator(user.uid).then(d=>{const p=d?.packages;if(Array.isArray(p)&&p.length){setPkgs(p as PkgForm[]);setLive(true)}})},[user]);
async function save(next:PkgForm[]){setPkgs(next);localStorage.setItem("bhuiyan-packages",JSON.stringify(next));
 if(!user){setMsg("✅ Packages saved on this device. Log in to publish them on your public profile.");return}
 try{await savePackages(user.uid,next);setLive(true);setMsg("✅ Packages saved to your account — they now show on your public profile.");}
 catch{setMsg("✅ Saved on this device. Cloud sync failed (Firestore permissions may block it).")}}
return(<DashShell title="My packages" sub="Packages are what brands order directly from your profile. Free plan: up to 3 packages.">
<div style={{marginBottom:14}}><DemoBadge live={live}/></div>
{msg&&<div className="ok" role="status">{msg}</div>}
{pkgs.map((p,i)=>(<div className="panel" key={i} style={{marginBottom:16}}>
<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:14}}>
<div className="field"><label className="lbl" htmlFor={"pk-n"+i}>Package name</label><input id={"pk-n"+i} className="input" value={p.name} onChange={e=>{const n=[...pkgs];n[i]={...p,name:e.target.value};setPkgs(n)}}/></div>
<div className="field"><label className="lbl" htmlFor={"pk-p"+i}>Price (৳)</label><input id={"pk-p"+i} className="input" type="number" value={p.price} onChange={e=>{const n=[...pkgs];n[i]={...p,price:+e.target.value};setPkgs(n)}}/></div>
<div className="field"><label className="lbl" htmlFor={"pk-d"+i}>Delivery days</label><input id={"pk-d"+i} className="input" type="number" value={p.days} onChange={e=>{const n=[...pkgs];n[i]={...p,days:+e.target.value};setPkgs(n)}}/></div>
<div className="field"><label className="lbl" htmlFor={"pk-r"+i}>{t("pkgRevisions")}</label><input id={"pk-r"+i} className="input" type="number" min={0} max={10} value={p.revisions??0} onChange={e=>{const n=[...pkgs];n[i]={...p,revisions:+e.target.value};setPkgs(n)}}/><small style={{color:"var(--gray)"}}>{t("pkgRevisionsNote")}</small></div></div>
<div className="field"><label className="lbl" htmlFor={"pk-x"+i}>Description</label><input id={"pk-x"+i} className="input" value={p.desc} onChange={e=>{const n=[...pkgs];n[i]={...p,desc:e.target.value};setPkgs(n)}}/></div>
<RightsMatrix value={p.rights??DEFAULT_RIGHTS} onChange={r=>{const n=[...pkgs];n[i]={...p,rights:r};setPkgs(n)}}/>
<button className="btn btn-ghost" aria-label={"Delete "+p.name} onClick={()=>save(pkgs.filter((_,j)=>j!==i))}>🗑 Delete</button></div>))}
<div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
<button className="btn btn-purple" onClick={()=>save(pkgs)}>Save packages</button>
{pkgs.length<3&&<button className="btn btn-lime" onClick={()=>save([...pkgs,{name:"New package",price:2000,days:3,desc:""}])}>+ Add package</button>}
</div></DashShell>)}
