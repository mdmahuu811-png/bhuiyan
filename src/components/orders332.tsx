"use client";
// i102 $NaN never renders; non-string proof never crashes render
// Iteration 87 My Orders PX + functional (Ajgubi measured, master
// system): header tile64 r16 gradient, H1 36 sub17, tabs620x52 pad6
// tab40 with synced counts, empty320 dashed icon56 heading20.
// Canonical status In progress→Proof submitted→(Revision requested→
// resubmit)→Pending payment→Paid (+Cancelled/Dispute). Proof form
// only when action is needed — proof_submitted waits, never resubmits.
// Row link to order room, $/1M rate, counted views, accrued $
// (counted/1M x rate, capped at order amount), absolute deadline,
// next step, timeline detail, search/sort, money sums sync with
// Overview/Applications/Earnings (demo held $88 + paid $25 = $113).
// Sidebar format locked, promoter-only, dollar-only.
import Link from "next/link";
import { useEffect, useState } from "react";
import { DashShell, badgeCls } from "@/components/dash";
import { campaigns, demoOrders, campaignMaxCap, campaignRate, accruedFor, deadlineLabel95 } from "@/lib/data";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { fetchMyOrders98, updateOrder, normStatus98, type OrderDoc } from "@/lib/store";
import { toast } from "@/components/widgets";
import { LineIcon } from "@/components/line-icon";
import { SegTabs74, Empty74 } from "@/components/ajgubi74";
import { Skeleton76 } from "@/components/inner76";
import { parseProofLink314 } from "@/lib/prooflink314"; // i314 pass4 platform link parser

type Canon = "inProgress" | "proofSubmitted" | "revision" | "pendingPay" | "paid" | "cancelled" | "disputed";
// Iteration 98 strict enum: "unpaid"/"incomplete" never read as paid.
const canon = (s: string): Canon => {
  const v = normStatus98(s);
  if (["disputed", "dispute", "dispute open"].includes(v)) return "disputed";
  if (["cancelled", "canceled", "rejected", "declined"].includes(v)) return "cancelled";
  if (["paid", "payment sent", "payout sent"].includes(v)) return "paid";
  if (["approved", "pending payment", "payment pending", "proof approved", "completed"].includes(v)) return "pendingPay";
  if (["revision", "revision requested"].includes(v)) return "revision";
  if (["proof submitted", "proof received", "proof"].includes(v)) return "proofSubmitted";
  return "inProgress";
};
// Iteration 97: revision/disputed get their own tabs instead of
// hiding inside Active; money sums below still count them as held.
const bucket = (c: Canon) =>
  c === "paid" ? "completed" : c === "pendingPay" ? "pendingpay"
  : c === "cancelled" ? "cancelled" : c === "revision" ? "revision"
  : c === "disputed" ? "disputed" : "active";
