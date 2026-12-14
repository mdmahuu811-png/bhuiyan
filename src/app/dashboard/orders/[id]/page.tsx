"use client"; import { use,useEffect,useState } from "react"; import Link from "next/link"; import { DashShell } from "@/components/dash";
import { demoOrders } from "@/lib/data"; import { fetchOrder, updateOrder, createReviewDoc, createDisputeDoc, type OrderDoc } from "@/lib/store";
import { DemoBadge, toast } from "@/components/widgets"; import { useAuth } from "@/lib/auth"; import { useLang } from "@/lib/i18n"; import { DisclosureHelper, HeldFundsPanel } from "@/components/money";
import { RightsMatrix, LogoProofLedger, ReportBlock } from "@/components/proof";
import { TopUpPanel } from "@/components/ops";
import { OrderNextAction } from "@/components/lifecycle"; import { CancelRequestPanel } from "@/components/control";
import { RevisionPanel, DeliveryPanel, DirectRouteWarning, ProofStandardChecklist, DisputePreview, EvidencePanel, CountedViewsPanel, AutoApprovalPanel, RevisionEscalationNote, NoShowNote } from "@/components/delivery"; import type { RevisionRequest, ExtensionRequest } from "@/lib/delivery";
import { OrderGuardsPanel, DirectWaiverNote, ProofExtrasPanel } from "@/components/ops18";
import { DEFAULT_RIGHTS, type RightsMap } from "@/lib/proof";
export default function P({params}:{params:Promise<{id:string}>}){const{id}=use(params);
const{user}=useAuth();const{t}=useLang();
const demo=demoOrders.find(x=>x.id===id);const[real,setReal]=useState<OrderDoc|null>(null);
const[link,setLink]=useState("");const[stage,setStage]=useState(demo?.status||"Loading…");
const[stars,setStars]=useState(5);const[reviewText,setReviewText]=useState("");const[reviewed,setReviewed]=useState(false);
const[showDispute,setShowDispute]=useState(false);const[revisions,setRevisions]=useState<RevisionRequest[]>([]);const[extensions,setExtensions]=useState<ExtensionRequest[]>([]);
const[disp,setDisp]=useState({reason:"Work not delivered",detail:"",evidenceLink:""});
const[disputeState,setDisputeState]=useState("");const[rights,setRights]=useState<RightsMap>(DEFAULT_RIGHTS);const[rightsFrozen,setRightsFrozen]=useState("");
useEffect(()=>{if(!demo)fetchOrder(id).then(o=>{setReal(o);setStage(o?o.status:"Not found");if(o?.proofLink)setLink(o.proofLink);if(o?.rights)setRights(o.rights);if(o?.rightsFrozenAt)setRightsFrozen(o.rightsFrozenAt);if(o){setRevisions(o.revisions);setExtensions(o.extensions)}})},[id,demo]);
const title=real?real.title:demo?demo.title:"Order";const withName=real?real.withName:demo?demo.with:"";
const amount=real?real.amount:demo?demo.amount:0;const live=!!real;
const completed=/approved|completed|paid/i.test(stage);
async function transition(status:string,patch:Record<string,unknown>={}){setStage(status);
 if(!real){toast("Demo order — stage updated on screen only.");return}
 try{await updateOrder(real.id,{status,...patch});toast("Order updated: "+status)}
 catch{toast("Updated on screen only — cloud sync failed (check connection / permissions).")}}
async function submitReview(){
 if(!reviewText.trim()){toast("Write a short review first.");return}
 setReviewed(true);
 if(user&&real){try{await createReviewDoc(user.uid,{creatorUsername:real.creatorUsername||"",creatorUid:real.creatorUid,orderId:real.id,brandName:user.name,stars,text:reviewText});toast("Review published on the creator profile ⭐")}
 catch{toast("Review shown on screen only — cloud sync failed (check connection / permissions).")}}
 else toast("Review noted in demo preview. Log in on a real order to publish.")}
async function submitDispute(){
 if(!disp.detail.trim()){toast("Describe what happened first.");return}
 setDisputeState("open");setStage("Dispute open — held money frozen");
 if(user){try{const did=await createDisputeDoc(user.uid,{orderId:id,reason:disp.reason,detail:disp.detail,evidenceLink:disp.evidenceLink});
   if(real)await updateOrder(real.id,{status:"Dispute open",disputeId:did});
   toast("Dispute opened — held money is frozen while admin reviews evidence.")}
 catch{toast("Dispute shown on screen only — cloud sync failed (check connection / permissions).")}}
 else toast("Dispute noted in demo preview. Log in to open for real.")}
const timeline:[string,string,boolean][]=[
 ["💰 Funded","Brand advance held by platform",true],
 ["🎬 In progress","Creator prepares logo placement",/progress|proof|approved|completed|paid|dispute/i.test(stage)],
 ["▶️ Proof submitted","Live post link shared in this room",/proof|approved|completed|paid/i.test(stage)],
 ["👁 Views verified","Checked from the live link, not screenshots",/approved|completed|paid/i.test(stage)],
 ["✅ Approved & released","Earnings move to creator wallet",completed],
 ...(disputeState?[["⚖️ Dispute open","Held money frozen · both sides submit evidence · admin decides",true] as [string,string,boolean]]:[]),
];
return(<DashShell title={t("orderRoom")+" · "+id.slice(0,12)} sub={title+" — with "+withName}>
<div style={{marginBottom:14}}><DemoBadge live={live}/></div>
<div className="tiles"><div className="tile"><b>${amount.toLocaleString("en-US")}</b><span>Held by platform (order terms)</span></div>
<div className="tile"><b>{stage}</b><span>Current stage</span></div><div className="tile"><b>{demo?demo.due:"—"}</b><span>Deadline</span></div></div>
<div className="stepsbar" aria-label={t("orderProgress")}>{["Funded","In progress","Proof submitted","Approved","Paid"].map(s=>(
<span key={s} className={["Funded","In progress",stage].includes(s)||s===stage?"on":""} aria-current={s===stage?"step":undefined}>{s}</span>))}</div>
<details className="fold49"><summary>🧭 Status timeline</summary><div className="panel" style={{marginBottom:18}}>
{timeline.map(([h,sub,done])=>(<div className="check" key={h} style={{opacity:done?1:.5}}>
<span className={`dot ${done?"done":""}`}>{done?"✓":""}</span><span><b>{h}</b><br/><small style={{color:"var(--gray)"}}>{sub}</small></span></div>))}
</div></details>
<OrderNextAction stage={stage}/>
<details className="fold49"><summary>{t("details50")}</summary>
<NoShowNote status={stage} dueDate={real?.deliveryDate} hasProof={!!link}/><DeliveryPanel dueDate={real?.deliveryDate} status={stage} extensions={extensions} demo={!real} onExtend={real?async(e)=>{const next=[...extensions,e];await updateOrder(real.id,{extensionRequests:next});setExtensions(next)}:async(e)=>{setExtensions([...extensions,e])}}/>
<RevisionPanel status={stage} revisions={revisions} demo={!real} onRequest={async(r)=>{const next=[...revisions,r];if(real)await updateOrder(real.id,{revisionRequests:next,status:"Revision requested"});setRevisions(next);setStage("Revision requested")}}/><RevisionEscalationNote used={revisions.length} included={real?.revisionsIncluded ?? 0}/>
<CancelRequestPanel status={stage} amount={amount} onRequest={real?async()=>{await updateOrder(real.id,{cancelRequestedAt:new Date().toISOString(),cancelRequestStatus:"requested"})}:undefined}/>
<HeldFundsPanel amount={amount} stage={stage}/>
<TopUpPanel amount={amount} onRecord={real?async(topUp,newTotal)=>{await updateOrder(real.id,{topUps:[...((real as unknown as {topUps?:unknown[]}).topUps||[]),{topUp,newTotal,at:new Date().toISOString(),demo:true}]})}:undefined}/>
<RightsMatrix value={rights} frozenAt={rightsFrozen||undefined} onChange={rightsFrozen?undefined:setRights}/>
{!rightsFrozen&&<div style={{margin:"-8px 0 18px"}}><button className="btn btn-ghost" onClick={async()=>{const at=new Date().toISOString().slice(0,10);setRightsFrozen(at);if(real){try{await updateOrder(real.id,{rights,rightsFrozenAt:at});toast("Rights snapshot frozen on this order 📜")}catch{toast("Frozen on screen — cloud sync failed (check connection / permissions).")}}else toast("Rights snapshot frozen (demo preview).")}}>📜 Freeze agreed rights snapshot</button>
<p style={{color:"var(--gray)",fontSize:13,lineHeight:1.6}}>Freezing records the agreed rights above. Later changes need a new agreement from both sides in messages.</p></div>}
<DirectWaiverNote/><ProofExtrasPanel/><OrderGuardsPanel/><DirectRouteWarning/><ProofStandardChecklist/><EvidencePanel/><CountedViewsPanel amount={amount}/><AutoApprovalPanel/><LogoProofLedger orderId={id} initialLink={link} onSave={real?async(p)=>{await updateOrder(real.id,{proof:p,proofLink:p.liveLink||link})}:undefined}/>
<DisclosureHelper defaultBrand={withName}/>
</details>
<div className="panel" style={{marginBottom:18}}><h3>{t("submitProof")}</h3>
<p style={{color:"var(--gray)",lineHeight:1.7}}>Paste the live post link. Views are verified from the link itself — screenshots alone are never enough. <Link href="/view-verification" style={{fontWeight:700}}>How view verification works →</Link></p>
<div style={{display:"flex",gap:10,flexWrap:"wrap"}}><input className="input" style={{flex:1,minWidth:240}} placeholder="https://facebook.com/…/videos/…" value={link} onChange={e=>setLink(e.target.value)} aria-label={t("livePostLink")}/>
<button className="btn btn-lime" onClick={()=>/^https?:\/\/\S+\.\S+/.test(link.trim())?transition("Proof submitted",{proofLink:link.trim()}):toast("Paste a valid live post link first (https://…).")}>{t("submitProof")}</button></div>
{stage==="Proof submitted"&&<div className="ok" style={{marginTop:14}} role="status">✅ Proof received{live?" and saved":" (demo)"}. Bhuiyan reviews views, then releases payment.</div>}</div>
<div className="panel" style={{marginBottom:18}}><h3>Order actions</h3>
<div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
<p style={{color:"var(--gray)",lineHeight:1.7,margin:"0 0 12px"}}>Bhuiyan checks your proof and views, then releases payment in dollars. You only submit proof here.</p><Link href="/help" className="btn btn-ghost">🛟 Help</Link>
<Link href={`/dashboard/orders/${id}/invoice`} className="btn btn-ghost">🧾 Invoice / receipt</Link>
<Link href={`/dashboard/orders/${id}/roi`} className="btn btn-ghost">📈 ROI report</Link>
<ReportBlock targetType="order" targetId={id} targetName={title}/>
<button className="btn btn-ghost" onClick={()=>setShowDispute(!showDispute)} aria-expanded={showDispute}>⚖️ {t("raiseDispute")}</button></div>
<p style={{color:"var(--gray)",fontSize:14}}>Disputes freeze held money while both sides submit evidence.</p>
{showDispute&&(<div style={{borderTop:"1px solid var(--line)",paddingTop:16,marginTop:8}}>
<label className="lbl">Reason</label>
<select className="input" value={disp.reason} onChange={e=>setDisp({...disp,reason:e.target.value})} aria-label="Dispute reason">
{["Work not delivered","Logo not visible / wrong placement","Views look bought or fake","Missed deadline","Other"].map(r=><option key={r}>{r}</option>)}</select>
<label className="lbl" style={{marginTop:14}}>What happened?</label>
<textarea className="input" rows={4} value={disp.detail} onChange={e=>setDisp({...disp,detail:e.target.value})} placeholder="Dates, agreed placement, what the live post shows…" aria-label="Dispute details"/>
<label className="lbl" style={{marginTop:14}}>Evidence link (live post / screenshot)</label>
<input className="input" value={disp.evidenceLink} onChange={e=>setDisp({...disp,evidenceLink:e.target.value})} placeholder="https://…" aria-label="Evidence link"/>
<DisputePreview amount={amount}/><button className="btn btn-purple" style={{marginTop:16}} onClick={submitDispute}>⚖️ Open dispute — freeze held money</button>
{disputeState&&<div className="ok" style={{marginTop:14}} role="status">⚖️ Dispute {disputeState}. Admin reviews evidence from both sides; held money stays frozen until decided. Track it via <Link href="/dashboard/support" style={{fontWeight:800}}>Support</Link>.</div>}
</div>)}</div>
<div className="panel"><h3>⭐ {t("writeReview")}</h3>
{completed?(reviewed?<div className="ok" role="status">⭐ Thanks — your {stars}-star review helps Bhuiyan improve campaigns.</div>:<>
<div role="radiogroup" aria-label={t("starRating")} style={{display:"flex",gap:6,marginBottom:12}}>
{[1,2,3,4,5].map(n=>(<button key={n} role="radio" aria-checked={stars===n} onClick={()=>setStars(n)}
 style={{fontSize:30,background:"none",border:"none",cursor:"pointer",color:n<=stars?"#f59e0b":"#d1d5db",padding:2}} aria-label={n+" stars"}>★</button>))}</div>
<textarea className="input" rows={3} value={reviewText} onChange={e=>setReviewText(e.target.value)}
 placeholder="Was the logo placement natural? Did views match the live link? Delivered on time?" aria-label="Review text"/>
<button className="btn btn-lime" style={{marginTop:14}} onClick={submitReview}>{t("submitReview")}</button></>)
:<p style={{color:"var(--gray)",lineHeight:1.7}}>Reviews open after the order is approved/completed, so reviews are tied to a completed order in this room.</p>}
</div>
</DashShell>)}
