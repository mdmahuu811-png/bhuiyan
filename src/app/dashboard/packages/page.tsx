"use client"; import { useEffect,useState } from "react"; import { DashShell } from "@/components/dash";
type Pkg={name:string;price:number;days:number;desc:string};
const seed:Pkg[]=[{name:"Basic Logo Placement",price:3000,days:3,desc:"Logo in 1 video + pinned comment"},{name:"Standard Promotion",price:5400,days:5,desc:"Logo + mention in 2 videos"}];
export default function P(){const[pkgs,setPkgs]=useState<Pkg[]>(seed);const[msg,setMsg]=useState("");
useEffect(()=>{try{const s=localStorage.getItem("bhuiyan-packages");if(s)setPkgs(JSON.parse(s))}catch{}},[]);
function save(next:Pkg[]){setPkgs(next);localStorage.setItem("bhuiyan-packages",JSON.stringify(next));setMsg("✅ Packages saved on this device (demo).")}
return(<DashShell title="My packages" sub="Packages are what brands order directly from your profile. Free plan: up to 3 packages.">
{msg&&<div className="ok">{msg}</div>}
{pkgs.map((p,i)=>(<div className="panel" key={i} style={{marginBottom:16}}>
<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:14}}>
<div className="field"><label className="lbl">Package name</label><input className="input" value={p.name} onChange={e=>{const n=[...pkgs];n[i]={...p,name:e.target.value};setPkgs(n)}}/></div>
<div className="field"><label className="lbl">Price (৳)</label><input className="input" type="number" value={p.price} onChange={e=>{const n=[...pkgs];n[i]={...p,price:+e.target.value};setPkgs(n)}}/></div>
<div className="field"><label className="lbl">Delivery days</label><input className="input" type="number" value={p.days} onChange={e=>{const n=[...pkgs];n[i]={...p,days:+e.target.value};setPkgs(n)}}/></div></div>
<div className="field"><label className="lbl">Description</label><input className="input" value={p.desc} onChange={e=>{const n=[...pkgs];n[i]={...p,desc:e.target.value};setPkgs(n)}}/></div>
<button className="btn btn-ghost" onClick={()=>save(pkgs.filter((_,j)=>j!==i))}>🗑 Delete</button></div>))}
<div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
<button className="btn btn-purple" onClick={()=>save(pkgs)}>Save packages</button>
{pkgs.length<3&&<button className="btn btn-lime" onClick={()=>save([...pkgs,{name:"New package",price:2000,days:3,desc:""}])}>+ Add package</button>}
</div></DashShell>)}