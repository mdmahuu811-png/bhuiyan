"use client";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Campaign } from "@/lib/data";
import { fetchCampaign, submitApplicationDoc } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { DemoBadge, EscrowPipeline, ShareButtons, toast } from "@/components/widgets";
import { RightsMatrix, ReportBlock } from "@/components/proof";
import { CampaignLifecycle } from "@/components/lifecycle";
import { CloneCampaignButton } from "@/components/account";
import { AssetPackView } from "@/components/control";
import { briefVersion, campaignStage, stageAcceptsApplications } from "@/lib/lifecycle";
import { MatchHonestyPanel } from "@/components/ops18";
import { useLang } from "@/lib/i18n";

export default function CampaignDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter(); const { user, demo } = useAuth(); const { t } = useLang();
  const [c, setC] = useState<Campaign | null>(null); const [live, setLive] = useState(false); const [loading, setLoading] = useState(true);
  const [f, setF] = useState({ pitch: "", price: "", platformLink: "", expectedViews: "", deliveryDate: "" });
  const [done, setDone] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { fetchCampaign(id).then(({ item, live }) => { setC(item); setLive(live); }).finally(() => setLoading(false)); }, [id]);
  if (loading) return <div className="wrap" style={{ padding: 60 }}><div className="skel" style={{ minHeight: 300 }} /></div>;
  if (!c) return <div className="wrap empty"><div className="big">🔍</div><h1>Campaign not found</h1><Link className="btn btn-purple" href="/campaigns">All campaigns</Link></div>;
  const perCreator = Math.round(c.budget / Math.max(1, c.creatorsNeeded));
  const stage = campaignStage(c); const expired = !stageAcceptsApplications(stage);
  const slotsLeft = Math.max(0, c.creatorsNeeded - c.applied);
  const pct = Math.min(100, Math.round((c.applied / Math.max(1, c.creatorsNeeded)) * 100));
  const [eligOk, setEligOk] = useState(false);
  async function apply(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    if (!eligOk) { setErr("Confirm the eligibility checklist first — it protects your application from instant rejection."); return; }
    try { const doneIds = JSON.parse(localStorage.getItem("bhuiyan-applied") || "[]") as string[];
      if (doneIds.includes(id)) { setErr("You already applied to this campaign on this device — one application per creator per campaign."); return; } } catch {}
    if (!user && !demo) { router.push(`/signup?role=creator&next=${encodeURIComponent(`/campaigns/${id}`)}`); return; }
    setBusy(true);
    try {
      if (user) {
        const appId = await submitApplicationDoc(user.uid, {
          campaignId: id, campaignTitle: c!.title, brandUid: c!.brandUid ?? "", pitch: f.pitch,
          price: +f.price, platformLink: f.platformLink, expectedViews: +f.expectedViews || 0, deliveryDate: f.deliveryDate, briefVersion: briefVersion(c!),
        });
        setDone(`✅ Application submitted (ref ${appId.slice(0, 8)}). Track it in My Applications.`);
      } else setDone("✅ Application saved in demo preview. Log in to submit for real.");
      try { const d = JSON.parse(localStorage.getItem("bhuiyan-applied") || "[]") as string[]; localStorage.setItem("bhuiyan-applied", JSON.stringify([...new Set([...d, id])])); } catch {}
      toast("Application submitted");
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
        <span className="chip">{c.category}</span>{" "}
        {(c.id.startsWith("demo") || !live)
          ? <span className="badge amber">◐ {c.funded ? t("sampleFunded") : t("sampleFunding")}</span>
          : c.funded ? <span className="badge green">✔ {t("advanceHeld")}</span> : <span className="badge amber">{t("fundingProgress")}</span>}{" "}
        <span className="badge">🎯 Check eligibility below — no fake match %</span>{" "}<DemoBadge live={live} />
        <h1 style={{ fontSize: 40, margin: "16px 0 10px" }}>{c.title}</h1>
        {expired&&<div className="err" role="status" style={{margin:"14px 0"}}>⌛ This campaign is closed — applications are no longer accepted. <Link href="/campaigns" style={{fontWeight:800}}>Browse open campaigns →</Link> or save a search to be alerted about similar ones.</div>}
        <div style={{ margin: "14px 0" }}><ShareButtons title={c.title} path={`/campaigns/${c.id}`} /></div>
        <p style={{ fontWeight: 800 }}>🏢 {c.brand}{c.platform ? ` · ${c.platform}` : ""} · ⏳ {c.deadline}</p>
        <p style={{ color: "var(--gray)", fontSize: 17, lineHeight: 1.7 }}>{c.desc}</p>
        <div className="tiles">
          {[["৳" + c.budget.toLocaleString("en-IN"), "Total budget"], [String(c.creatorsNeeded), "Creators needed"], [String(c.applied), "Applied"], ["৳" + perCreator.toLocaleString("en-IN"), "Avg per creator"], [String(slotsLeft), "Slots left"]].map(([b, s]) => (
            <div className="tile" key={s}><b>{b}</b><span>{s}</span></div>))}
        </div>
        <div className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Slots filled"><i style={{ width: `${pct}%` }} /></div>
        <p style={{ color: "var(--gray)", fontSize: 14 }}>{c.applied} of {c.creatorsNeeded} slots applied for ({pct}%)</p>
        {(c.id.startsWith("demo") || !live) && <p style={{ color: "var(--gray)", fontSize: 13, lineHeight: 1.6 }}>◐ {t("sampleValues")}</p>}
        <section className="panel" style={{ marginBottom: 22 }}><h3>📋 Structured brief</h3>
          {brief.map(([k, v]) => <div className="row" key={k}><b style={{ minWidth: 170 }}>{k}</b><span style={{ color: "var(--gray)", flex: 1, lineHeight: 1.6 }}>{v}</span></div>)}
        </section>
        <section className="panel" style={{ marginBottom: 22 }}><h3>✅ Eligibility checklist</h3>
          <ul style={{ color: "var(--gray)", lineHeight: 1.9, paddingLeft: 20, margin: 0 }}>
            <li>Public {c.platform ?? "Facebook/TikTok/YouTube"} account in {c.category}</li>
            <li>Verified profile preferred — complete profiles are reviewed first</li>
            <li>Able to post within the campaign window and submit the live link</li>
            <li>No competitor logo in the same video</li>
          </ul></section>
        <MatchHonestyPanel signedIn={!!user}/>
        <CampaignLifecycle c={c}/>
        <div style={{margin:"0 0 22px"}}><CloneCampaignButton campaign={c}/></div>
        <AssetPackView pack={c.assetPack}/>
        <RightsMatrix value={c.rights}/>
<div style={{marginBottom:22}}><ReportBlock targetType="campaign" targetId={c.id} targetName={c.title}/></div>
<EscrowPipeline />
      </div>
      <aside className="panel sticky-card">
        <h3>Apply to this campaign</h3>
        <p style={{ color: "var(--gray)", fontSize: 14 }}>⏳ {c.deadline} · by {c.brand}{live ? "" : " (demo campaign)"}</p>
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
              <div className="field"><label className="lbl" htmlFor="price">Your quote (৳)</label>
                <input id="price" className="input" type="number" min={100} required value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} placeholder={String(perCreator)} /></div>
            </div>
            <div className="field"><label className="lbl" htmlFor="ddate">Delivery date</label>
              <input id="ddate" className="input" type="date" required value={f.deliveryDate} onChange={(e) => setF({ ...f, deliveryDate: e.target.value })} /></div>
            {f.price && +f.price > perCreator * 2 && <div className="err">⚠ Well above the average per-creator budget (৳{perCreator.toLocaleString("en-IN")}) — brands may skip it.</div>}
            <label style={{ display: "flex", gap: 10, alignItems: "flex-start", margin: "12px 0", lineHeight: 1.6, fontSize: 14 }}>
              <input type="checkbox" checked={eligOk} onChange={(e) => setEligOk(e.target.checked)} style={{ width: 20, height: 20, marginTop: 2 }} />
              <span>I meet the eligibility checklist, this is my own account, and I understand a slot is not reserved until selected and confirmed.</span></label>
            <button className="btn btn-lime" style={{ width: "100%" }} disabled={busy||expired}>{expired ? "Campaign closed" : busy ? "Submitting…" : user || demo ? "Submit application" : "Sign up free & apply"}</button>
          </form>)}
        <p style={{ fontSize: 13, color: "var(--gray)", textAlign: "center" }}>Free to apply · No fee on your first job</p>
      </aside>
    </div>
  );
}
