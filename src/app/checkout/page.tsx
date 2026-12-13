"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { creators, packagesFor, paymentMethods } from "@/lib/data";
import { useAuth } from "@/lib/auth";
import { createOrderDoc } from "@/lib/store";
import { ConfirmButton, EscrowPipeline, toast } from "@/components/widgets";
import { useLang } from "@/lib/i18n";

function Inner() {
  const { t } = useLang();
  const q = useSearchParams();
  const c = creators.find((x) => x.username === q.get("creator")) || creators[0];
  const pkgs = packagesFor(c);
  const sel = pkgs.find((p) => p.id === q.get("pkg")) || pkgs[1];
  const [pay, setPay] = useState("bKash");
  const [advancePct, setAdvancePct] = useState(25);
  const [done, setDone] = useState(false); const [orderRef, setOrderRef] = useState(""); const [err, setErr] = useState(""); const { user, demo } = useAuth();
  const advance = Math.round((sel.price * advancePct) / 100);
  if (done) return (
    <div className="wrap empty"><div className="big">🎉</div><h1>Demo order created</h1>
      <p>No real payment was taken.{orderRef ? ` Order ref ${orderRef.slice(0, 8)} saved to your account (demo payment state).` : ""} In the live system the advance would now be held under the order terms until you approve the work.</p>
      <Link className="btn btn-purple" href="/dashboard/orders">Go to my orders</Link></div>);
  return (
    <div className="wrap profile-grid">
      <div>
        <h1 style={{ marginTop: 0 }}>{t("checkout")} <span className="badge amber">{t("demoNoPayment")}</span></h1>
        <section className="panel" style={{ marginBottom: 22 }}><h3>1 · {t("checkoutStep1")}</h3>
          <p style={{ color: "var(--gray)", lineHeight: 1.7 }}>Your deposit is <b>held by the platform</b> — the creator is paid only after you approve the live post. If you cancel before a creator starts, the held amount is refundable under the terms.</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {[25, 50, 100].map((p) => <button key={p} className={`pay ${advancePct === p ? "on" : ""}`} onClick={() => setAdvancePct(p)} aria-pressed={advancePct === p}>{p}% advance<br /><small>৳{Math.round(sel.price * p / 100).toLocaleString("en-IN")}</small></button>)}
          </div>
          <p style={{ fontSize: 13, color: "var(--gray)" }}>Advance % is being finalised — shown here so you can preview every option.</p></section>
        <section className="panel"><h3>2 · {t("checkoutStep2")}</h3>
          <div className="paygrid">{paymentMethods.map((m) => (
            <button key={m} className={`pay ${pay === m ? "on" : ""}`} onClick={() => setPay(m)} aria-pressed={pay === m}>{m}</button>))}</div>
          <p style={{ fontSize: 13, color: "var(--gray)" }}>Display preview only — no money moves in this demo checkout.</p></section>
        <div style={{ marginTop: 22 }}><EscrowPipeline /></div>
      </div>
      <aside className="panel sticky-card"><h3>{t("orderSummary")}</h3>
        <div className="row"><span>{sel.name}<br /><small style={{ color: "var(--gray)" }}>by {c.name} · {sel.days}-day delivery</small></span><b>৳{sel.price.toLocaleString("en-IN")}</b></div>
        <div className="row"><span>{t("depositNow")} ({advancePct}%)</span><b>৳{advance.toLocaleString("en-IN")}</b></div>
        <div className="row"><span>{t("afterApproval")}</span><b>৳{(sel.price - advance).toLocaleString("en-IN")}</b></div>
        {err && <div className="err" style={{ marginTop: 14 }}>{err}</div>}
        {!user && !demo ? (
          <Link className="btn btn-lime" style={{ width: "100%", marginTop: 18 }} href={`/signup?role=brand&next=${encodeURIComponent(`/checkout?creator=${c.username}&pkg=${sel.id}`)}`}>Sign up free & place order</Link>
        ) : (
          <ConfirmButton label={`Place demo order via ${pay}`} confirmText="Confirm demo order ✓" style={{ width: "100%", marginTop: 18 }}
            onConfirm={async () => {
              setErr("");
              try {
                if (user) setOrderRef(await createOrderDoc(user.uid, { creatorUsername: c.username, creatorName: c.name, creatorUid: "", packageId: sel.id, packageName: sel.name, amount: sel.price, advancePct, advance, paymentMethod: pay }));
                setDone(true); toast("Demo order created");
              } catch { setErr("Could not save the order to the server (Firestore rules may not be deployed yet). No payment was taken."); }
            }} />
        )}
        <p style={{ fontSize: 13, color: "var(--gray)", textAlign: "center" }}>🔒 Held payment · Approve before release · Refund before work starts</p>
      </aside>
    </div>
  );
}
export default function Checkout() { return <Suspense fallback={<div className="wrap" style={{ padding: 60 }}><div className="skel" /></div>}><Inner /></Suspense>; }
