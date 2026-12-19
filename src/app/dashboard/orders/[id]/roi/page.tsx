"use client";
// Post-campaign ROI report (iteration 9): printable, traces to the dated
// view ledger in the order room, entered numbers only, demo-labelled.
import { use, useEffect, useState } from "react";
import Link from "next/link";
import { DashShell } from "@/components/dash";
import { demoOrders, safeHttpHref311 } from "@/lib/data";
import { fetchOrder, type OrderDoc } from "@/lib/store";
import { DemoBadge } from "@/components/widgets";
import { useLang } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { emptyProof, payableCalc, roiCalc, type ProofState } from "@/lib/proof";

const fmt = (n: number) => "$" + n.toLocaleString("en-US");

export default function P({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params); const { t } = useLang(); const { user } = useAuth();
  const demo = demoOrders.find((x) => x.id === id);
  const [real, setReal] = useState<OrderDoc | null>(null); const [loaded397, setLoaded397] = useState(!!demo); const [retry397, setRetry397] = useState(0); // i397
  const [proof, setProof] = useState<ProofState>(emptyProof());
  const [spend, setSpend] = useState(0); const [views, setViews] = useState(0);
  const uid402 = user?.uid ?? null; const [seenUid402, setSeenUid402] = useState(uid402);
  if (seenUid402 !== uid402) { setSeenUid402(uid402); setReal(null); setProof(emptyProof()); setSpend(0); setViews(0); setLoaded397(!!demo); } // overnight-local account switch: previous account ROI report never linger into next account
  useEffect(() => { let alive402 = true; if (!demo) { setLoaded397(false); fetchOrder(id).then((o) => { if (!alive402) return; setReal(o); if (o?.proof) setProof(o.proof); setLoaded397(true); }).catch(() => { if (alive402) setLoaded397(true); }); } return () => { alive402 = false; }; }, [id, demo, retry397, uid402]); // overnight-local stale ROI fetch never overwrites next account
  useEffect(() => {
    try { const s = localStorage.getItem(user ? `bhuiyan-proof-${id}:${user.uid}` : "bhuiyan-proof-" + id); if (s) setProof({ ...emptyProof(), ...JSON.parse(s) }); } catch { /* fresh */ } // overnight-local proof ledger uid-scoped, never A->B
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, uid402]);
  const title = real ? real.title : demo ? demo.title : "Order";
  const withName = real ? real.withName : demo ? demo.with : "";
  const amount = real ? real.amount : demo ? demo.amount : 0;
  const calc = payableCalc(proof);
  const effSpend = spend || calc.amount || amount;
  const effViews = views || calc.payableViews || calc.verifiedViews;
  const roi = roiCalc(effSpend, effViews);
  const entries = [...proof.entries].sort((a, b) => a.date.localeCompare(b.date));
  if (!loaded397) return (<DashShell title={t("roiReport")} sub=""><div className="skel393" role="status" aria-busy="true" aria-label="Loading report"><i /><i /><i /></div></DashShell>);
  if (!demo && !real) return (<DashShell title={t("roiReport")} sub=""><div className="panel" style={{ maxWidth: 820 }}><p role="alert">Order not found — this report link does not match an order.</p><div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}><button className="btn btn-purple" onClick={() => setRetry397((x) => x + 1)}>Retry</button><Link href="/dashboard/my-work?view=orders" className="btn btn-ghost">My Orders</Link></div></div></DashShell>);
  return (
    <DashShell title={t("roiReport") + " · " + id.slice(0, 12)} sub={title + " — with " + withName}>
      <div style={{ marginBottom: 14 }}><DemoBadge live={!!real} /></div>
      <div className="panel" style={{ maxWidth: 820 }}>
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <b style={{ fontSize: 24 }}>bhui<span style={{ color: "var(--purple)" }}>yan</span></b>
          <span className="badge amber">{real ? "Live order — entered numbers" : "Demo report — sample order"}</span>
        </div>
        <p style={{ color: "var(--gray)", lineHeight: 1.7 }}>{t("roiNote")}</p>
        <div className="tiles">
          <div className="tile"><b>{fmt(effSpend)}</b><span>Spend counted</span></div>
          <div className="tile"><b>{effViews.toLocaleString("en-US")}</b><span>Views counted</span></div>
          <div className="tile"><b>{roi.perThousand ? fmt(roi.perThousand) : "—"}</b><span>Cost per 1,000 views</span></div>
          <div className="tile"><b>{roi.perMillion ? fmt(roi.perMillion) : "—"}</b><span>Cost per 1M views</span></div>
        </div>
        <h3 style={{ marginTop: 22 }}>Promoter result</h3>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 520 }}>
            <thead><tr>{["Promoter", "Order amount", "Verified views", "Payable views", "Cost / 1M"].map((h) =>
              <th key={h} style={{ textAlign: "left", padding: "10px 8px", borderBottom: "2px solid var(--line)" }}>{h}</th>)}</tr></thead>
            <tbody><tr>
              {[withName || "—", fmt(amount), calc.verifiedViews.toLocaleString("en-US"),
                calc.payableViews.toLocaleString("en-US"), roi.perMillion ? fmt(roi.perMillion) : "—"].map((v, i) =>
                <td key={i} style={{ padding: "10px 8px", borderBottom: "1px solid var(--line)" }}>{v}</td>)}
            </tr></tbody>
          </table>
        </div>
        <h3 style={{ marginTop: 22 }}>👁 {t("viewLedger")} (source of the view numbers)</h3>
        {entries.length === 0
          ? <p style={{ color: "var(--gray)", lineHeight: 1.7 }}>No dated ledger entries yet. Add view counts in the <Link href={`/dashboard/orders/${id}`} style={{ fontWeight: 800 }}>order Logo Proof pack</Link>, or enter totals below for a preview.</p>
          : entries.map((e, i) => (
            <div className="row" key={i}><span>{e.date} · {e.source}</span><b>{e.views.toLocaleString("en-US")} views</b></div>))}
        {proof.liveLink && <p style={{ color: "var(--gray)", fontSize: 14 }}>Live post: <a href={safeHttpHref311(proof.liveLink)} target="_blank" rel="noreferrer" style={{ fontWeight: 700 }}>{proof.liveLink}</a>
          {" "}· logo {proof.logoSeconds}s · {proof.placement}</p>}
        <h3 style={{ marginTop: 22 }}>Preview with your own numbers</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 14 }}>
          <div className="field"><label className="lbl">Spend ($)</label>
            <input className="input" type="number" min={0} aria-label="Spend ($)" value={spend || ""} placeholder={String(amount)}
              onChange={(e) => setSpend(+e.target.value)} /></div>
          <div className="field"><label className="lbl">Views</label>
            <input className="input" type="number" min={0} aria-label="Views" value={views || ""} placeholder="250000"
              onChange={(e) => setViews(+e.target.value)} /></div>
        </div>
        <p style={{ color: "var(--gray)", lineHeight: 1.7, fontSize: 14 }}>
          Cost per view is simple division of the numbers above — it does not promise future views or sales.
          Payable views follow the order terms (rate, cap and threshold in your order) and evidence review.
        </p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="btn btn-purple" onClick={() => window.print()}>🖨 Print / save PDF</button>
          <Link href={`/dashboard/orders/${id}`} className="btn btn-ghost">← Back to your order</Link>
          <Link href={`/dashboard/orders/${id}/invoice`} className="btn btn-ghost">🧾 Invoice / receipt</Link>
        </div>
      </div>
    </DashShell>
  );
}
