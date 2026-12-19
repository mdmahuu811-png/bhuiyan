"use client"; import { use,useEffect,useRef,useState } from "react"; import Link from "next/link"; import { DashShell } from "@/components/dash";
import { demoOrders, deadlineLabel95, safeHttpHref311 } from "@/lib/data"; import { fetchOrder, updateOrder, createReviewDoc, createDisputeDoc, type OrderDoc } from "@/lib/store";
import { DemoBadge } from "@/components/widgets"; import { Skeleton76 } from "@/components/inner76"; import { useAuth } from "@/lib/auth"; import { useLang } from "@/lib/i18n"; import { DisclosureHelper, HeldFundsPanel } from "@/components/money";
import { RightsMatrix, LogoProofLedger, ReportBlock } from "@/components/proof";
import { TopUpPanel } from "@/components/ops";
import { OrderNextAction } from "@/components/lifecycle"; import { CancelRequestPanel } from "@/components/control";
import { RevisionPanel, DeliveryPanel, DirectRouteWarning, ProofStandardChecklist, DisputePreview, EvidencePanel, CountedViewsPanel, AutoApprovalPanel, RevisionEscalationNote, NoShowNote } from "@/components/delivery"; import type { RevisionRequest, ExtensionRequest } from "@/lib/delivery";
import { OrderGuardsPanel, DirectWaiverNote, ProofExtrasPanel } from "@/components/ops18";
import { DEFAULT_RIGHTS, type RightsMap } from "@/lib/proof";
import { parseProofLink314 } from "@/lib/prooflink314"; // i314 pass4
export default function P({params}:{params:Promise<{id:string}>}){const{id}=use(params);
const{user}=useAuth();const{t}=useLang();
const demo=demoOrders.find(x=>x.id===id);const[real,setReal]=useState<OrderDoc|null>(null);
const[link,setLink]=useState("");const[stage,setStage]=useState(demo?.status||"Loading…");
const[stars,setStars]=useState(5);const[reviewText,setReviewText]=useState("");const[reviewed,setReviewed]=useState(false);
const[showDispute,setShowDispute]=useState(false);const[revisions,setRevisions]=useState<RevisionRequest[]>([]);const[extensions,setExtensions]=useState<ExtensionRequest[]>([]);
const[disp,setDisp]=useState({reason:"Work not delivered",detail:"",evidenceLink:""});
const[disputeState,setDisputeState]=useState("");const[note395,setNote395]=useState("");const[loaded395,setLoaded395]=useState(!!demo);const toast=(m:string)=>setNote395(m);const[rights,setRights]=useState<RightsMap>(DEFAULT_RIGHTS);const[rightsFrozen,setRightsFrozen]=useState("");
const uid402=user?.uid??null;const uidRef402=useRef<string|null>(uid402);uidRef402.current=uid402; // overnight-local async order actions apply only to the account that started them
const[seenUid402,setSeenUid402]=useState(uid402);
if(seenUid402!==uid402){setSeenUid402(uid402);setReal(null);setLink("");setStage(demo?.status||"Loading…");setStars(5);setReviewText("");setReviewed(false);setShowDispute(false);setRevisions([]);setExtensions([]);setDisp({reason:"Work not delivered",detail:"",evidenceLink:""});setDisputeState("");setNote395("");setLoaded395(!!demo);setRights(DEFAULT_RIGHTS);setRightsFrozen("")} // overnight-local account switch: previous account order room never linger into next account (render-time clear, no frame leak)
useEffect(()=>{let alive402=true;if(location.hash==="#dispute")setShowDispute(true);if(!demo)fetchOrder(id).then(o=>{if(!alive402)return;setLoaded395(true);setReal(o);setStage(o?o.status:"Not found");if(o?.proofLink)setLink(o.proofLink);if(o?.rights)setRights(o.rights);if(o?.rightsFrozenAt)setRightsFrozen(o.rightsFrozenAt);if(o){setRevisions(o.revisions);setExtensions(o.extensions)}}).catch(()=>{if(alive402)setLoaded395(true)});return()=>{alive402=false}},[id,demo,uid402]); // overnight-local stale order fetch never overwrites next account
const title=real?real.title:demo?demo.title:"Order";const withName=real?real.withName:demo?demo.with:"";
const amount=real?real.amount:demo?demo.amount:0;const live=!!real;
const completed=/approved|completed|paid/i.test(stage);
const rate87=real?.ratePerMillion??demo?.ratePerMillion??null;
const counted87=real?.countedViews??demo?.countedViews??null;
const cap87=real?.capCents309?real.capCents309/100:amount;const accrued87=rate87!==null&&counted87!==null&&cap87>0?Math.min(cap87,(counted87/1000000)*rate87):null; // i312 unknown cap: no uncapped estimate
const dl87=real?.deliveryDate?new Date(real.deliveryDate):demo?(()=>{const d=new Date();d.setDate(d.getDate()+demo.dueDays);return d})():null;
const proofState87=/revision/i.test(stage)?"revision":/proof/i.test(stage)?"waiting":completed||/cancel|disput/i.test(stage)?"closed":"open";
async function transition(status:string,patch:Record<string,unknown>={}){const forUid402=uid402;const prevStage311=stage;setStage(status);
 if(!real){toast("Demo order — stage updated on screen only.");return}
 try{await updateOrder(real.id,{status,...patch});if(uidRef402.current===forUid402)toast("Order updated: "+status)}
 catch{if(uidRef402.current!==forUid402)return;setStage(prevStage311);toast("Could not update — proof may be locked after approval, or sync failed.")}} // i311 pass3 no phantom stage
async function submitReview(){ // i398 was phantom thanks: setReviewed before await, store always rejects promoter reviews
 if(!reviewText.trim()){toast("Write a short review first.");return}
 if(user&&real){const forUid402=uid402;try{await createReviewDoc(user.uid,{creatorUsername:real.creatorUsername||"",creatorUid:real.creatorUid,orderId:real.id,brandName:user.name,stars,text:reviewText});if(uidRef402.current!==forUid402)return;setReviewed(true);toast("Feedback saved ⭐")}
 catch{if(uidRef402.current!==forUid402)return;toast("Feedback could not be saved — your text is kept below, please try again.")}}
 else {setReviewed(true);toast("Review noted in demo preview. Log in on a real order to publish.")}}
async function submitDispute(){ // i398 rollback phantom dispute on failure
 if(!disp.detail.trim()){toast("Describe what happened first.");return}
 const forUid402=uid402;const prevStage398=stage, prevDisp398=disputeState;
 setDisputeState("open");setStage("Dispute open — earning stays Pending");
 if(user){try{const did=await createDisputeDoc(user.uid,{orderId:id,reason:disp.reason,detail:disp.detail,evidenceLink:disp.evidenceLink});
   if(real)await updateOrder(real.id,{status:"Dispute open",disputeId:did});
   if(uidRef402.current===forUid402)toast("Dispute opened — the earning stays Pending while evidence is reviewed.")}
 catch{if(uidRef402.current!==forUid402)return;setDisputeState(prevDisp398);setStage(prevStage398);toast("Dispute could not be opened — nothing changed, your text is kept below. Please try again.")}}
 else toast("Dispute noted in demo preview. Log in to open for real.")}
const timeline:[string,string,boolean][]=[
 ["Selected","Campaign posted by Iftopia; rate shown before you applied",true],
 ["In progress","Promoter prepares logo placement",/progress|proof|approved|completed|paid|dispute/i.test(stage)],
 ["Proof submitted","Live post link shared in this room",/proof|approved|completed|paid/i.test(stage)],
 ["Views verified","Checked from the live link, not screenshots",/approved|completed|paid/i.test(stage)],
 ["Approved & released","Earnings move to Available in Payment Overview",completed],
 ...(disputeState?[["Dispute open","Earning stays Pending · submit evidence · human review decides",true] as [string,string,boolean]]:[]),
];
if(!demo&&!loaded395)return(<DashShell title={t("orderRoom")} sub=""><div aria-busy="true" aria-label="Loading order"><Skeleton76 rows={3}/></div></DashShell>); // i395 loading skeleton, no $0 flash
if(!demo&&loaded395&&!real)return(<DashShell title={t("orderRoom")} sub=""><div className="empty"><h2>Order not found</h2><p style={{color:"var(--gray)",lineHeight:1.7}}>This order may have been removed, or the link is wrong.</p><Link className="btn btn-purple" href="/dashboard/my-work?view=orders">My Orders</Link></div></DashShell>); // i395 not-found, no dead $0 room
return(<DashShell title={t("orderRoom")+" · "+id.slice(0,12)} sub={title+" — with "+withName}>
{note395&&<div className="ok" role="status" style={{marginBottom:14}}>{note395}</div>}
<div style={{marginBottom:14}}><DemoBadge live={live}/></div>
<div className="tiles"><div className="tile"><b>${amount.toLocaleString("en-US")}</b><span>Pending until proof and counted views are reviewed</span></div>
<div className="tile"><b>{stage}</b><span>Current stage</span></div><div className="tile tile95"><b>{dl87?deadlineLabel95(dl87):"—"}</b><span>Deadline</span></div>
{rate87!==null&&<div className="tile"><b>${rate87} per 1M counted views</b><span>Rate</span></div>}
{counted87!==null&&<div className="tile"><b>{counted87.toLocaleString("en-US")}</b><span>{t("countedEst314")}</span></div>}
{accrued87!==null&&<div className="tile"><b>${accrued87.toFixed(2)}</b><span>{t("accruedEst314")} · cap ${cap87}</span></div>}</div>
<div className="stepsbar" aria-label={t("orderProgress")}>{["Funded","In progress","Proof submitted","Approved","Paid"].map(s=>(
<span key={s} className={["Funded","In progress",stage].includes(s)||s===stage?"on":""} aria-current={s===stage?"step":undefined}>{s}</span>))}</div>
<details className="fold49"><summary>🧭 Status timeline</summary><div className="panel" style={{marginBottom:18}}>
{timeline.map(([h,sub,done])=>(<div className="check" key={h} style={{opacity:done?1:.5}}>
<span className={`dot ${done?"done":""}`}>{done?"✓":""}</span><span><b>{h}</b><br/><small style={{color:"var(--gray)"}}>{sub}</small></span></div>))}
</div></details>
<p className="tier314" role="note">{t("tierAuto314")} {t("tierManual314")}</p>
<OrderNextAction stage={stage}/>
<div className="panel proof95" id="proof"><h3>{proofState87==="revision"?t("resubmit87"):t("submitProof")}</h3>
{!!real?.proofLinks?.length&&<p>{t("proofSubmittedLinks402")} ({real.proofLinks.length}/20): {real.proofLinks.map((l,i)=><span key={l.platform+l.id}> <a href={safeHttpHref311(l.url)} target="_blank" rel="noreferrer">Video {i+1} ↗</a>{l.countedViews>0?` (${l.countedViews.toLocaleString("en-US")} views)`:""}</span>)}</p>}
{link&&<p><a href={safeHttpHref311(link)} target="_blank" rel="noreferrer" style={{fontWeight:700}}>{t("viewProof87")} ↗</a></p>}
{proofState87!=="closed"&&<><input className="input" inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={link} onChange={e=>setLink(e.target.value)} placeholder="https://…" aria-label={t("submitProof")} enterKeyHint="send" onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();(e.currentTarget.parentElement?.querySelector(".btn-purple") as HTMLButtonElement|null)?.click()}}} />
<button className="btn btn-purple" onClick={()=>{const p314=/^https?:\/\/\S+\.\S+/.test(link.trim())||link.includes("http")?parseProofLink314(link):null;return p314?transition("Proof submitted",{proofLink:(real?.proofLinks?.[0]?.url||p314.canonical),proofLinks:[...(real?.proofLinks||[]).filter(l=>!(l.platform===p314.platform&&l.id===p314.id)),{url:p314.canonical,platform:p314.platform,id:p314.id,countedViews:0}].slice(0,20)}):toast(t("proofWrongPlat314").replaceAll("{p}","Facebook/TikTok/YouTube"))}}>{proofState87==="revision"?t("resubmit87"):t("submitProof")}</button>
{(()=>{const p314=parseProofLink314(link);return p314?<p role="status" style={{color:"var(--gray)",fontSize:13}}>✓ {t("linkOk314").replace("{p}",p314.platform)} · {p314.platform==="Facebook"?t("safeFb314"):p314.platform==="TikTok"?t("safeTt314"):t("safeYt314")}</p>:null})()}</>}
</div>
<details className="fold49"><summary>{t("details50")}</summary>
<NoShowNote status={stage} dueDate={real?.deliveryDate} hasProof={!!link}/><DeliveryPanel dueDate={real?.deliveryDate} status={stage} extensions={extensions} demo={!real} onExtend={real?async(e)=>{const forUid402=uid402;const next=[...extensions,e];await updateOrder(real.id,{extensionRequests:next});if(uidRef402.current===forUid402)setExtensions(next)}:async(e)=>{setExtensions([...extensions,e])}}/>
<RevisionPanel status={stage} revisions={revisions} demo={!real} onRequest={async(r)=>{const forUid402=uid402;const next=[...revisions,r];if(real)await updateOrder(real.id,{revisionRequests:next,status:"Revision requested"});if(uidRef402.current!==forUid402)return;setRevisions(next);setStage("Revision requested")}}/><RevisionEscalationNote used={revisions.length} included={real?.revisionsIncluded ?? 0}/>
<CancelRequestPanel status={stage} amount={amount} onRequest={real?async()=>{await updateOrder(real.id,{cancelRequestedAt:new Date().toISOString(),cancelRequestStatus:"requested"})}:undefined}/>
<HeldFundsPanel amount={amount} stage={stage}/>
<TopUpPanel amount={amount} onRecord={real?async(topUp,newTotal)=>{await updateOrder(real.id,{topUps:[...((real as unknown as {topUps?:unknown[]}).topUps||[]),{topUp,newTotal,at:new Date().toISOString(),demo:true}]})}:undefined}/>
<RightsMatrix value={rights} frozenAt={rightsFrozen||undefined} onChange={rightsFrozen?undefined:setRights}/>
{!rightsFrozen&&<div style={{margin:"-8px 0 18px"}}><button className="btn btn-ghost" onClick={async()=>{const forUid402=uid402;const at=new Date().toISOString().slice(0,10);setRightsFrozen(at);if(real){try{await updateOrder(real.id,{rights,rightsFrozenAt:at});if(uidRef402.current===forUid402)toast("Rights snapshot frozen on this order 📜")}catch{if(uidRef402.current===forUid402)toast("Frozen on screen — cloud sync failed (check connection / permissions).")}}else toast("Rights snapshot frozen.")}}>📜 Freeze agreed rights snapshot</button>
<p style={{color:"var(--gray)",fontSize:13,lineHeight:1.6}}>Freezing records the agreed rights above. Later changes need a new agreement from both sides in messages.</p></div>}
<DirectWaiverNote/><ProofExtrasPanel/><OrderGuardsPanel/><DirectRouteWarning/><ProofStandardChecklist/><EvidencePanel/><CountedViewsPanel amount={amount}/><AutoApprovalPanel/><LogoProofLedger orderId={id} initialLink={link} onSave={real?async(p)=>{await updateOrder(real.id,{proof:p,proofLink:p.liveLink||link})}:undefined}/>
<DisclosureHelper defaultBrand={withName}/>
</details>
<div className="panel" style={{marginBottom:18}} id="dispute"><h3>Order actions</h3>
<div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
<p style={{color:"var(--gray)",lineHeight:1.7,margin:"0 0 12px"}}>Iftopia checks your proof and views, then releases payment in dollars. You only submit proof here.</p><Link href="/help" className="btn btn-ghost">🛟 Help</Link>
<Link href={`/dashboard/orders/${id}/invoice`} className="btn btn-ghost">🧾 Invoice / receipt</Link>
<Link href={`/dashboard/orders/${id}/roi`} className="btn btn-ghost">📈 ROI report</Link>
<ReportBlock targetType="order" targetId={id} targetName={title}/>
<button className="btn btn-ghost" onClick={()=>setShowDispute(!showDispute)} aria-expanded={showDispute}>⚖️ {t("raiseDispute")}</button></div>
<p style={{color:"var(--gray)",fontSize:14}}>A dispute keeps the related earning Pending while evidence is reviewed.</p>
{showDispute&&(<div style={{borderTop:"1px solid var(--line)",paddingTop:16,marginTop:8}}>
<label className="lbl">Reason</label>
<select className="input" value={disp.reason} onChange={e=>setDisp({...disp,reason:e.target.value})} aria-label="Dispute reason">
{["Work not delivered","Logo not visible / wrong placement","Views look bought or fake","Missed deadline","Other"].map(r=><option key={r}>{r}</option>)}</select>
<label className="lbl" style={{marginTop:14}}>What happened?</label>
<textarea className="input" rows={4} value={disp.detail} onChange={e=>setDisp({...disp,detail:e.target.value})} placeholder="Dates, agreed placement, what the live post shows…" aria-label="Dispute details"/>
<label className="lbl" style={{marginTop:14}}>Evidence link (live post / screenshot)</label>
<input className="input" inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={disp.evidenceLink} onChange={e=>setDisp({...disp,evidenceLink:e.target.value})} placeholder="https://…" aria-label="Evidence link"/>
<DisputePreview amount={amount}/><button className="btn btn-purple" style={{marginTop:16}} onClick={submitDispute}>⚖️ Open dispute — keep earning Pending</button>
{disputeState&&<div className="ok" style={{marginTop:14}} role="status">⚖️ Dispute {disputeState}. Admin reviews evidence from both sides; the earning stays Pending until decided. Track it via <Link href="/dashboard/support" style={{fontWeight:800}}>Support</Link>.</div>}
</div>)}</div>
<div className="panel"><h3>⭐ {t("writeReview")}</h3>
{completed?(reviewed?<div className="ok" role="status">⭐ Thanks — your {stars}-star review helps Iftopia improve campaigns.</div>:<>
<div role="radiogroup" aria-label={t("starRating")} style={{display:"flex",gap:6,marginBottom:12}}>
{[1,2,3,4,5].map(n=>(<button key={n} role="radio" aria-checked={stars===n} onClick={()=>setStars(n)}
 style={{fontSize:30,background:"none",border:"none",cursor:"pointer",color:n<=stars?"#f59e0b":"#d1d5db",padding:2}} aria-label={n+" stars"}>★</button>))}</div>
<textarea className="input" rows={3} value={reviewText} onChange={e=>setReviewText(e.target.value)}
 placeholder="Was the logo placement natural? Did views match the live link? Delivered on time?" aria-label="Review text"/>
<button className="btn btn-lime" style={{marginTop:14}} onClick={submitReview}>{t("submitReview")}</button></>)
:<p style={{color:"var(--gray)",lineHeight:1.7}}>Reviews open after the order is approved/completed, so reviews are tied to a completed order in this room.</p>}
</div>
</DashShell>)}

