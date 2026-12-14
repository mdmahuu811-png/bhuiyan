"use client";
// Iteration 74 Earnings & Payouts — Ajgubi pattern: Export (outline,
// download) + Withdraw (violet, wallet), 4 stat cards with tiny grey
// icons, monthly chart card, segmented Payouts/Campaigns tabs with
// search + status, thin-icon empty states. Payment rails displayed
// (bKash/Nagad/Rocket/Upay/Binance/OKX/UPI) — display only, no real
// money movement in preview.
import { useEffect, useState } from "react";
import { DashShell, badgeCls } from "@/components/dash";
import { paymentMethods } from "@/lib/data";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { fetchMyOrders, earningsFromOrders, createPayoutDoc, fetchMyPayouts, type PayoutDoc } from "@/lib/store";
import { DemoBadge, toast } from "@/components/widgets";
import { StatementExport } from "@/components/control";
import { LineIcon } from "@/components/line-icon";
import { SegTabs74, Empty74, Stat74, Search74 } from "@/components/ajgubi74";

const demoPayouts: PayoutDoc[] = [
  { id: "demo-p1", amount: 3000, method: "bKash", account: "01••• •••123", status: "paid (demo)" },
];
const MONTHS: [string, number][] = [["Jul", 20], ["Aug", 35], ["Sep", 28], ["Oct", 52], ["Nov", 44], ["Dec", 68]];
export default function P() {
  const { user, demo } = useAuth(); const { t } = useLang();
  const [method, setMethod] = useState("bKash"); const [num, setNum] = useState("");
  const [amount, setAmount] = useState("");
  const [bal, setBal] = useState({ available: 4500, held: 6000, lifetime: 13500, completed: 3 });
  const [live, setLive] = useState(false);
  const [activity, setActivity] = useState<[string, string][]>([["Proof approved — fashion Eid post", "+৳4,500"], ["Campaign funded — tea brand (held)", "৳6,000 held"], ["Campaign completed — gadget review", "+৳3,000"]]);
  const [payouts, setPayouts] = useState<PayoutDoc[]>(demoPayouts);
  const [tab, setTab] = useState("payouts");
  const [q, setQ] = useState(""); const [statusF, setStatusF] = useState("");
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
      if (user) { local.id = await createPayoutDoc(user.uid, { amount: amt, method, account: num }); toast("Payout requested — Bhuiyan processes in batches."); }
      else toast("Payout noted in demo preview. Log in to request for real.");
      setPayouts([local, ...payouts]); setAmount("");
    } catch { toast("Could not save payout request."); setPayouts([local, ...payouts]); }
  }
  const fmt = (n: number) => "৳" + n.toLocaleString("en-IN");
  const payoutShown = payouts.filter((p) =>
    (!statusF || p.status.toLowerCase().includes(statusF)) &&
    (!q || (p.method + " " + p.account + " " + p.status).toLowerCase().includes(q.toLowerCase())));
  const campShown = activity.filter(([tx]) => !q || tx.toLowerCase().includes(q.toLowerCase()));
  return (
    <DashShell title={t("earningsPayouts74")} sub={live ? "Balances computed from your real work." : "Demo balances — real earnings appear here after your first approved proof."}>
      <div className="head74" style={{ marginTop: -12 }}>
        <span style={{ marginRight: "auto" }}><DemoBadge live={live} /></span>
        <span className="head74-actions">
          <StatementExport demo={!live} rows={[...activity.map(([tx, a]) => ({ label: tx, detail: live ? "campaign activity" : "demo activity", amount: a })), ...payouts.map((p) => ({ label: "Payout " + p.method, detail: p.status, amount: fmt(p.amount) }))]} />
          <a href="#withdraw74" className="btn btn-purple btn74"><LineIcon name="wallet" size={18} />{t("withdraw74")}</a>
        </span>
      </div>
      <div className="stats74">
        <Stat74 plain icon="wallet" value={fmt(bal.available)} label={t("balance74")} />
        <Stat74 plain icon="chart" value={fmt(bal.lifetime)} label={t("totalEarned74")} />
        <Stat74 plain icon="clock" value={fmt(bal.held)} label={t("pendingBal74")} />
        <Stat74 plain icon="check" value={String(bal.completed)} label={t("completed74")} />
      </div>
      <section className="card74">
        <h3><LineIcon name="chart" size={20} />{t("monthly74")}</h3>
        <div className="chart74" aria-hidden="true">
          {MONTHS.map(([m, v]) => (
            <div className="chart74-col" key={m}><div className="chart74-bar" style={{ height: v + "%" }} /><small>{m}</small></div>
          ))}
        </div>
      </section>
      <section className="card74" id="withdraw74">
        <h3><LineIcon name="wallet" size={20} />{t("withdraw74")}</h3>
        <p className="sub74">{paymentMethods.join(" · ")}{demo && !user ? " — demo preview, no money moves." : ""}</p>
        <div className="paygrid" style={{ marginBottom: 16 }}>{paymentMethods.map((m) => (
          <button key={m} className={`pay ${method === m ? "on" : ""}`} onClick={() => setMethod(m)} aria-pressed={method === m}>{m}</button>))}</div>
        <div className="filter74">
          <span className="search74"><LineIcon name="wallet" size={17} />
            <input placeholder={method + " account number / ID"} value={num} onChange={(e) => setNum(e.target.value)} aria-label="Payout account" /></span>
          <input className="sel74" style={{ width: 180 }} type="number" min={0} placeholder="Amount (৳)" value={amount} onChange={(e) => setAmount(e.target.value)} aria-label="Payout amount in taka" />
          <button className="btn btn-purple btn74" onClick={requestPayout}><LineIcon name="send" size={17} />{t("withdraw74")}</button>
        </div>
      </section>
      <div className="tabs74">
        <SegTabs74 label={t("earningsPayouts74")} value={tab} onChange={setTab} tabs={[
          { id: "payouts", label: t("payouts74"), icon: "coin", count: payouts.length },
          { id: "campaigns", label: t("campaigns"), icon: "briefcase", count: activity.length },
        ]} />
      </div>
      <section className="card74">
        <div className="filter74" style={{ marginBottom: 8 }}>
          <Search74 value={q} onChange={setQ} placeholder={t("search74")} label={t("search74")} />
          <select className="sel74" value={statusF} onChange={(e) => setStatusF(e.target.value)} aria-label={t("status74")}>
            <option value="">{t("all74")} · {t("status74")}</option>
            <option value="paid">{t("paid74")}</option>
            <option value="requested">{t("pending74")}</option>
          </select>
        </div>
        {tab === "payouts"
          ? (payoutShown.length
            ? payoutShown.map((p) => (
              <div className="row74" key={p.id}><span style={{ flex: 1, minWidth: 200 }}>{fmt(p.amount)} → {p.method} {p.account}</span><span className={badgeCls(p.status)}>{p.status}</span></div>))
            : <Empty74 icon="coin" title={t("noPayouts74")} sub={t("noPayoutsSub74")} />)
          : (campShown.length
            ? campShown.map(([tx, a]) => <div className="row74" key={tx}><span style={{ flex: 1, minWidth: 200 }}>{tx}</span><b>{a}</b></div>)
            : <Empty74 icon="wallet" title={t("noRows74")} />)}
      </section>
    </DashShell>
  );
}
