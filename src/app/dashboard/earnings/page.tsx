"use client";
// Iteration 74 Earnings & Payouts — Ajgubi pattern: Export (outline,
// download) + Withdraw (violet, wallet), 4 stat cards with tiny grey
// icons, monthly chart card, segmented Payouts/Campaigns tabs with
// search + status, thin-icon empty states. Payment rails displayed
// (bKash/Nagad/Rocket/UPI/Binance/Bank account) — display only, no real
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
import { PayoutPicker75 } from "@/components/pay75";
import { Modal76, Drop76 } from "@/components/inner76";

const demoPayouts: PayoutDoc[] = [
  { id: "demo-p1", amount: 25, method: "bKash", account: "01••• •••123", status: "paid (demo)" },
];
const MONTHS: [string, number][] = [["Jul", 20], ["Aug", 35], ["Sep", 28], ["Oct", 52], ["Nov", 44], ["Dec", 68]];
export default function P() {
  const { user, demo } = useAuth(); const { t } = useLang();
  const [method, setMethod] = useState("bKash"); const [num, setNum] = useState("");
  const [amount, setAmount] = useState("");
  const [bal, setBal] = useState({ available: 25, held: 88, lifetime: 113, completed: 1 });
  const [payoutOpen, setPayoutOpen] = useState(false);
  const [live, setLive] = useState(false);
  const [activity, setActivity] = useState<[string, string][]>([["Logo placement — tea brand campaign (held)", "$50.00 held"], ["Standard promotion — fashion Eid post (proof submitted)", "$38.00 held"], ["Basic placement — gadget review (completed)", "+$25.00"]]);
  const [payouts, setPayouts] = useState<PayoutDoc[]>(demoPayouts);
  const [tab, setTab] = useState("payouts");
  const [q, setQ] = useState(""); const [statusF, setStatusF] = useState("");
  useEffect(() => {
    if (!user) return;
    // Real account: true zero stays $0.00 — demo balances never shown.
    fetchMyOrders(user.uid).then((orders) => {
      setBal(earningsFromOrders(orders)); setLive(true);
      setActivity(orders.slice(0, 8).map((o) => [`${o.title} — ${o.status}`, "$" + o.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })]));
    }).catch(() => { setBal({ available: 0, held: 0, lifetime: 0, completed: 0 }); setLive(true); setActivity([]); });
    fetchMyPayouts(user.uid).then((rows) => setPayouts(rows)).catch(() => setPayouts([]));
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
  const fmt = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const amtNum = Math.round(+amount || 0);
  const payoutValid = amtNum >= 5 && amtNum <= bal.available && !!num.trim();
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
          <button type="button" className="btn btn-purple btn74" onClick={() => setPayoutOpen(true)}><LineIcon name="wallet" size={18} />{t("requestPayout76")}</button>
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
          {MONTHS.map(([m, v]) => { const h = live ? 0 : v; return (
            <div className="chart74-col" key={m}><div className="chart74-bar" style={{ height: h + "%" }} /><small>{m}</small></div>
          ); })}
        </div>
      </section>
      <section className="card74" id="withdraw74">
        <h3><LineIcon name="wallet" size={20} />{t("withdraw74")}</h3>
        <p className="sub74">{paymentMethods.join(" · ")}{demo && !user ? " — demo preview, no money moves." : ""}</p>
        <div style={{ marginBottom: 16 }}><PayoutPicker75 value={method} onChange={setMethod} label={t("preferred75")} cols={3} /></div>
        <div className="filter74">
          <span className="search74"><LineIcon name="wallet" size={17} />
            <input placeholder={method + " account number / ID"} value={num} onChange={(e) => setNum(e.target.value)} aria-label="Payout account" /></span>
          <input className="sel74" style={{ width: 180 }} type="number" min={0} placeholder="Amount ($)" value={amount} onChange={(e) => setAmount(e.target.value)} aria-label="Payout amount in US dollars" />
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
          <Drop76 label={t("status74")} value={statusF} onChange={setStatusF} options={[
            { value: "", label: `${t("all74")} · ${t("status74")}` },
            { value: "paid", label: t("paid74") },
            { value: "requested", label: t("pending74") },
          ]} />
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
      <Modal76 open={payoutOpen} onClose={() => setPayoutOpen(false)} title={t("requestPayout76")}
        sub={`${t("minMax76")}${fmt(bal.available)} · ${t("dollarNote76")}`}
        footer={<>
          <button type="button" className="btn btn-ghost btn74" onClick={() => setPayoutOpen(false)}>{t("cancel76")}</button>
          <button type="button" className="btn btn-purple btn74" disabled={!payoutValid}
            onClick={async () => { await requestPayout(); setPayoutOpen(false); }}>
            <LineIcon name="wallet" size={17} />{t("submitRequest76")}</button>
        </>}>
        <div className="payout76-bal"><LineIcon name="wallet" size={28} />
          <span><small style={{ color: "#64748b" }}>{t("availableBalance76")}</small><b>{fmt(bal.available)}</b></span></div>
        {amtNum > bal.available && (
          <div className="payout76-alert" role="alert"><LineIcon name="help" size={19} />{t("insufficient76")}</div>)}
        <div className="form76">
          <div style={{ marginBottom: 4 }}><PayoutPicker75 value={method} onChange={setMethod} label={t("preferred75")} cols={3} /></div>
          <div className="pf73-field"><label className="pf73-lbl" htmlFor="payout-acct">{method} {t("accountNumber73")}</label>
            <input id="payout-acct" className="pf73-input" value={num} onChange={(e) => setNum(e.target.value)} placeholder="01XXXXXXXXX" /></div>
          <div className="pf73-field"><label className="pf73-lbl" htmlFor="payout-amt">{t("requestPayout76")} ($)</label>
            <input id="payout-amt" className="pf73-input" type="number" min={5} max={bal.available} autoFocus
              value={amount} onChange={(e) => setAmount(e.target.value)} aria-label="Payout amount in US dollars" />
            <small className="pf73-help">{t("minMax76")}{fmt(bal.available)}</small></div>
        </div>
      </Modal76>
    </DashShell>
  );
}
