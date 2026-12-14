"use client";
import { useEffect, useState } from "react";
import { DashShell, badgeCls } from "@/components/dash";
import { paymentMethods } from "@/lib/data";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { fetchMyOrders, earningsFromOrders, createPayoutDoc, fetchMyPayouts, type PayoutDoc } from "@/lib/store";
import { DemoBadge, toast } from "@/components/widgets";
import { HeldFundsPanel, PaymentRoutes } from "@/components/money";
import { PAYOUT } from "@/lib/routes";
import { PayoutMethodsPanel } from "@/components/account";
import { StatementExport } from "@/components/control";
import { PayoutStatesPanel, RailFencingPanel } from "@/components/ops18";

const demoPayouts: PayoutDoc[] = [
  { id: "demo-p1", amount: 3000, method: "bKash", account: "01••• •••123", status: "paid (demo)" },
];
export default function P() {
  const { user, demo } = useAuth(); const { t } = useLang();
  const [method, setMethod] = useState("bKash"); const [num, setNum] = useState("");
  const [amount, setAmount] = useState("");
  const [bal, setBal] = useState({ available: 4500, held: 6000, lifetime: 13500, completed: 3 });
  const [live, setLive] = useState(false);
  const [activity, setActivity] = useState<[string, string][]>([["Proof approved — fashion Eid post", "+৳4,500"], ["Order funded — tea brand (held)", "৳6,000 held"], ["Order completed — gadget review", "+৳3,000"]]);
  const [payouts, setPayouts] = useState<PayoutDoc[]>(demoPayouts);
  useEffect(() => {
    if (!user) return;
    fetchMyOrders(user.uid).then((orders) => {
      if (orders.length) {
        setBal(earningsFromOrders(orders)); setLive(true);
        setActivity(orders.slice(0, 8).map((o) => [`${o.title} — ${o.status}`, "৳" + o.amount.toLocaleString("en-IN")]));
      }
    });
    fetchMyPayouts(user.uid).then((rows) => { if (rows.length) setPayouts(rows); });
  }, [user]);
  async function requestPayout() {
    const amt = Math.round(+amount || 0);
    if (!num.trim()) { toast("Enter your payout account number first."); return; }
    if (!amt || amt <= 0) { toast("Enter how much you want to withdraw."); return; }
    if (live && amt > bal.available) { toast("Amount is more than your available balance."); return; }
    const local: PayoutDoc = { id: "local-" + Date.now(), amount: amt, method, account: num, status: "requested" };
    try {
      if (user) { local.id = await createPayoutDoc(user.uid, { amount: amt, method, account: num }); toast("Payout requested — admin processes in batches."); }
      else toast("Payout noted in demo preview. Log in to request for real.");
      setPayouts([local, ...payouts]); setAmount("");
    } catch { toast("Could not save payout request (Firestore permissions may block it)."); setPayouts([local, ...payouts]); }
  }
  const fmt = (n: number) => "৳" + n.toLocaleString("en-IN");
  return (
    <DashShell title={t("earnings")} sub={live ? "Balances computed from your real orders. Approved/completed = available; in-flight = held." : "Demo balances — real earnings appear here after your first approved order."}>
      <div style={{ marginBottom: 14 }}><DemoBadge live={live} /></div>
      <div className="kpis">
        <div className="kpi"><b>{fmt(bal.available)}</b><span>{t("availableBalance")}</span></div>
        <div className="kpi"><b>{fmt(bal.held)}</b><span>{t("heldBalance")}</span></div>
        <div className="kpi"><b>{fmt(bal.lifetime)}</b><span>{t("lifetimeEarned")}</span></div>
        <div className="kpi"><b>{bal.completed}</b><span>Completed orders</span></div>
      </div>
      <div className="panel" style={{ marginBottom: 18 }}><h3>💸 {t("requestPayout")}</h3>
        <div className="paygrid" style={{ marginBottom: 16 }}>{paymentMethods.map((m) => (
          <button key={m} className={`pay ${method === m ? "on" : ""}`} onClick={() => setMethod(m)} aria-pressed={method === m}>{m}</button>))}</div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <input className="input" style={{ flex: 1, minWidth: 220 }} placeholder={method + " account number / ID"} value={num} onChange={(e) => setNum(e.target.value)} aria-label="Payout account" />
          <input className="input" style={{ width: 180 }} type="number" min={0} placeholder="Amount (৳)" value={amount} onChange={(e) => setAmount(e.target.value)} aria-label="Payout amount in taka" />
          <button className="btn btn-lime" onClick={requestPayout}>{t("requestPayout")}</button>
        </div>
        <p style={{ color: "var(--gray)", fontSize: 14 }}>Illustrative minimum withdrawal ৳{PAYOUT.minWithdrawalIllustrative}; payout in {PAYOUT.window}. First job has no platform fee.{demo && !user ? " Demo preview — no money moves." : ""}</p>
        {payouts.map((p) => (
          <div className="row" key={p.id}><span>{fmt(p.amount)} → {p.method} {p.account}</span><span className={badgeCls(p.status)}>{p.status}</span></div>
        ))}
      </div>
      <PayoutStatesPanel />
      <PayoutMethodsPanel />
      <RailFencingPanel />
      <HeldFundsPanel amount={bal.held} stage="In progress" />
      <PaymentRoutes compact />
      <div className="panel"><h3>Recent activity</h3>
        {activity.map(([tx, a]) => <div className="row" key={tx}><span>{tx}</span><b>{a}</b></div>)}
        <StatementExport demo={!live} rows={[...activity.map(([tx,a])=>({label:tx,detail:live?"order activity":"demo activity",amount:a})),...payouts.map(p=>({label:"Payout "+p.method,detail:p.status,amount:fmt(p.amount)}))]} />
      </div>
    </DashShell>
  );
}