const money = (n: number) => "$" + (Number.isFinite(n) ? Math.max(0, n) : 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function OrdersView332({ embedded332 = false }: { embedded332?: boolean } = {}) {
  const { user } = useAuth(); const { t, lang } = useLang();
  const [real, setReal] = useState<OrderDoc[] | null>(null);
  const [tab, setTab] = useState("active");
  // i181  every My Orders tab opens its OWN tab — click switches
  // the view AND the URL (?tab=pending/completed/revision/disputed),
  // deep link + back/forward land on that same tab, and a stale ?q=
  // search can never make every tab look like the same tab again.
  const TABS181 = ["active", "pendingpay", "completed", "revision", "disputed", "cancelled"];
  const openTab181 = (id: string) => {
    if (!TABS181.includes(id)) return;
    setQ(""); setOpen(""); setTab(id);
    try { const u = new URL(window.location.href); u.searchParams.set(embedded332 ? "otab" : "tab", id); u.searchParams.delete("q"); window.history.pushState(null, "", u); } catch {}
  };
  const [q, setQ] = useState(""); const [sort, setSort] = useState("new");
  const [links, setLinks] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<Record<string, string>>({});
  const [open, setOpen] = useState(""); const [sending98, setSending98] = useState(""); const [loadErr98, setLoadErr98] = useState(false); const [reload98, setReload98] = useState(0); const [truncated247, setTruncated247] = useState(false);
  useEffect(() => { if (!user) return; let alive106 = true; fetchMyOrders98(user.uid).then((r) => { if (!alive106) return; setReal(r.items); setLoadErr98(!r.ok); setTruncated247(!!r.truncated); }); /* i247 */ return () => { alive106 = false; }; }, [user, reload98]); // i106 stale fetch never overwrites
  useEffect(() => {
    const read181 = () => { const sp = new URLSearchParams(window.location.search); const tb = sp.get(embedded332 ? "otab" : "tab") || (embedded332 ? sp.get("tab") : null); if (tb && TABS181.includes(tb)) setTab(tb); const q98 = sp.get("q"); setQ(q98 || ""); };
    read181(); window.addEventListener("popstate", read181); return () => window.removeEventListener("popstate", read181);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [receipt314, setReceipt314] = useState<Record<string, string>>({});
  const [checks314, setChecks314] = useState<Record<string, boolean[]>>({}); // i314 pass3 round25 5-toggle pre-submit check
  useEffect(() => { try { const d = JSON.parse(localStorage.getItem("bhuiyan-proof-draft314") || "{}"); if (d && typeof d === "object") setLinks(Object.fromEntries(Object.entries(d).filter(([, x]) => typeof x === "string")) as Record<string, string>); } catch {} }, []); // i314 proof draft restore, device only
  useEffect(() => { try { const v = JSON.parse(localStorage.getItem("bhuiyan-proof87") || "{}"); setSent(v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).filter(([, x]) => typeof x === "string")) as Record<string, string> : {}); } catch {} }, []); // i100 storage guard
  const live = !!user;
  const campOf = (id?: string, brand?: string) => campaigns.find((c) => c.id === id) ?? campaigns.find((c) => c.brand === brand);
  const work = (live
    ? (real ?? []).map((o) => {
        const dl = o.deliveryDate ? new Date(o.deliveryDate) : null;
        // i311 order snapshots (cap/rate/brand/platform), demo lookup never for live rows
        const cap311 = o.capCents309 && o.capCents309 > 0 ? o.capCents309 / 100 : null;
        return { id: o.id, title: typeof o.title === "string" ? o.title : "Iftopia", brand: o.brand311 || o.withName || "Iftopia", platform: o.platform311 ?? "",
          status: typeof o.status === "string" ? o.status : "", amount: Math.max(0, Math.min(Number.isFinite(o.amount) ? o.amount : 0, cap311 ?? (Number.isFinite(o.amount) ? o.amount : 0))), cap: cap311 ?? Math.max(0, Number.isFinite(o.amount) ? o.amount : 0), campaignId: o.campaignId || "", rate: Number.isFinite(o.ratePerMillion) ? Math.max(0, o.ratePerMillion as number) : null, // i101: negative money/views never render
          counted: Number.isFinite(o.countedViews) ? Math.max(0, o.countedViews as number) : null, proof: typeof o.proofLink === "string" ? o.proofLink : "",
          deadline: dl && !isNaN(dl.getTime()) ? dl : null, demo: false };
      })
    : demoOrders.map((o) => {
        const c = campOf(o.campaignId, o.with);
        const dl = new Date(); dl.setDate(dl.getDate() + o.dueDays);
        return { id: o.id, title: o.title, brand: o.with, platform: c?.platform ?? "",
          status: sent[o.id] && ["inProgress", "revision"].includes(canon(o.status)) ? "proof_submitted" : o.status,
          amount: Math.min(o.amount, c ? campaignMaxCap(c) : o.amount), cap: c ? campaignMaxCap(c) : o.amount, campaignId: o.campaignId,
          rate: o.ratePerMillion, counted: o.countedViews,
          proof: sent[o.id] || o.proofLink, deadline: dl, demo: true };
      })).filter((x, i, arr) => arr.findIndex((y) => y.id === x.id) === i).map((x) => { // i103 duplicate doc never double-counts held/paid
        const cn = canon(x.status);
        const accrued = x.rate !== null && x.counted !== null
          ? accruedFor(x.counted, x.rate, x.cap) : null;
        const days = x.deadline ? Math.ceil((x.deadline.getTime() - Date.now()) / 86400000) : null;
        return { ...x, canon: cn, accrued, days };
      });
  const shown = work
    .filter((x) => (q.trim() ? true : bucket(x.canon) === tab) // i105 spaces-only q never hides tab bucket // i99 BUG: deep-link ?q= hid selected/completed orders behind Active tab
      && (!q.trim() || (x.title + " " + x.brand + " " + x.id + " " + x.platform + " " + x.campaignId).toLowerCase().includes(q.trim().toLowerCase())))
    .sort((a, b) => sort === "amount" ? b.amount - a.amount
      : sort === "accrued" ? (b.accrued ?? 0) - (a.accrued ?? 0)
      : sort === "rate" ? (b.rate ?? 0) - (a.rate ?? 0)
      : sort === "deadline" ? (a.deadline?.getTime() ?? 9e15) - (b.deadline?.getTime() ?? 9e15) : 0);
  const count = (b: string) => work.filter((x) => bucket(x.canon) === b).length;
  const clearFilters = () => { setQ(""); setSort("new"); };
  const steps: Canon[] = ["inProgress", "proofSubmitted", "pendingPay", "paid"];
  const body332 = (<>
      {!embedded332 && <div className="ord87-head ord117-head ord118-head">
        <span className="ord87-tile"><LineIcon name="bag" size={30} /></span>
        <span className="ord87-headtxt"><h1>{t("myOrders")}</h1><p>{t("ordersSub77")}</p></span>
      </div>}
      {(() => { const first118 = work.find((x) => x.canon === "inProgress" || x.canon === "revision"); return (
        <Link className="btn btn-purple ord118-record ord119-record" href={first118 ? `/dashboard/orders/${encodeURIComponent(first118.id)}` : "/dashboard/campaigns"}>
          <LineIcon name="upload" size={18} />{t("recordProof118")}</Link>); })()}
      {((count("revision") > 0 && tab !== "revision") || (count("disputed") > 0 && tab !== "disputed")) && <p className="need99" role="status">{t("needAction99").replace("{n}", String(count("revision") + count("disputed")))} <button type="button" onClick={() => openTab181(count("revision") ? "revision" : "disputed")}>{t("view99")} →</button></p>}
      {loadErr98 && <p className="load98-err" role="alert">{t("loadErr98")} <button type="button" onClick={() => setReload98(reload98 + 1)}>{t("retry97")}</button></p>}
      {truncated247 && <p className="load98-err" role="status">{t("truncated247")}</p>}
      <nav className="ord144-tabs" role="tablist" aria-label={t("myOrders")} style={{display:"flex",width:512,maxWidth:"100%",height:42,padding:5,gap:3,background:"#f1f5f9",border:"1px solid #e8edf3",borderRadius:12,boxSizing:"border-box",overflow:"hidden"}}>
        {[{id:"active",label:t("tabActive181")},{id:"pendingpay",label:t("tabPending181")},{id:"completed",label:t("tabCompleted181")},{id:"revision",label:t("tabRevision181")},{id:"disputed",label:t("tabDispute181")},...(count("cancelled")?[{id:"cancelled",label:t("tabCancelled181")}]:[])].map(x=>(
          <button key={x.id} type="button" role="tab" id={`ord181-tab-${x.id}`} aria-controls="ord181-panel" aria-selected={tab===x.id} onClick={()=>openTab181(x.id)} style={{flex:"1 1 0",minWidth:0,height:32,minHeight:32,border:0,borderRadius:8,background:tab===x.id?"#6d28d9":"transparent",color:tab===x.id?"#fff":"#475569",fontSize:11,fontWeight:700,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",padding:"0 2px",cursor:"pointer"}}>{x.label} ({count(x.id)})</button>))}
      </nav>
      {lang === "en" && <p className="bn314" lang="bn">{t("bnHelper314")}</p>}
      <div id="ord181-panel" role="tabpanel" aria-labelledby={`ord181-tab-${tab}`} key={tab}>
      {live && real === null ? <Skeleton76 rows={3} />
      : shown.length ? <><div className="ord141-tablehead" aria-hidden="true"><span>Campaign</span><span>Due</span><span>Earned</span><span>Status</span></div><section className="apps85-list ord141-list">
        {shown.map((x) => {
          const canProof = x.canon === "inProgress" || x.canon === "revision";
          const stageIdx = x.canon === "revision" || x.canon === "disputed" ? 1 : steps.indexOf(x.canon);
          return (
          <article className="app76-row apps85-row ord87-row" key={x.id}>
            <span className="app76-tile"><LineIcon name="bag" size={26} /></span>
            <span className="apps85-main">
              <Link className="apps85-title" href={`/dashboard/orders/${encodeURIComponent(x.id)}`}>{x.title}</Link>
              <small className="apps85-meta">{x.id}{x.demo ? " (demo)" : ""} · {x.brand}{x.platform ? ` · ${x.platform}` : ""}</small>
              <span className="apps85-facts">
                <span className="app76-budget">{t("maxCap92")}: {money(x.cap)}</span>
                {x.rate !== null && <span>{t("rate85")}: ${x.rate} {t("perMillion")}</span>}
                {x.counted !== null && <span>{t("counted87")}: {x.counted.toLocaleString("en-US")}</span>}
                {x.accrued !== null && <span>{t("accrued87")}: <b>{money(x.accrued)}</b></span>}
                {x.deadline && <span>{t("deadline85")}: {deadlineLabel95(x.deadline)}{x.days !== null && x.canon !== "paid" && x.canon !== "cancelled"
                  ? ` (${x.days >= 0 ? `${x.days} ${t("daysLeft87")}` : t("overdue87")})` : ""}</span>}
              </span>
              <small className="apps85-next">{t("nextStep85")}: {t(`next87_${x.canon}`)}</small>
              {receipt314[x.id] && <small className="ord87-wait" role="status">✓ {t("proofReceipt314")} · {receipt314[x.id]} (Asia/Dhaka) <button type="button" className="share314" onClick={async () => { const url314 = window.location.origin + (x.campaignId ? `/campaigns/${encodeURIComponent(x.campaignId)}` : "/campaigns"); const text314 = t("shareText314").replace("{title}", x.title); try { if (navigator.share) await navigator.share({ title: "Iftopia", text: text314, url: url314 }); else { await navigator.clipboard.writeText(text314 + " " + url314); toast(t("shareReceipt314")); } } catch {} }}>{t("shareReceipt314")} ↗</button> · {t("receiptPrivate314")}</small>}
              {x.canon === "proofSubmitted" && <small className="ord87-wait"><LineIcon name="clock" size={15} />{t("proofWaiting87")}
                {/^https:\/\//.test(x.proof) && <> · <a href={x.proof} target="_blank" rel="noreferrer">{t("viewProof87")} ↗</a></>}</small>}
              {x.canon === "revision" && <small className="ord87-rev">{t("revision87")}</small>}
              {canProof && (<>
                <small className="proof95-hint">{t("proofStep1_95")} · {t("proofStep2_95")} · {t("proofStep3_95")}</small>
                <span className="pre314" role="group" aria-label={t("preCheck314")}><b>{t("preCheck314")}</b>
                  {["pre1_314","pre2_314","pre3_314","pre4_314","pre5_314"].map((k314, i314) => { const on314 = !!(checks314[x.id] || [])[i314]; return (
                    <button key={k314} type="button" aria-pressed={on314} className={on314 ? "on" : ""} onClick={() => { const next314 = [...(checks314[x.id] || [false,false,false,false,false])]; next314[i314] = !next314[i314]; setChecks314({ ...checks314, [x.id]: next314 }); }}>{on314 ? "✓ " : "○ "}{t(k314)}</button>); })}
                  <small>{/facebook/i.test(x.platform || "") ? t("safeFb314") : /tiktok/i.test(x.platform || "") ? t("safeTt314") : /youtube/i.test(x.platform || "") ? t("safeYt314") : t("safeZone314")}</small>
                  {(() => { const p314 = parseProofLink314(links[x.id] || ""); return p314 ? <small role="status">✓ {t("linkOk314").replace("{p}", p314.platform)}</small> : null; })()}
                  <small>{/youtube/i.test(x.platform || "") ? t("tierAuto314") : t("tierManual314")}</small>
                  <small>{t("aiLabel314")} {t("aiDecl314")}</small>
                  <small>{t("brandDo314")}</small>
                  <small>{t("rights314")}</small>
                  <small>{t("draft314")} {t("queued314")}</small>
                  <small>{t("safety314")}</small>
                  <small>{t("rev314")}</small>
                </span>
                <span className="filter74 ord87-proof">
                  <span className="search74"><LineIcon name="send" size={17} />
                    <input type="url" inputMode="url" autoComplete="off" enterKeyHint="send" value={links[x.id] || ""} disabled={!!sending98} /* i106 one proof send at a time, state never overwritten */ onChange={(e) => { const next314 = { ...links, [x.id]: e.target.value }; setLinks(next314); try { localStorage.setItem("bhuiyan-proof-draft314", JSON.stringify(next314)); } catch {} }}
                      placeholder={t("proofLink74")} aria-label={t("proofLink74")} /></span>
                  <button type="button" className="btn btn-ghost btn74" onClick={async () => { try { const txt314 = await navigator.clipboard.readText(); if (txt314) { const next314 = { ...links, [x.id]: txt314.trim() }; setLinks(next314); try { localStorage.setItem("bhuiyan-proof-draft314", JSON.stringify(next314)); } catch {} } } catch { toast(t("proofLink74"), "error"); } }}>{t("paste314")}</button>
                  <button type="button" className="btn btn-purple btn74" disabled={!!sending98} onClick={async () => {
                    if (sending98) return; // i106 concurrent proof sends never clobber Sending state // i98 idempotent: one send per click burst
                    if (!((checks314[x.id] || []).filter(Boolean).length === 5)) { toast(t("preBlock314"), "error"); return; } // i314 pass3 all 5 checks before proof submit
                    const parsed314 = parseProofLink314(links[x.id] || ""); // i314 pass4: clipboard-noise + share/vm/shorts shapes
                    const link = parsed314 ? parsed314.canonical : (links[x.id] || "").trim();
                    if (!/^https:\/\/\S+\.\S+/.test(link)) { toast(t("httpsOnly100"), "error"); return; } // i100: http proof was accepted but never viewable
                    const plat314 = ["Facebook", "TikTok", "YouTube"].find((pn) => (x.platform || "").includes(pn)); // i314 submit-time platform check
                    if (plat314 && (!parsed314 || parsed314.platform !== plat314)) { toast(t("proofWrongPlat314").replaceAll("{p}", plat314), "error"); return; }
                    if (parsed314 && shown.some((o) => o.id !== x.id && parseProofLink314(o.proof || "")?.id === parsed314.id && parseProofLink314(o.proof || "")?.platform === parsed314.platform)) { toast(t("dupProof314"), "error"); return; } // i314 pass4 one post counts once
                    setSending98(x.id);
                    if (live) {
                      try { await updateOrder(x.id, { proofLink: link, status: "proof_submitted" }); }
                      catch { setSending98(""); toast(t("loadErr83")); return; }
                      setReal((rows) => (rows ?? []).map((o) => o.id === x.id ? { ...o, proofLink: link, status: "proof_submitted" } : o));
                    } else {
                      const next = { ...sent, [x.id]: link }; setSent(next);
                      try { localStorage.setItem("bhuiyan-proof87", JSON.stringify(next)); } catch {}
                    }
                    setSending98(""); setReceipt314({ ...receipt314, [x.id]: new Date().toLocaleString("en-GB", { timeZone: "Asia/Dhaka" }) }); // i314 receipt timestamp, BD time
                    try { const d314 = { ...links }; delete d314[x.id]; localStorage.setItem("bhuiyan-proof-draft314", JSON.stringify(d314)); } catch {}
                    toast(t("proofSent74"));
                  }}><LineIcon name="upload" size={17} />{sending98 === x.id ? t("sending98") : x.canon === "revision" ? t("resubmit87") : t("submitProof74")}</button>
                </span></>)}
              {open === x.id && <span className="apps85-detail">
                <small><b>{t("timeline87")}</b></small>
                {steps.map((s, i) => <small key={s} className={stageIdx >= i ? "ord87-done" : ""}>
                  {stageIdx >= i ? "✓" : "○"} {t(`st87_${s}`)}</small>)}
                {x.canon === "disputed" && <small className="ord87-rev">⚠ {t("st87_disputed")}</small>}
                <small>{t("evidence314")} {t("evidencePack314")}</small>
                <small>
                  <Link href={`/dashboard/orders/${encodeURIComponent(x.id)}`}>{t("openOrder87")} →</Link>{" · "}
                  <Link href={`/dashboard/orders/${encodeURIComponent(x.id)}/invoice`}>{t("invoice87")}</Link>{" · "}
                  <Link href={`/dashboard/orders/${encodeURIComponent(x.id)}#dispute`}>{t("dispute87")}</Link>{" · "}
                  <Link href={`/dashboard/support?cat=Orders&subject=${encodeURIComponent(x.title + " (" + x.id + ")")}`}>{t("helpOrder314")}</Link>{" · "}
                  <Link href={`/dashboard/support?cat=Orders&subject=${encodeURIComponent("Report misuse / fake Iftopia — " + x.title + " (" + x.id + ")")}`}>{t("reportMisuse314")}</Link>
                </small>
              </span>}
            </span>
            <span className="apps85-side">
              <span className={badgeCls(x.status)}>{t(`st87_${x.canon}`)}</span>
              <b className="ord87-amt">{money(x.amount)}</b>
              <button type="button" className="btn btn-ghost apps85-detailbtn" aria-expanded={open === x.id}
                onClick={() => setOpen(open === x.id ? "" : x.id)}>{t("details85")}</button>
              <Link className="btn btn-ghost apps85-detailbtn" href={`/dashboard/orders/${encodeURIComponent(x.id)}`}>{t("openOrder87")}</Link>
            </span>
          </article>); })}
      </section></>
      : work.length
        ? <><div className="ord87-empty"><Empty74 icon="search" title={q.trim() ? t("noRows74") : t(`noTab181_${tab}`)} sub={q.trim() ? t("noRowsSub84") : t(`noTabSub181_${tab}`)} /></div>{q.trim() && <p className="empty98-act"><button type="button" className="btn btn-purple btn74 clear106" onClick={clearFilters}>{t("clear106")}</button></p>}</>
        : <div className="ord87-empty"><Empty74 icon="bag" title={tab === "active" ? t("noOrders77") : t(`noTab181_${tab}`)} sub={tab === "active" ? t("noOrdersSub77") : t(`noTabSub181_${tab}`)} cta={t("browseCampaigns")} href="/dashboard/campaigns" /></div>}
      </div>
  </>);
  return embedded332 ? body332 : <DashShell title="" sub="">{body332}</DashShell>;
}
