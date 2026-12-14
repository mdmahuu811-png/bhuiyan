"use client"; import { useEffect,useState } from "react"; import Link from "next/link"; import { DashShell } from "@/components/dash"; import { categories } from "@/lib/data"; import { useAuth } from "@/lib/auth"; import { createCampaignDoc } from "@/lib/store"; import { toast } from "@/components/widgets"; import { ConsistencyList, DisclosureHelper } from "@/components/money";
import { RightsMatrix } from "@/components/proof";
import { DEFAULT_RIGHTS } from "@/lib/proof"; import { ADVANCE_OPTIONS, checkCampaignDraft } from "@/lib/routes"; import { useLang } from "@/lib/i18n"; import { SafetyScanPanel } from "@/components/showcase"; import { scanBrief } from "@/lib/showcase"; import { AssetPackFields } from "@/components/control"; import { EMPTY_ASSET_PACK, normaliseAssetPack, validateAssetPack } from "@/lib/control";
export default function P(){const[step,setStep]=useState(0);
const[f,setF]=useState({title:"",brand:"",category:categories[0].name,platform:"Facebook",budget:60000,creators:30,days:14,brief:"",advance:25,rights:DEFAULT_RIGHTS,assetPack:EMPTY_ASSET_PACK});
const[done,setDone]=useState(false); const[attest,setAttest]=useState({disclosure:false,noGambling:false,original:false}); const{t}=useLang();const[resumed,setResumed]=useState(false); const[cid,setCid]=useState(""); const[err,setErr]=useState(""); const[busy,setBusy]=useState(false); const{user}=useAuth();
useEffect(()=>{try{const s=localStorage.getItem("bhuiyan-campaign-draft");if(s){const d=JSON.parse(s);setF(prev=>({...prev,...d}));if(d.title||d.brief)setResumed(true)}}catch{}},[]);
useEffect(()=>{localStorage.setItem("bhuiyan-campaign-draft",JSON.stringify(f))},[f]);
const per=Math.round(f.budget/Math.max(1,f.creators));
const steps=["Basics & budget","Brief","Review"];
if(done)return(<DashShell title="Campaign created (demo)"><div className="panel empty"><div className="big">🎉</div>
<h2>{f.title||"Your campaign"}</h2><p>{cid?`Campaign saved (ref ${cid.slice(0,8)}), pending review. `:"Draft saved (demo). "}Deposit the {f.advance}% advance (held under the order terms) and the campaign goes live after a quick review.</p>{cid&&<Link href={`/campaigns/${cid}`} className="btn btn-ghost" style={{marginRight:10}}>View campaign</Link>}
<Link href="/dashboard/pipeline" className="btn btn-purple">View applications pipeline</Link></div></DashShell>);
return(<DashShell title="Create campaign" sub={t("create50")+" · Draft auto-saves on this device."}>
<p className="create56">✨ {t("create56")}</p>
<div className="stepsbar">{steps.map((s,i)=>(<span key={s} className={i<=step?"on":""}>{i+1}. {s}</span>))}</div>
{resumed&&<div className="ok" role="status" style={{marginBottom:16}}>💾 Draft resumed from this device — nothing was lost. <button className="btn btn-ghost" style={{padding:"6px 14px",fontSize:13,marginLeft:8}} onClick={()=>{localStorage.removeItem("bhuiyan-campaign-draft");setF({title:"",brand:"",category:categories[0].name,platform:"Facebook",budget:60000,creators:30,days:14,brief:"",advance:25,rights:DEFAULT_RIGHTS,assetPack:EMPTY_ASSET_PACK});setResumed(false);setStep(0)}}>Start fresh</button></div>}
<details className="fold49"><summary>🛡 {t("brandGateTitle")}</summary><div className="panel" style={{marginBottom:16}}><h3>🛡 {t("brandGateTitle")}</h3><p style={{color:"var(--gray)",lineHeight:1.7}}>{t("brandGateNote")}</p><Link href="/dashboard/profile" className="btn btn-ghost">{t("brandGateCta")}</Link></div></details>
<div className="panel">{err&&<div className="err">{err}</div>}
{step===0&&<><div className="field"><label className="lbl">Campaign title</label><input className="input" value={f.title} onChange={e=>setF({...f,title:e.target.value})} placeholder="Logo promotion for our new product"/></div>
<div className="field"><label className="lbl">Brand name</label><input className="input" value={f.brand} onChange={e=>setF({...f,brand:e.target.value})}/></div>
<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:14}}>
<div className="field"><label className="lbl">Category</label><select className="input" value={f.category} onChange={e=>setF({...f,category:e.target.value})}>{categories.map(c=><option key={c.name}>{c.name}</option>)}</select></div>
<div className="field"><label className="lbl">Platform</label><select className="input" value={f.platform} onChange={e=>setF({...f,platform:e.target.value})}>{["Facebook","TikTok","YouTube","Instagram","All platforms"].map(p=><option key={p}>{p}</option>)}</select></div></div><h3 style={{margin:"22px 0 12px"}}>💰 Budget</h3><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:14}}>
<div className="field"><label className="lbl">Total budget (৳)</label><input className="input" type="number" value={f.budget} onChange={e=>setF({...f,budget:+e.target.value})}/></div>
<div className="field"><label className="lbl">Creators needed</label><input className="input" type="number" value={f.creators} onChange={e=>setF({...f,creators:+e.target.value})}/></div>
<div className="field"><label className="lbl">Campaign days</label><input className="input" type="number" value={f.days} onChange={e=>setF({...f,days:+e.target.value})}/></div></div>
<div className="tiles"><div className="tile"><b>৳{per.toLocaleString("en-IN")}</b><span>Budget per creator</span></div>
<div className="tile"><b>৳{Math.round(f.budget*f.advance/100).toLocaleString("en-IN")}</b><span>{f.advance}% advance (held)</span></div></div>
{per<1000&&<div className="err">⚠ Budget per creator is very low — quality creators may not apply. Consider fewer creators or a bigger budget.</div>}
<label className="lbl">Advance to deposit now</label><div style={{display:"flex",gap:10}}>{ADVANCE_OPTIONS.map(p=>(
<button key={p} className={`pay ${f.advance===p?"on":""}`} onClick={()=>setF({...f,advance:p})}>{p}%</button>))}</div>
<p style={{fontSize:13,color:"var(--gray)"}}>Advance options preview — final policy is being set. Refund before a creator is selected follows the order terms (see refund panel).</p></>}
{step===1&&<><div style={{marginBottom:16}}><label className="lbl">Brief templates — tap to start, then edit</label>
<div style={{display:"flex",gap:8,flexWrap:"wrap"}}>{[
["🍵 Product logo placement","Place our logo bottom-right inside the safe area for at least 8 seconds in your regular video. Do not cover faces or subtitles. Mention the brand name once naturally. Proof: live post link + screenshot showing the logo. Deadline: within the campaign window."],
["📱 App launch mention","Show our app logo on screen for 8+ seconds and say one honest line about what the app does. No fake claims, no bought views. Proof: live link + screenshot. We check views from the live link."],
["👗 Seasonal / Eid push","Logo visible in the opening and closing scenes, plus pinned comment with our page name. Keep your usual style — family-safe only. Proof: live link + screenshot showing logo and pinned comment."],
["🏪 Local shop promotion","Mention our shop name and area once, logo bottom-right 8+ seconds inside safe area. Best for creators in our district. Proof: live link + screenshot."]].map(([name,text])=>(
<button key={name} className="btn btn-ghost" style={{fontSize:14}} onClick={()=>setF({...f,brief:text})}>{name}</button>))}</div></div>
<div className="field"><label className="lbl">Brief for creators</label>
<textarea className="input" rows={7} value={f.brief} onChange={e=>setF({...f,brief:e.target.value})}
placeholder="Logo placement style, mention script, do/don't, deadline, proof needed…"/><SafetyScanPanel text={f.title+" "+f.brief}/></div><RightsMatrix value={f.rights} onChange={r=>setF({...f,rights:r})}/><AssetPackFields value={f.assetPack||EMPTY_ASSET_PACK} onChange={p=>setF({...f,assetPack:p})}/><DisclosureHelper defaultBrand={f.brand}/></>}
{step===2&&<div>{[["Title",f.title||"—"],["Brand",f.brand||"—"],["Category / platform",f.category+" · "+f.platform],
["Budget","৳"+f.budget.toLocaleString("en-IN")+" for "+f.creators+" creators ("+f.days+" days)"],
["Advance held",f.advance+"% = ৳"+Math.round(f.budget*f.advance/100).toLocaleString("en-IN")]].map(([k,v])=>(
<div className="row" key={k}><span style={{color:"var(--gray)",fontWeight:700}}>{k}</span><b>{v}</b></div>))}
<p style={{color:"var(--gray)",lineHeight:1.7}}>{f.brief}</p>
<h3 style={{marginTop:22}}>👀 How creators will see it</h3>
<div className="card" style={{padding:22,maxWidth:460}}><span className="chip">{f.category}</span>{" "}
<span className="badge amber">Pending review</span>
<h3 style={{fontSize:20,margin:"12px 0 6px"}}>{f.title||"Your campaign title"}</h3>
<p style={{color:"var(--gray)",margin:"0 0 8px"}}>🏢 {f.brand||"Your brand"} · {f.platform} · ⏳ {f.days} days</p>
<p style={{lineHeight:1.7}}>{f.brief?f.brief.slice(0,180):"Your brief preview…"}</p>
<b>৳{f.budget.toLocaleString("en-IN")}</b> <span style={{color:"var(--gray)"}}>for {f.creators} creators · advance held under order terms after deposit</span></div>
<ConsistencyList issues={checkCampaignDraft(f)}/>
<div style={{marginTop:22}}><h3>✔ Attestations</h3>
{([["disclosure",t("attestDisclosure")],["noGambling",t("attestNoGambling")],["original",t("attestOriginal")]] as const).map(([k,label])=>(
<label key={k} style={{display:"flex",gap:10,alignItems:"flex-start",marginBottom:12,lineHeight:1.6,cursor:"pointer"}}>
<input type="checkbox" checked={attest[k]} onChange={e=>setAttest({...attest,[k]:e.target.checked})} style={{marginTop:4}}/><span>{label}</span></label>))}</div></div>}
<div style={{display:"flex",gap:12,marginTop:24,flexWrap:"wrap"}}>
{step>0&&<button className="btn btn-ghost" onClick={()=>setStep(step-1)}>← Back</button>}
{step<2?<button className="btn btn-purple" onClick={()=>setStep(step+1)}>Continue →</button>
:<button className="btn btn-lime" disabled={busy} onClick={async()=>{setErr("");const issues=checkCampaignDraft(f).filter(i=>i.level==="error");if(issues.length){setErr(issues[0].msg);return}const assetErrs=validateAssetPack(f.assetPack||EMPTY_ASSET_PACK);if(assetErrs.length){setErr(t(assetErrs[0]));return}if(!attest.disclosure||!attest.noGambling||!attest.original){setErr("Tick all three attestations (disclosure, no gambling, original content) to publish.");return}setBusy(true);try{if(user)setCid(await createCampaignDoc(user.uid,{title:f.title,brand:f.brand||"My Brand",category:f.category,platform:f.platform,budget:f.budget,creatorsNeeded:f.creators,days:f.days,desc:f.brief,brief:f.brief,safetyFlags:scanBrief(f.title+" "+f.brief),advancePct:f.advance,rights:f.rights,assetPack:normaliseAssetPack(f.assetPack)||null,deadline:f.days+" days left"}));localStorage.removeItem("bhuiyan-campaign-draft");setDone(true);toast("Campaign created")}catch{setErr("Could not save to the server (Firestore permissions may block it). Draft is still saved on this device.")}finally{setBusy(false)}}}>{busy?"Publishing…":"Publish campaign (demo payment)"}</button>}
</div></div></DashShell>)}