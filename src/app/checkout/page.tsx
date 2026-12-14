"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { creators, packagesFor, paymentMethods } from "@/lib/data";
import { useAuth } from "@/lib/auth";
import { createOrderDoc } from "@/lib/store";
import { ConfirmButton, EscrowPipeline, toast } from "@/components/widgets";
import { useLang } from "@/lib/i18n";
import { ItemisedSummary, PaymentRoutes, ReceiptPreview } from "@/components/money";
import { DirectRouteWarning } from "@/components/delivery";
import { RailNoteFor, DirectWaiverNote, FeeTaxPanel } from "@/components/ops18";
import { ADVANCE_OPTIONS } from "@/lib/routes";
import { RightsMatrix } from "@/components/proof";
import { CheckoutGlossary29 } from "@/components/ops29";
import { DEFAULT_RIGHTS } from "@/lib/proof";

function Inner() {
  const { t } = useLang();
  const q = useSearchParams();
  const c = creators.find((x) => x.username === q.get("creator")) || creators[0];
  const pkgs = packagesFor(c);
  const sel = pkgs.find((p) => p.id === q.get("pkg")) || pkgs[1];
  const [pay, setPay] = useState(q.get("pay") || "bKash");
  const [advancePct, setAdvancePct] = useState([25,50,100].includes(+(q.get("advance")||25)) ? +(q.get("advance")||25) : 25);
  const [done, setDone] = useState(false); const [orderRef, setOrderRef] = useState(""); const [err, setErr] = useState(""); const { user, demo } = useAuth();
  const advance = Math.round((sel.price * advancePct) / 100);
  if (done) return (
    <div className="wrap empty"><div className="big">🎉</div><h1>Demo order created</h1>
      <p>No real payment was taken.{orderRef ? ` Order ref ${orderRef.slice(0, 8)} saved to your account (demo payment state).` : ""} In the live system the advance would now be held under the order terms until you approve the work.</p>
      <Link className="btn btn-purple" href="/dashboard/orders">Go to my orders</Link><div style={{textAlign:"left",maxWidth:560,margin:"24px auto 0"}}><ReceiptPreview title={`${sel.name} — ${c.name}`} price={sel.price} advancePct={advancePct} method={pay} refCode={orderRef?orderRef.slice(0,8):undefined} /></div></div>);
  return (
    <div className="wrap profile-grid">
      <div>
        <h1 style={{ marginTop: 0 }}>{t("checkout")} <span className="badge amber">{t("demoNoPayment")}</span></h1>
        <div className="ok" role="status" style={{marginBottom:18}}>◐ {t("demoCheckoutBanner")}</div>
        {q.get("repeat")==="1"&&<div className="ok" role="status" style={{marginBottom:18}}>↻ {t("repeatBanner")} {t("repeatNote")}</div>}
        <section className="panel" style={{ marginBottom: 22 }}><h3>1 · {t("checkoutStep1")}</h3>
          <p style={{ color: "var(--gray)", lineHeight: 1.7 }}>Your deposit is <b>held by the platform under the order terms</b> — release follows your approval of the live post or a dispute decision. Refund before a creator is selected follows the refund-by-stage terms below.</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {ADVANCE_OPTIONS.map((p) => <button key={p} className={`pay ${advancePct === p ? "on" : ""}`} onClick={() => setAdvancePct(p)} aria-pressed={advancePct === p}>{p}% advance<br /><small>৳{Math.round(sel.price * p / 100).toLocaleString("en-IN")}</small></button>)}
          </div>
          <div role="status" aria-live="polite" style={{ marginTop: 14, lineHeight: 1.7 }}>
            <div className="row"><span>{t("advPayNow")} ({advancePct}%)</span><b>৳{advance.toLocaleString("en-IN")}</b></div>
            <div className="row"><span>{t("advRemaining")}</span><b>৳{(sel.price - advance).toLocaleString("en-IN")}</b></div>
            <p style={{ fontSize: 13, color: "var(--gray)" }}>{t("advRefundNote")}</p></div>
          <p style={{ fontSize: 13, color: "var(--gray)" }}>Advance % is being finalised — shown here so you can preview every option.</p></section>
        <section className="panel"><h3>2 · {t("checkoutStep2")}</h3>
          <div className="paygrid">{paymentMethods.map((m) => (
            <button key={m} className={`pay ${pay === m ? "on" : ""}`} onClick={() => setPay(m)} aria-pressed={pay === m}>{m}</button>))}</div>
          <RailNoteFor method={pay} />
          <p style={{ fontSize: 13, color: "var(--gray)" }}>All rails are displayed; availability is confirmed at order time and manual-review rails are checked by a human before money moves. Display preview only — no money moves in this demo checkout.</p></section>
        <div style={{ marginTop: 22 }}><EscrowPipeline /></div>
        <div style={{ marginTop: 22 }}><DirectWaiverNote /><DirectRouteWarning /><FeeTaxPanel /><PaymentRoutes compact /></div>
        <RightsMatrix value={DEFAULT_RIGHTS}/>
        <ReceiptPreview title={`${sel.name} — ${c.name}`} price={sel.price} advancePct={advancePct} method={pay} />
        <CheckoutGlossary29 />
      </div>
      <aside className="panel sticky-card"><h3>{t("orderSummary")}</h3>
        <div className="row"><span>{sel.name}<br /><small style={{ color: "var(--gray)" }}>by {c.name} · {sel.days}-day delivery</small></span><b>৳{sel.price.toLocaleString("en-IN")}</b></div>
        <ItemisedSummary price={sel.price} advancePct={advancePct} />
        {err && <div className="err" role="alert" style={{ marginTop: 14 }}>{err} {t("checkoutRetry")}</div>}
        {!user && !demo ? (
          <>
          <Link className="btn btn-lime" style={{ width: "100%", marginTop: 18 }} href={`/signup?role=brand&next=${encodeURIComponent(`/checkout?creator=${c.username}&pkg=${sel.id}&advance=${advancePct}&pay=${encodeURIComponent(pay)}`)}`}>Sign up free & place order</Link>
          <Link className="btn btn-ghost" style={{ width: "100%", marginTop: 10 }} href={`/login?next=${encodeURIComponent(`/checkout?creator=${c.username}&pkg=${sel.id}&advance=${advancePct}&pay=${encodeURIComponent(pay)}`)}`}>Log in & continue this order</Link>
          <p style={{ fontSize: 13, color: "var(--gray)", textAlign: "center" }}>Your creator, package, advance and payment choice are kept through login/signup.</p>
          </>
        ) : user && c.id.startsWith("demo-") ? (
          <div className="err" role="status" style={{ marginTop: 18 }}>◐ Demo creator — not orderable. This sample profile cannot receive a real order; browse live creators or use View demo to preview the flow. No payment was taken.</div>
        ) : (
          <ConfirmButton label={`Place demo order via ${pay}`} confirmText="Confirm demo order ✓" style={{ width: "100%", marginTop: 18 }}
            onConfirm={async () => {
              setErr("");
              try {
                if (user) setOrderRef(await createOrderDoc(user.uid, { creatorUsername: c.username, creatorName: c.name, creatorUid: "", packageId: sel.id, packageName: sel.name, amount: sel.price, advancePct, advance, paymentMethod: pay, rights: DEFAULT_RIGHTS, deliveryDate: new Date(Date.now() + sel.days * 86400000).toISOString().slice(0, 10), revisionsIncluded: sel.revisions ?? 0 }));
                setDone(true); toast("Demo order created");
              } catch { setErr("Could not save the order to the server (Firestore permissions may block it). No payment was taken."); }
            }} />
        )}
        <p style={{ fontSize: 13, color: "var(--gray)", textAlign: "center" }}>🔒 Held under order terms · Release after approval/dispute decision · Refund by stage (see terms)</p>
      </aside>
    </div>
  );
}
export default function Checkout() { return <Suspense fallback={<div className="wrap" style={{ padding: 60 }}><div className="skel" /></div>}><Inner /></Suspense>; }
