"use client";
// i102 $NaN never renders; negative/NaN views never shown
// Iteration 85 My Work PX + functional (Ajgubi measured):
// stats 3col 478x118 pad24, tabs 640x52 pad6 tab152x40, empty 380 pad48,
// row150 pad32 tile56. One money truth: total = active+pending+paid
// (demo $113), pending = active+pending held (demo $88), paid row $25 —
// same numbers as Overview/Earnings/Orders. Canonical status
// Applied→Under Review→Shortlisted→Selected→Completed→Paid
// (+Rejected/Withdrawn/Expired/Cancelled), withdraw only while open
// (applied/under review/shortlisted), row link + detail, brand/$-per-1M/
// deadline/next step, search/platform filter/sort. Promoter-only, $ only.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { DashShell, badgeCls, statusIcon401 } from "@/components/dash";
import { campaigns, demoApplications, demoOrders, campaignMaxCap, campaignRate, campaignDeadlineLabel, campaignDeadlineDays } from "@/lib/data";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { fetchMyApplications98, fetchCampaigns, fetchMyOrders98, updateApplicationStatus, normStatus98, type AppDoc } from "@/lib/store";
import type { Campaign } from "@/lib/data";
import { WithdrawButton } from "@/components/control";
import { LineIcon } from "@/components/line-icon";
import { SegTabs74, Empty74, Stat74 } from "@/components/ajgubi74";
import { Skeleton76 } from "@/components/inner76";

type Canon = "applied" | "underReview" | "shortlisted" | "selected" | "proofSubmitted" | "revision" | "pendingPay" | "completed" | "paid" | "rejected" | "withdrawn" | "expired" | "cancelled";
// Iteration 98 strict enum: "not selected" ≠ selected, "unpaid" ≠ paid.
const canon = (s: string): Canon => {
  const v = normStatus98(s);
  if (["not selected", "rejected", "declined", "reject"].includes(v)) return "rejected";
  if (["withdrawn", "withdraw"].includes(v)) return "withdrawn";
  if (["expired", "expire"].includes(v)) return "expired";
  if (["cancelled", "canceled", "cancel"].includes(v)) return "cancelled";
  if (["paid", "payment sent", "payout sent"].includes(v)) return "paid";
  if (["completed", "complete", "proof approved"].includes(v)) return "completed";
  if (["pending payment", "payment pending"].includes(v)) return "pendingPay";
  if (["revision", "revision requested"].includes(v)) return "revision";
  if (["proof submitted", "proof received"].includes(v)) return "proofSubmitted";
  if (["selected", "approved", "accepted", "accept", "in progress"].includes(v)) return "selected";
  if (["shortlisted", "shortlist"].includes(v)) return "shortlisted";
  if (["under review", "in review", "reviewing"].includes(v)) return "underReview";
  return "applied";
};
// Iteration 97 BUG FIX: withdrawn/expired/cancelled used to fall into
// the Rejected bucket — each now has its own tab (cancelled with expired).
// i128 Ajgubi 4 tabs All/Pending/Approved/Rejected
const bucket = (c: Canon) =>
  ["paid","completed","shortlisted","selected","proofSubmitted","revision","pendingPay"].includes(c) ? "active"
  : c === "applied" || c === "underReview" ? "pending" : "rejected";
