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
import { SegTabs74, Empty74, Search74 } from "@/components/ajgubi74";
import { Drop76, Skeleton76 } from "@/components/inner76";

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

export default function P() {
  const { user } = useAuth(); const { t } = useLang();
  const [real, setReal] = useState<OrderDoc[] | null>(null);
  const [tab, setTab] = useState("active");
  const [q, setQ] = useState(""); const [sort, setSort] = useState("new");
  const [links, setLinks] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<Record<string, string>>({});
  const [open, setOpen] = useState(""); const [sending98, setSending98] = useState(""); const [loadErr98, setLoadErr98] = useState(false); const [reload98, setReload98] = useState(0);
  useEffect(() => { if (!user) return; let alive106 = true; fetchMyOrders98(user.uid).then((r) => { if (!alive106) return; setReal(r.items); setLoadErr98(!r.ok); }); return () => { alive106 = false; }; }, [user, reload98]); // i106 stale fetch never overwrites
  useEffect(() => { const q98 = new URLSearchParams(window.location.search).get("q"); if (q98) setQ(q98); }, []);
  useEffect(() => { try { const v = JSON.parse(localStorage.getItem("bhuiyan-proof87") || "{}"); setSent(v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).filter(([, x]) => typeof x === "string")) as Record<string, string> : {}); } catch {} }, []); // i100 storage guard
  const live = !!user;
  const campOf = (id?: string, brand?: string) => campaigns.find((c) => c.id === id) ?? campaigns.find((c) => c.brand === brand);
  const work = (live
    ? (real ?? []).map((o) => {
        const c = campOf(o.campaignId, o.withName);
        const dl = o.deliveryDate ? new Date(o.deliveryDate) : null;
        // i103 non-string doc fields never crash
        return { id: o.id, title: typeof o.title === "string" ? o.title : "Bhuiyan", brand: c?.brand ?? "Bhuiyan", platform: c?.platform ?? "",
          status: typeof o.status === "string" ? o.status : "", amount: Math.max(0, Math.min(Number.isFinite(o.amount) ? o.amount : 0, c ? campaignMaxCap(c) : (Number.isFinite(o.amount) ? o.amount : 0))), cap: Math.max(0, c ? campaignMaxCap(c) : (Number.isFinite(o.amount) ? o.amount : 0)), campaignId: o.campaignId || "", rate: Number.isFinite(o.ratePerMillion) ? Math.max(0, o.ratePerMillion as number) : (c ? campaignRate(c) : null), // i101: negative money/views never render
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
  const sum = (b: string) => work.filter((x) => bucket(x.canon) === b).reduce((n, x) => n + x.amount, 0);
  const clearFilters = () => { setQ(""); setSort("new"); };
  const steps: Canon[] = ["inProgress", "proofSubmitted", "pendingPay", "paid"];
  return (
    <DashShell title="" sub="">
      <div className="ord87-head">
        <span className="ord87-tile"><LineIcon name="bag" size={30} /></span>
        <span className="ord87-headtxt"><h1>{t("myOrders")}</h1><p>{t("ordersSub77")}</p></span>
      </div>
      <div className="ord87-sums" aria-label={t("myOrders")}>
        <span>{t("sumActive87")}: <b>{live && real === null ? "…" : money(sum("active") + sum("revision") + sum("disputed"))}</b></span>
        <span>{t("sumPending87")}: <b>{live && real === null ? "…" : money(sum("pendingpay"))}</b></span>
        <span>{t("sumPaid87")}: <b>{live && real === null ? "…" : money(sum("completed"))}</b></span>
        <Link href="/dashboard/earnings">{t("earnings77")} →</Link>
      </div>
      {((count("revision") > 0 && tab !== "revision") || (count("disputed") > 0 && tab !== "disputed")) && <p className="need99" role="status">{t("needAction99").replace("{n}", String(count("revision") + count("disputed")))} <button type="button" onClick={() => { setQ(""); setTab(count("revision") ? "revision" : "disputed"); }}>{t("view99")} →</button></p>}
      {loadErr98 && <p className="load98-err" role="alert">{t("loadErr98")} <button type="button" onClick={() => setReload98(reload98 + 1)}>{t("retry97")}</button></p>}
      <section className="card74 browse84-filter apps85-filter">
        <div className="filter74">
          <Search74 value={q} onChange={setQ} placeholder={t("searchOrders87")} label={t("searchOrders87")} />
          <Drop76 label={t("sort84")} value={sort} onChange={setSort}
            options={[{ value: "new", label: t("sortNew84") }, { value: "deadline", label: t("sortDeadline84") },
              { value: "amount", label: t("sortAmount87") }, { value: "accrued", label: t("sortAccrued87") },
              { value: "rate", label: t("sortRate84") }]} />
        </div>
      </section>
      <div className="tabs74 ord87-tabs"><SegTabs74 label={t("myOrders")} value={tab} onChange={setTab} tabs={[
        { id: "active", label: t("active74"), icon: "bag", count: count("active") },
        { id: "pendingpay", label: t("pendingPayment77"), icon: "clock", count: count("pendingpay") },
        { id: "completed", label: t("completed74"), icon: "check", count: count("completed") },
        { id: "revision", label: t("st87_revision"), icon: "send", count: count("revision") },
        { id: "disputed", label: t("st87_disputed"), icon: "shield", count: count("disputed") },
        { id: "cancelled", label: t("cancelled77"), icon: "x", count: count("cancelled") },
      ]} /></div>
      <p className="browse84-count" aria-live="polite">{shown.length} {t("results")}{(q.trim() || sort !== "new") && <> · <button type="button" onClick={clearFilters}>{t("clear84")}</button></>}</p>
      {live && real === null ? <Skeleton76 rows={3} />
      : shown.length ? <section className="apps85-list">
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
              {x.canon === "proofSubmitted" && <small className="ord87-wait"><LineIcon name="clock" size={15} />{t("proofWaiting87")}
                {/^https:\/\//.test(x.proof) && <> · <a href={x.proof} target="_blank" rel="noreferrer">{t("viewProof87")} ↗</a></>}</small>}
              {x.canon === "revision" && <small className="ord87-rev">{t("revision87")}</small>}
              {canProof && (<>
                <small className="proof95-hint">{t("proofStep1_95")} · {t("proofStep2_95")} · {t("proofStep3_95")}</small>
                <span className="filter74 ord87-proof">
                  <span className="search74"><LineIcon name="send" size={17} />
                    <input value={links[x.id] || ""} disabled={!!sending98} /* i106 one proof send at a time, state never overwritten */ onChange={(e) => setLinks({ ...links, [x.id]: e.target.value })}
                      placeholder={t("proofLink74")} aria-label={t("proofLink74")} /></span>
                  <button type="button" className="btn btn-purple btn74" disabled={!!sending98} onClick={async () => {
                    if (sending98) return; // i106 concurrent proof sends never clobber Sending state // i98 idempotent: one send per click burst
                    const link = (links[x.id] || "").trim();
                    if (!/^https:\/\/\S+\.\S+/.test(link)) { toast(t("httpsOnly100"), "error"); return; } // i100: http proof was accepted but never viewable
                    setSending98(x.id);
                    if (live) {
                      try { await updateOrder(x.id, { proofLink: link, status: "proof_submitted" }); }
                      catch { setSending98(""); toast(t("loadErr83")); return; }
                      setReal((rows) => (rows ?? []).map((o) => o.id === x.id ? { ...o, proofLink: link, status: "proof_submitted" } : o));
                    } else {
                      const next = { ...sent, [x.id]: link }; setSent(next);
                      try { localStorage.setItem("bhuiyan-proof87", JSON.stringify(next)); } catch {}
                    }
                    setSending98(""); toast(t("proofSent74"));
                  }}><LineIcon name="upload" size={17} />{sending98 === x.id ? t("sending98") : x.canon === "revision" ? t("resubmit87") : t("submitProof74")}</button>
                </span></>)}
              {open === x.id && <span className="apps85-detail">
                <small><b>{t("timeline87")}</b></small>
                {steps.map((s, i) => <small key={s} className={stageIdx >= i ? "ord87-done" : ""}>
                  {stageIdx >= i ? "✓" : "○"} {t(`st87_${s}`)}</small>)}
                {x.canon === "disputed" && <small className="ord87-rev">⚠ {t("st87_disputed")}</small>}
                <small>
                  <Link href={`/dashboard/orders/${encodeURIComponent(x.id)}`}>{t("openOrder87")} →</Link>{" · "}
                  <Link href={`/dashboard/orders/${encodeURIComponent(x.id)}/invoice`}>{t("invoice87")}</Link>{" · "}
                  <Link href={`/dashboard/orders/${encodeURIComponent(x.id)}#dispute`}>{t("dispute87")}</Link>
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
      </section>
      : work.length
        ? <><div className="ord87-empty"><Empty74 icon="search" title={q.trim() ? t("noRows74") : t("noTab98")} sub={q.trim() ? t("noRowsSub84") : undefined} /></div>{q.trim() && <p className="empty98-act"><button type="button" className="btn btn-purple btn74 clear106" onClick={clearFilters}>{t("clear106")}</button></p>}</>
        : <div className="ord87-empty"><Empty74 icon="bag" title={t("noOrders77")} sub={t("noOrdersSub77")} cta={t("browseCampaigns")} href="/dashboard/campaigns" /></div>}
    </DashShell>
  );
}
