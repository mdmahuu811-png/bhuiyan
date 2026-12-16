"use client";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { campaignMaxCap, campaignRate, slotsRemaining, campaignDeadlineLabel, campaignDeadlineDays, type Campaign } from "@/lib/data";
import { fetchCampaign, submitApplicationDoc, fetchMyApplications } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { DemoBadge, EscrowPipeline, ShareButtons, toast } from "@/components/widgets";
import { RightsMatrix, ReportBlock } from "@/components/proof";
import { CampaignLifecycle } from "@/components/lifecycle";
import { CloneCampaignButton } from "@/components/account";
import { AssetPackView } from "@/components/control";
import { briefVersion, campaignStage, stageAcceptsApplications } from "@/lib/lifecycle";
import { MatchHonestyPanel } from "@/components/ops18";
import { useLang } from "@/lib/i18n";
import { LineIcon } from "@/components/line-icon";
import { Modal76, Skeleton76 } from "@/components/inner76";

export default function CampaignDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter(); const { user, demo } = useAuth(); const { t } = useLang();
  const [c, setC] = useState<Campaign | null>(null); const [live, setLive] = useState(false); const [loading, setLoading] = useState(true);
  const [f, setF] = useState({ pitch: "", price: "", platformLink: "", expectedViews: "", deliveryDate: "" });
  const [done, setDone] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false); const [applied, setApplied] = useState(false);
  const [eligOk, setEligOk] = useState(false);
  useEffect(() => { try { const wd230 = JSON.parse(localStorage.getItem("bhuiyan-withdrawn98") || "[]") as string[]; // i230 withdrawn campaign is applyable again
      if ((JSON.parse(localStorage.getItem("bhuiyan-applied") || "[]") as string[]).includes(id) && !wd230.includes(id)) setApplied(true); } catch {}
    if (user) fetchMyApplications(user.uid).then((mine) => { if (mine.some((a) => a.campaignId === id && !/withdraw|reject|declin/i.test(a.status))) setApplied(true); }).catch(() => {}); }, [id, user]);
  useEffect(() => { fetchCampaign(id).then(({ item, live }) => { setC(item); setLive(live); }).finally(() => setLoading(false)); }, [id]);
  if (loading) return <div className="wrap" style={{ padding: 60 }}><Skeleton76 rows={3} /></div>;
  if (!c) return <div className="wrap empty"><h1>Campaign not found</h1><Link className="btn btn-purple" href="/campaigns">All campaigns</Link></div>;
  const perCreator = campaignMaxCap(c);
  const stage = campaignStage(c); const expired = !stageAcceptsApplications(stage);
  const slotsLeft = slotsRemaining(c); const sample221 = id.startsWith("demo-"); // i221 sample detail never live/funded/max/slots
  const pct = Math.min(100, Math.round(((c.selected ?? 0) / Math.max(1, c.creatorsNeeded)) * 100));
  async function apply(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    if (id.startsWith("demo-")) { setErr("This is a sample campaign — applications open when a real campaign is posted."); return; } // i217 demo never accepts applications
    if (!eligOk) { setErr("Confirm the eligibility checklist first — it protects your application from instant rejection."); return; }
    try { const doneIds = JSON.parse(localStorage.getItem("bhuiyan-applied") || "[]") as string[];
      const wd230 = JSON.parse(localStorage.getItem("bhuiyan-withdrawn98") || "[]") as string[]; // i230 reapply after withdraw
      if (doneIds.includes(id) && !wd230.includes(id)) { setErr("You already applied to this campaign on this device — one application per creator per campaign."); return; } } catch {}
    if (!user && !demo) { router.push(`/signup?role=creator&next=${encodeURIComponent(`/campaigns/${id}`)}`); return; }
    setBusy(true);
    try {
      if (user) {
        const mine = await fetchMyApplications(user.uid);
        if (mine.some((a) => a.campaignId === id && !/withdraw|reject|declin/i.test(a.status))) {
          setErr("You already applied to this campaign — one application per promoter per campaign. Track it in My Applications.");
          setApplied(true); setConfirmOpen(false); return;
        }
        const appId = await submitApplicationDoc(user.uid, {
          campaignId: id, campaignTitle: c!.title, brandUid: c!.brandUid ?? "", pitch: f.pitch,
          price: +f.price, platformLink: f.platformLink, expectedViews: +f.expectedViews || 0, deliveryDate: f.deliveryDate, briefVersion: briefVersion(c!),
        });
        setDone(`Application submitted (ref ${appId.slice(0, 8)}). Track it in My Applications.`);
      } else setDone("Application saved in demo preview. Log in to submit for real.");
      try { const d = JSON.parse(localStorage.getItem("bhuiyan-applied") || "[]") as string[]; localStorage.setItem("bhuiyan-applied", JSON.stringify([...new Set([...d, id])]));
        const wd230 = JSON.parse(localStorage.getItem("bhuiyan-withdrawn98") || "[]") as string[]; localStorage.setItem("bhuiyan-withdrawn98", JSON.stringify(wd230.filter((x) => x !== id))); } catch {} // i230 fresh application clears withdrawn mark
      setApplied(true); setConfirmOpen(false); toast("Application submitted successfully!");
    } catch { setErr("Could not save to the server (Firestore permissions may block it). Your draft stays here — please retry after login."); }
    finally { setBusy(false); }
  }
  const brief: [string, string][] = [
    ["Logo file", "PNG with transparent background, supplied in the order room after selection"],
    ["Placement", "Bottom-right corner, inside safe area, never covering faces or subtitles"],
    ["Seconds on screen", "Minimum 8 seconds, or full video for premium packages"],
    ["Mention", "One natural verbal mention where the package includes it"],
    ["Do", "Place inside regular content · keep your own style · submit live link same day"],
    ["Don't", "No forced ad break · no competitor logos in same video · no bought views"],
    ["Verification method", "Views checked from the live post link + screenshot of logo in frame"],
  ];
  return (
    <div className="wrap profile-grid">
      <div>
        <Link href="/campaigns" className="camp76-back"><LineIcon name="back" size={17} />{t("backCampaigns76")}</Link>
        <div className="camp76-card">
        <span className={sample221 ? "badge gray camp221-sample" : "badge green"}>{sample221 ? t("sample63") : t("active74")}</span>{" "}
        <span className="chip">{c.category}</span>{" "}
        {sample221 ? <span className="badge gray">{t("sample63")}</span> : c.funded ? <span className="badge green">{t("advanceHeld")}</span> : <span className="badge amber">{t("fundingProgress")}</span>}{" "}
        <DemoBadge live={live} />
        <h1 style={{ fontSize: "clamp(28px,4vw,36px)", margin: "14px 0 8px" }}>{c.title}</h1>
        {expired&&<div className="err" role="status" style={{margin:"14px 0"}}>⌛ This campaign is closed — applications are no longer accepted. <Link href="/campaigns" style={{fontWeight:800}}>Browse open campaigns →</Link> or save a search to be alerted about similar ones.</div>}
        <div style={{ margin: "14px 0" }}><ShareButtons title={c.title} path={`/campaigns/${c.id}`} /></div>
        <div className="camp76-meta">
          <span><LineIcon name="briefcase" size={17} />{c.brand}{c.platform ? ` · ${c.platform}` : ""}</span>
          {!sample221 && <span><LineIcon name="users" size={17} />{c.creatorsNeeded} promoters needed</span>}
          {!sample221 && <span><LineIcon name="clock" size={17} />{t("ends94")} {campaignDeadlineLabel(c)} ({campaignDeadlineDays(c)} {t("daysLeft94")})</span>}
          <span><LineIcon name="calendar" size={17} />{t("dollarNote76")}</span>
        </div>
        <p className="camp76-desc">{c.desc}</p>
        <section className="camp76-sec"><h3>{t("requirements76")}</h3>
          <div className="camp76-req">
            <span><LineIcon name="check" size={18} />Public {c.platform ?? "Facebook / TikTok / YouTube"} account in {c.category}</span>
            <span><LineIcon name="check" size={18} />Logo visible in frame, proof with live link and screenshot</span>
            <span><LineIcon name="check" size={18} />Payment in US dollars ($) per 1M counted views</span>
          </div></section>
        <section className="camp76-sec"><h3>{t("guidelines76")}</h3>
          <div className="camp76-req">
            <span><LineIcon name="check" size={18} />Place the logo inside your regular content, in your own style</span>
            <span><LineIcon name="check" size={18} />No competitor logo in the same video, no bought views</span>
          </div></section>
        <section className="camp76-sec"><h3>{t("aboutBrand76")}</h3>
          <p style={{ color: "var(--gray)", lineHeight: 1.7, margin: 0 }}>
            <LineIcon name="building" size={18} /> {c.brand} — campaign posted by Iftopia. Promoters apply, work, submit proof and get paid in dollars.</p>
        </section>
        </div>
        <div className="tiles">
          {(sample221 ? [["$" + campaignRate(c).toLocaleString("en-US") + " " + t("perMillion"), t("rate85")], [t("sample63"), t("sample63")]] : [["$" + campaignRate(c).toLocaleString("en-US") + " " + t("perMillion"), t("rate85")], ["$" + c.budget.toLocaleString("en-US"), "Total budget"], ["$" + perCreator.toLocaleString("en-US"), t("maxPer84")], [String(slotsLeft), t("slotsRemaining94")]]).map(([b, s]) => (
            <div className="tile" key={s}><b>{b}</b><span>{s}</span></div>))}
        </div>
        {!sample221 && <><div className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Slots filled"><i style={{ width: `${pct}%` }} /></div>
        <p style={{ color: "var(--gray)", fontSize: 14 }}>{c.applied} {t("applicationsReceived94")} · {c.selected ?? 0} {t("selected94")} of {c.creatorsNeeded} ({pct}%) · {slotsLeft} {t("slotsRemaining94")}</p></>}
        <section className="panel" style={{ marginBottom: 22 }}><h3>Structured brief</h3>
          {brief.map(([k, v]) => <div className="row" key={k}><b style={{ minWidth: 170 }}>{k}</b><span style={{ color: "var(--gray)", flex: 1, lineHeight: 1.6 }}>{v}</span></div>)}
        </section>
        <section className="panel" style={{ marginBottom: 22 }}><h3>Eligibility checklist</h3>
          <ul style={{ color: "var(--gray)", lineHeight: 1.9, paddingLeft: 20, margin: 0 }}>
            <li>Public {c.platform ?? "Facebook/TikTok/YouTube"} account in {c.category}</li>
            <li>Verified profile preferred — complete profiles are reviewed first</li>
            <li>Able to post within the campaign window and submit the live link</li>
            <li>No competitor logo in the same video</li>
          </ul></section>
        <details className="fold49"><summary>{t("details50")}</summary>
        <MatchHonestyPanel signedIn={!!user}/>
        <CampaignLifecycle c={c}/>
        <div style={{margin:"0 0 22px"}}><CloneCampaignButton campaign={c}/></div>
        <AssetPackView pack={c.assetPack}/>
        <RightsMatrix value={c.rights}/>
<div style={{marginBottom:22}}><ReportBlock targetType="campaign" targetId={c.id} targetName={c.title}/></div>
<EscrowPipeline /></details>
      </div>
      <aside className="pay76-card sticky-card">
        <h3 style={{ marginTop: 0 }}>{t("payment76")}</h3>
        <div className="pay76-amt">{sample221 ? t("sample63") : `$${perCreator.toLocaleString("en-US")}`}</div>
        <p style={{ color: "var(--gray)", margin: "6px 0 14px" }}><b>${campaignRate(c).toLocaleString("en-US")} {t("perMillion")}</b> · {t("perPromoter76")} · {sample221 ? t("sample63") : `${t("totalBudget76")} $${c.budget.toLocaleString("en-US")}`}</p>
        <div className="camp76-meta" style={{ margin: "0 0 18px" }}>
          {!sample221 && <span><LineIcon name="users" size={16} />{slotsLeft} {t("slotsRemaining94")}</span>}
          {!sample221 && <span><LineIcon name="clock" size={16} />{t("ends94")} {campaignDeadlineLabel(c)}</span>}
        </div>
        <h3>Apply to this campaign</h3>
        <p style={{ color: "var(--gray)", fontSize: 14 }}>{t("ends94")} {campaignDeadlineLabel(c)} ({campaignDeadlineDays(c)} {t("daysLeft94")}) · by {c.brand}{live ? "" : " (demo campaign)"}</p>
        {done ? <div className="ok">{done} <Link href="/dashboard/applications" style={{ fontWeight: 800 }}>My Applications →</Link></div> : (
          <form onSubmit={apply}>
            {err && <div className="err">{err}</div>}
            <div className="field"><label className="lbl" htmlFor="pitch">Your pitch</label>
              <textarea id="pitch" className="input" rows={3} required value={f.pitch} onChange={(e) => setF({ ...f, pitch: e.target.value })} placeholder="My audience, average views, how I will place the logo…" /></div>
            <div className="field"><label className="lbl" htmlFor="plink">Platform profile link</label>
              <input id="plink" className="input" type="url" required value={f.platformLink} onChange={(e) => setF({ ...f, platformLink: e.target.value })} placeholder="https://facebook.com/yourpage" /></div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div className="field"><label className="lbl" htmlFor="views">Expected views</label>
                <input id="views" className="input" type="number" min={0} required value={f.expectedViews} onChange={(e) => setF({ ...f, expectedViews: e.target.value })} placeholder="150000" /></div>
              <div className="field"><label className="lbl" htmlFor="price">{t("quoteUsd76")}</label>
                <input id="price" className="input" type="number" min={1} required value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} placeholder={String(perCreator)} /></div>
            </div>
            {+f.expectedViews > 0 && <p className="est107" aria-live="polite">{t("est107")}: <b>${Math.min(perCreator, (+f.expectedViews / 1000000) * campaignRate(c)).toLocaleString("en-US", { maximumFractionDigits: 2 })}</b> · {t("maxPer84")} ${perCreator.toLocaleString("en-US")}</p>}
            <div className="field"><label className="lbl" htmlFor="ddate">Delivery date</label>
              <input id="ddate" className="input" type="date" required value={f.deliveryDate} onChange={(e) => setF({ ...f, deliveryDate: e.target.value })} /></div>
            {f.price && +f.price > perCreator * 2 && <div className="err">Well above the average per-creator budget (${perCreator.toLocaleString("en-US")}) — it may not be selected.</div>}
            <label style={{ display: "flex", gap: 10, alignItems: "flex-start", margin: "12px 0", lineHeight: 1.6, fontSize: 14 }}>
              <input type="checkbox" checked={eligOk} onChange={(e) => setEligOk(e.target.checked)} style={{ width: 20, height: 20, marginTop: 2 }} />
              <span>I meet the eligibility checklist, this is my own account, and I understand a slot is not reserved until selected and confirmed.</span></label>
            {id.startsWith("demo-")
              ? <button type="button" className="btn applied76" style={{ width: "100%" }} disabled aria-disabled="true">{t("sample63")}</button>
              : applied
              ? <button type="button" className="btn applied76" style={{ width: "100%" }} disabled><LineIcon name="check" size={18} />{t("applied76")}</button>
              : <button type="button" className="btn btn-purple" style={{ width: "100%" }} disabled={busy || expired}
                  onClick={() => {
                    if (f.pitch.trim().length < 10) { setErr(t("applyNeed84")); document.getElementById("pitch")?.focus(); return; }
                    if (!/^https?:\/\/\S+\.\S+/.test(f.platformLink.trim())) { setErr(t("applyNeed84")); document.getElementById("plink")?.focus(); return; }
                    if (!(+f.expectedViews > 0)) { setErr(t("applyNeed84")); document.getElementById("views")?.focus(); return; }
                    if (!(+f.price > 0)) { setErr(t("applyNeed84")); document.getElementById("price")?.focus(); return; }
                    if (!f.deliveryDate) { setErr(t("applyNeed84")); document.getElementById("ddate")?.focus(); return; }
                    if (!eligOk) { setErr(t("applyElig84")); return; }
                    setErr(""); setConfirmOpen(true);
                  }}>{expired ? "Campaign closed" : busy ? "Submitting…" : t("apply")}</button>}
            <Modal76 open={confirmOpen} onClose={() => setConfirmOpen(false)} title={t("confirmApply76")} sub={t("confirmApplySub76")}
              footer={<>
                <button type="button" className="btn btn-ghost btn74" onClick={() => setConfirmOpen(false)}>{t("cancel76")}</button>
                <button type="submit" className="btn btn-purple btn74" disabled={busy}>{t("apply")}</button>
              </>}>
              <div className="payout76-bal"><LineIcon name="wallet" size={26} />
                <span><small style={{ color: "#64748b" }}>{t("payment76")}</small>
                  <b>${(f.price ? +f.price : perCreator).toLocaleString("en-US")}</b></span></div>
              <p style={{ color: "#64748b", lineHeight: 1.65, margin: 0 }}>{c.title} · {c.brand} · {t("dollarNote76")}</p>
            </Modal76>
          </form>)}
        <p className="pay76-helper"><LineIcon name="shield" size={17} />{t("heldHelper76")}</p>
      </aside>
    </div>
  );
}