const money = (n: number) => "$" + (Number.isFinite(n) ? Math.max(0, n) : 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function ApplicationsView332({ embedded332 = false }: { embedded332?: boolean } = {}) {
  const { user } = useAuth(); const { t, lang } = useLang();
  const L315 = { en: { selectedNote: "Selected — withdrawal is closed. Use your order room or support if you cannot continue.", withdrawFail: "Withdrawal did not go through — the application status may have changed. Refresh and check." },
    bn: { selectedNote: "Selected — withdraw বন্ধ। Continue করতে না পারলে order room বা support ব্যবহার করুন।", withdrawFail: "Withdraw হয়নি — application status বদলে গিয়ে থাকতে পারে। Refresh করে দেখুন।" },
    hi: { selectedNote: "Selected — withdraw बंद है। Continue न कर सकें तो order room या support इस्तेमाल करें।", withdrawFail: "Withdraw नहीं हुआ — application status बदल गया होगा। Refresh करके देखें।" },
    ne: { selectedNote: "Selected — withdraw बन्द छ। Continue गर्न नसके order room वा support प्रयोग गर्नुहोस्।", withdrawFail: "Withdraw भएन — application status बदलिएको हुन सक्छ। Refresh गरेर हेर्नुहोस्।" } }[lang]; // i315
  const [withdrawErr315, setWithdrawErr315] = useState("");
  const [real, setReal] = useState<AppDoc[] | null>(null);
  const [tab, setTab] = useState("all"); const [off, setOff] = useState<string[]>([]); const [open, setOpen] = useState<string>(""); const [loadErr98, setLoadErr98] = useState(false); const [reload98, setReload98] = useState(0); const [truncated247, setTruncated247] = useState(false); const [orderKeys332, setOrderKeys332] = useState<string[]>([]);
  const uid402 = user?.uid ?? null; const uidRef402 = useRef(uid402); uidRef402.current = uid402; const [seenUid402, setSeenUid402] = useState(uid402);
  if (seenUid402 !== uid402) { setSeenUid402(uid402); setReal(null); setOff([]); setOpen(""); setLoadErr98(false); setTruncated247(false); setOrderKeys332([]); setWithdrawErr315(""); } // overnight-local account switch: previous account applications never linger into next account (render-time clear, no frame leak)
  // i200  All/Pending/Approved/Rejected each opens its OWN tab (view + ?tab= URL, deep-link/back-forward), like My Work i181.
  const TABS200 = ["all","pending","active"]; // i338 owner: All/Pending/Approved only, rejected records stay in All
  const openTab200 = (id: string) => { if (!TABS200.includes(id)) return; setOpen(""); setTab(id);
    try { const u = new URL(window.location.href); u.searchParams.set(embedded332 ? "atab" : "tab", id); window.history.pushState(null, "", u); } catch {} };
  useEffect(() => { const read200 = () => { const sp200 = new URLSearchParams(window.location.search); const tb = sp200.get(embedded332 ? "atab" : "tab") || (embedded332 ? sp200.get("tab") : null); if (tb === "rejected") setTab("all"); else if (tb && TABS200.includes(tb)) setTab(tb); };
    read200(); window.addEventListener("popstate", read200); return () => window.removeEventListener("popstate", read200); }, []); // eslint-disable-line react-hooks/exhaustive-deps const [loadErr98, setLoadErr98] = useState(false); const [reload98, setReload98] = useState(0);
  const [liveCamps311, setLiveCamps311] = useState<Campaign[]>([]);
  useEffect(() => { if (!embedded332) return; if (!user) { setOrderKeys332(demoOrders.map((o) => o.campaignId)); return; } let alive332 = true; fetchMyOrders98(user.uid).then((r) => { if (alive332 && r.ok) setOrderKeys332(r.items.flatMap((o) => [o.id, o.campaignId || ""])); }); return () => { alive332 = false; }; }, [user, embedded332]); // i332 dedupe
  useEffect(() => { if (!user) return; let alive106 = true; fetchMyApplications98(user.uid).then((r) => { if (!alive106) return; setReal(r.items); setLoadErr98(!r.ok); setTruncated247(!!r.truncated); }); /* i247 truncation shown */
    fetchCampaigns().then((r) => { if (alive106 && r.live) setLiveCamps311(r.items); }).catch(() => {}); // i311 real campaign snapshots, not demo lookup
    return () => { alive106 = false; }; }, [user, reload98]); // i106 stale fetch never overwrites
  // Iteration 98: demo withdraw survives reload.
  useEffect(() => { try { const v = JSON.parse(localStorage.getItem("bhuiyan-withdrawn98") || "[]"); setOff(Array.isArray(v) ? v.filter((x) => typeof x === "string") : []); } catch {} }, []); // i100 storage guard
  const live = !!user; // real account: empty stays empty, demo rows only in demo preview
  const campOf = (id?: string, title?: string) => campaigns.find((c) => c.id === id) ?? campaigns.find((c) => c.title === title); // demo rows only
  const liveCampOf311 = (id?: string) => liveCamps311.find((c) => c.id === id);
  const apps = (live
    ? (real ?? []).map((a) => {
        const c = liveCampOf311(a.campaignId); // i311 live snapshot, never demo $0 cap; non-string doc fields never crash search/render
        return { id: a.id, campaignId: typeof a.campaignId === "string" ? a.campaignId : "", title: typeof a.campaignTitle === "string" ? a.campaignTitle : "Iftopia",
          status: a.shortlisted308 && a.status === "applied" ? "shortlisted" : typeof a.status === "string" ? a.status : "", // i311 shortlisted surfaced
          budget: c ? campaignMaxCap(c) : null,
          brand: c?.brand ?? "Iftopia", rate: c ? campaignRate(c) : null, deadline: c ? campaignDeadlineLabel(c) : "", deadlineDays: c ? campaignDeadlineDays(c) : 999, platform: c?.platform ?? "",
          pitch: (typeof a.pitch === "string" && a.pitch) || (/^\d+$/.test(String(a.expectedViews ?? "").trim()) && Number(a.expectedViews) > 0 ? `${t("expectedViews85")}: ${Math.min(1e12, Number(a.expectedViews)).toLocaleString("en-US")}` /* i106 huge views never render Infinity */ : ""), when: "", reason: typeof a.reason === "string" ? a.reason : "", orderId: typeof a.orderId === "string" ? a.orderId : "" };
      })
    : demoApplications.map((a) => {
        const c = campOf(a.campaignId, a.campaign);
        return { id: a.id, campaignId: a.campaignId, title: a.campaign, status: off.includes(a.id) ? "withdrawn" : a.status, budget: c ? campaignMaxCap(c) : a.price,
          brand: c?.brand ?? "Iftopia", rate: c ? campaignRate(c) : null, deadline: c ? campaignDeadlineLabel(c) : "", deadlineDays: c ? campaignDeadlineDays(c) : 999, platform: c?.platform ?? "",
          pitch: a.pitch, when: a.when, reason: "", orderId: "" };
      })).filter((a, i, arr) => arr.findIndex((x) => x.id === a.id) === i).map((a) => ({ ...a, canon: canon(a.status) }))
    .filter((a) => !(embedded332 && ["selected","proofSubmitted","revision","pendingPay","completed","paid"].includes(a.canon) && a.orderId && orderKeys332.includes(a.orderId))); // i348 dedupe only true linked order
  const shown = apps.filter((a) => tab === "all" || bucket(a.canon) === tab); // i119 tab-only, search/platform/sort clutter removed
  // One truth with Overview/Earnings/Orders: pending = held (active+pending),
  // total = pending + paid. Demo: $88 + $25 = $113.
  // Iteration 94 ONE Active definition: shortlisted/selected applications.
  // Stat and Active tab read this same count — they can never disagree.
  const activeCount = apps.filter((a) => bucket(a.canon) === "active").length;
  // i99 BUG: merely-applied (pending) caps counted as held money before selection.
  // i119 summary counts only, no earnings figures
  const clearFilters = () => { openTab200("all"); }; // i119 clutter removed
  const body332 = (<>
      {!embedded332 && <div className="apps117-head apps118-head apps119-head">
        <Link className="apps117-back" href="/dashboard/campaigns" aria-label={t("browseCampaigns")}>&larr;</Link>
        <span className="apps117-spacer" aria-hidden="true" />
      </div>}
      <div className="stats74 apps348-stats apps200-compact apps128-stats apps85-stats apps117-stats apps118-stats apps119-stats apps121-stats apps122-stats apps123-stats apps124-stats apps125-stats apps126-stats">
        <Stat74 i={2} icon="briefcase" value={live && real === null ? "…" : String(apps.length)} label={t("totalApps119")} />
        <span className="stat76-amber"><Stat74 i={1} icon="clock" value={live && real === null ? "…" : String(apps.filter((a) => bucket(a.canon) === "pending").length)} label={t("pending74")} /></span>
        <span className="stat76-green"><Stat74 i={0} icon="check" value={live && real === null ? "…" : String(apps.filter((a) => ["active","paid"].includes(bucket(a.canon))).length)} label={t("approved119")} /></span>
      </div>
      {loadErr98 && <p className="load98-err" role="alert">{t("loadErr98")} <button type="button" onClick={() => setReload98(reload98 + 1)}>{t("retry97")}</button></p>}
      {withdrawErr315 && <p className="load98-err" role="alert">{withdrawErr315}</p>}
      {truncated247 && <p className="load98-err" role="status">{t("truncated247")}</p>}
      {/* i119 search/platform/sort clutter removed, Ajgubi simple */}
      <div className="tabs74 apps128-tabs apps85-tabs apps117-tabs apps118-tabs apps119-tabs apps120-tabs apps121-tabs"><SegTabs74 label={t("myApplications")} value={tab} onChange={openTab200} tabs={[
        { id: "all", label: t("all74"), icon: "upload", count: live && real === null ? undefined : apps.length },
        { id: "pending", label: t("pending74"), icon: "clock", count: live && real === null ? undefined : apps.filter((a) => bucket(a.canon) === "pending").length },
        { id: "active", label: t("approved119"), icon: "upload", count: live && real === null ? undefined : activeCount },
      ]} /></div>
      {live && real === null ? <Skeleton76 rows={3} />
      : shown.length ? <section className="apps85-list">
        {shown.map((a) => (
          <article className="app76-row apps85-row" key={a.id}>
            <span className="app76-tile"><LineIcon name="briefcase" size={26} /></span>
            <span className="apps85-main">
              {a.campaignId
                ? <Link className="apps85-title" href={`/campaigns/${encodeURIComponent(a.campaignId)}`}>{a.title}{/* i117 visible // comment text removed; i104 encoded id */}</Link>
                : <b className="apps85-title">{a.title}</b>}
              <small className="apps85-meta">{a.brand}{a.platform ? ` · ${a.platform}` : ""}{a.when ? ` · ${a.when}` : ""}</small>
              <span className="apps85-facts">
                <span className="app76-budget">{t("maxCap92")}: {a.budget === null ? "—" : money(a.budget)}</span>
                {a.rate !== null && <span>{t("rate85")}: ${a.rate} {t("perMillion")}</span>}
                {a.deadline && <span>{t("ends94")} {a.deadline}{!["paid","completed","pendingPay","rejected","withdrawn","expired","cancelled"].includes(a.canon) ? ` (${a.deadlineDays >= 0 && a.deadlineDays < 999 ? `${a.deadlineDays} ${t("daysLeft94")}` : a.deadlineDays < 0 ? t("overdue87") : "" /* i118 999 sentinel never shows days left */})` : ""}</span>}
              </span>
              <small className="fit144"><b>{t("home144")}:</b> {a.platform?"✓ "+a.platform:"○ Platform"} · {a.rate!==null?"✓ $"+a.rate+" "+t("perMillion"):"○ Rate"} · {a.pitch?"✓ Pitch / sample":"○ Pitch / sample"}</small>
              {open === a.id && <span className="apps85-detail">
                {a.pitch && <small>{t("pitch85")}: {a.pitch}</small>}
                <small className="fit142"><b>{t("home142")}:</b> {a.platform ? "✓ " + a.platform : "○ Platform"} · {a.rate !== null ? "✓ $" + a.rate + " " + t("perMillion") : "○ Rate"} · {a.deadlineDays >= 0 && a.deadlineDays < 999 ? "✓ " + t("ends94") + " " + a.deadline : "○ Deadline"} · {a.pitch ? "✓ Pitch / sample" : "○ Pitch / sample"}</small>
                <small className="screen142">{t("extra142")}</small>
                <small>{t("status85")}: {t(`st85_${a.canon}`)} · {t("maxCap92")}: {a.budget === null ? "—" : money(a.budget)}{a.rate !== null ? ` · $${a.rate} ${t("perMillion")}` : ""}</small>
                <small><b>{t("termsSnap97")}:</b> {t("maxCap92")} {a.budget === null ? "—" : money(a.budget)}{a.rate !== null ? ` · $${a.rate} ${t("perMillion")}` : ""}{a.platform ? ` · ${a.platform}` : ""}{a.deadline ? ` · ${t("ends94")} ${a.deadline}` : ""}</small>
                {a.canon === "rejected" && <small>{a.reason ? `${t("reason97")}: ${a.reason}` : t("notSelected97")}</small>}
                {!["rejected", "withdrawn", "expired", "cancelled"].includes(a.canon) && <small className="apps98-steps"><b>{t("progress98")}:</b>{" "}
                  {(["applied", "underReview", "shortlisted", "selected", "completed", "paid"] as Canon[]).map((st, i, arr) => {
                    const cur = arr.indexOf(a.canon === "proofSubmitted" || a.canon === "revision" ? "selected" : a.canon === "pendingPay" ? "completed" : a.canon);
                    return <span key={st} className={i <= cur ? "apps98-done" : ""}>{i <= cur ? "✓" : "○"} {t(`st85_${st}`)}{i < arr.length - 1 ? " → " : ""}</span>;
                  })}</small>}
                <small>{a.campaignId && <Link href={`/campaigns/${encodeURIComponent(a.campaignId)}`}>{t("viewCampaign85")} →</Link>}
                {["selected","proofSubmitted","revision","pendingPay","completed","paid"].includes(a.canon) && <>{" · "}<Link href={a.orderId ? `/dashboard/orders/${encodeURIComponent(a.orderId)}` : `/dashboard/my-work?view=orders&q=${encodeURIComponent(a.campaignId || a.title)}`}>{t("viewOrder97")} →</Link></>}</small>
              </span>}
            </span>
            <span className="apps85-side">
              <span className={badgeCls(a.status)}>{statusIcon401(a.status)}{t(`st85_${a.canon}`)}</span>
              {(a.canon === "applied" || a.canon === "underReview") && <small className="apps85-actor">{{ en: "Waiting: Iftopia review", bn: "অপেক্ষা: Iftopia review", hi: "प्रतीक्षा: Iftopia review", ne: "प्रतीक्षा: Iftopia review" }[lang]}</small>}
              {a.canon === "revision" && <small className="apps85-actor">{{ en: "Your move: update proof", bn: "আপনার কাজ: proof update করুন", hi: "आपका काम: proof update करें", ne: "तपाईंको काम: proof update गर्नुहोस्" }[lang]}</small>}
              <button type="button" className="btn btn-ghost apps85-detailbtn" aria-expanded={open === a.id}
                onClick={() => setOpen(open === a.id ? "" : a.id)}>{t("details85")}</button>
              <WithdrawButton status={a.status} onWithdraw={async () => {
                // i230 withdrawn list stores BOTH application id and campaignId:
                // Browse/detail filter bhuiyan-applied (campaign ids) by it —
                // app-id-only never matched, so Applied stuck after withdraw.
                const markWithdrawn230 = () => { try { const cur = JSON.parse(localStorage.getItem("bhuiyan-withdrawn98") || "[]") as string[];
                  localStorage.setItem("bhuiyan-withdrawn98", JSON.stringify([...new Set([...cur, a.id, a.campaignId].filter(Boolean))])); } catch {} };
                if (live) { const forUid402 = uid402; try { await updateApplicationStatus(a.id, "withdrawn"); } catch (e) { if (uidRef402.current !== forUid402) return; setWithdrawErr315(L315.withdrawFail); throw e; } if (uidRef402.current !== forUid402) return; setWithdrawErr315(""); markWithdrawn230(); setReal((rows106) => (rows106 ?? []).map((x) => x.id === a.id ? { ...x, status: "withdrawn" } : x)); } // overnight-local withdraw result/error/marker never land in next account (server withdraw for A stands) // i106 withdraw uses latest rows, not stale closure; i99 failed withdraw never shown withdrawn; i314 failed withdraw never toasts success; i315 specific failure note, not a load error
                else { const next98 = [...off, a.id]; setOff(next98); markWithdrawn230(); }
              }} />
              {a.canon === "selected" && <small style={{ color: "var(--gray)", fontSize: 12.5, lineHeight: 1.5 }}>{L315.selectedNote}</small>}
            </span>
          </article>))}
        <p style={{ margin: "16px 0 0" }}><Link href="/dashboard/campaigns" style={{ color: "var(--purple)", fontWeight: 700 }}>{t("browseCampaigns")} →</Link></p>
      </section>
      : apps.length
        ? <><div className="apps85-empty apps200-empty"><Empty74 icon="search" title={t("noAppTab200_" + tab)} sub="" /></div><p className="empty98-act"><button type="button" className="btn btn-purple btn74" onClick={clearFilters}>{t("clear84")}</button></p></>
        : <div className="apps85-empty apps200-empty"><Empty74 icon="briefcase" title={t("noApps74")} sub="" cta={t("browseCampaigns")} href="/dashboard/campaigns" /></div>}
  </>);
  return embedded332 ? body332 : <DashShell title={t("myApplications")} sub="">{body332}</DashShell>;
}

