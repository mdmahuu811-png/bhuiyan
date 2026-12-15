"use client";
// Iteration 88 Earnings PX + functional — Ajgubi measured: H1 36,
// Request Payout 210x52 + Export 170x52, stats 4x132 padding24,
// chart card padding28 bars with $ values/axis/tooltip, history
// tabs 430x52 + search + status 200x48. ONE payout CTA (modal form);
// duplicate withdraw card removed. Errors = red toast. Sidebar format
// locked (PX only), promoter-only, dollar-only, exact six rails:
// bKash/Nagad/Rocket/UPI/Binance/Bank account — display only, no real
// money movement. Min/fee/ETA shown as preview, owner confirms final.
import Link from "next/link";
import { useEffect, useState } from "react";
import { DashShell, badgeCls } from "@/components/dash";
import { demoOrders, paymentMethods, accruedFor } from "@/lib/data";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { fetchMyOrders, earningsFromOrders, createPayoutDoc, fetchMyPayouts, type OrderDoc, type PayoutDoc } from "@/lib/store";
import { DemoBadge, toast } from "@/components/widgets";
import { StatementExport } from "@/components/control";
import { LineIcon } from "@/components/line-icon";
import { SegTabs74, Empty74, Search74 } from "@/components/ajgubi74";
import { PayoutPicker75 } from "@/components/pay75";
import { Modal76, Drop76 } from "@/components/inner76";

const demoPayouts: PayoutDoc[] = [
  { id: "demo-p1", amount: 25, method: "bKash", account: "01712345123", status: "paid (demo)", createdAt: "2026-12-10", reference: "PAY-DEMO-1003" },
];
// Demo monthly $ — sums to the one demo truth: $113 lifetime.
const MONTHS: [string, number][] = [["Jul", 12], ["Aug", 18], ["Sep", 15], ["Oct", 24], ["Nov", 20], ["Dec", 24]];
const mask88 = (a: string) => { const s = (a || "").replace(/\s/g, ""); return s.length <= 3 ? "•••" : "••• •••" + s.slice(-3); };
const fmtDate88 = (iso?: string) => { if (!iso) return "—"; const d = new Date(iso); return isNaN(+d) ? iso : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); };
type Row88 = { id: string; title: string; status: string; amount: number; rate?: number; counted?: number; date?: string };

export default function P() {
  const { user, demo } = useAuth(); const { t } = useLang();
  const [method, setMethod] = useState("bKash"); const [num, setNum] = useState("");
  const [amount, setAmount] = useState("");
  const [bal, setBal] = useState({ available: 25, held: 88, lifetime: 113, completed: 1 });
  const [payoutOpen, setPayoutOpen] = useState(false);
  const [live, setLive] = useState(false);
  const [rows, setRows] = useState<Row88[]>(demoOrders.map((o) => ({ id: o.id, title: o.title, status: o.status, amount: o.amount, rate: o.ratePerMillion, counted: o.countedViews, date: o.due })));
  const [payouts, setPayouts] = useState<PayoutDoc[]>(demoPayouts);
  const [tab, setTab] = useState("payouts");
  const [q, setQ] = useState(""); const [statusF, setStatusF] = useState("");
  useEffect(() => {
    if (!user) return;
    // Real account: true zero stays $0.00 — demo balances never shown.
    fetchMyOrders(user.uid).then((orders: OrderDoc[]) => {
      setBal(earningsFromOrders(orders)); setLive(true);
      setRows(orders.map((o) => ({ id: o.id, title: o.title, status: o.status, amount: o.amount, rate: o.ratePerMillion, counted: o.countedViews, date: o.deliveryDate })));
    }).catch(() => { setBal({ available: 0, held: 0, lifetime: 0, completed: 0 }); setLive(true); setRows([]); });
    fetchMyPayouts(user.uid).then((r) => setPayouts(r)).catch(() => setPayouts([]));
  }, [user]);
  async function requestPayout(): Promise<boolean> {
    const amt = Math.round(+amount || 0);
    if (!num.trim()) { toast(t("needAccount88"), "error"); return false; }
    if (!amt || amt < 5) { toast(t("needMin88"), "error"); return false; }
    if (amt > bal.available) { toast(t("insufficient76"), "error"); return false; }
    const local: PayoutDoc = { id: "local-" + Date.now(), amount: amt, method, account: num.trim(), status: "requested", createdAt: new Date().toISOString(), reference: "PAY-" + Date.now().toString().slice(-6) };
    try {
      if (user) { local.id = await createPayoutDoc(user.uid, { amount: amt, method, account: num.trim(), reference: local.reference }); toast(t("payoutSent88")); }
      else toast(t("payoutDemo88"));
      setPayouts([local, ...payouts]); setAmount(""); setNum("");
      return true;
    } catch { toast(t("payoutFail88"), "error"); return false; }
  }
  const fmt = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const amtNum = Math.round(+amount || 0);
  const payoutValid = amtNum >= 5 && amtNum <= bal.available && !!num.trim();
  const payoutShown = payouts.filter((p) =>
    (!statusF || p.status.toLowerCase().includes(statusF)) &&
    (!q || (p.method + " " + p.account + " " + p.status + " " + (p.reference || p.id)).toLowerCase().includes(q.toLowerCase())));
  const campShown = rows.filter((r) =>
    (!statusF || r.status.toLowerCase().includes(statusF)) &&
    (!q || (r.title + " " + r.status + " " + r.id).toLowerCase().includes(q.toLowerCase())));
  const chartMax = 30;
  const stats: [string, string, string, string][] = [
    ["wallet", fmt(bal.available), t("balance74"), t("capAvail88")],
    ["chart", fmt(bal.lifetime), t("totalEarned74"), t("capLife88")],
    ["clock", fmt(bal.held), t("pendingBal74"), t("capHeld88")],
    ["check", String(bal.completed), t("completed74"), t("capDone88")],
  ];
  return (
    <DashShell title="" sub="">
      <div className="earn88-head">
        <span className="earn88-headtxt">
          <h1>{t("earningsPayouts74")} <DemoBadge live={live} /></h1>
          <p>{live ? t("earnSubLive88") : t("earnSubDemo88")}</p>
        </span>
        <span className="earn88-actions">
          <span className="earn88-export"><StatementExport demo={!live} rows={[...rows.map((r) => ({ label: r.title, detail: r.status, amount: fmt(r.amount) })), ...payouts.map((p) => ({ label: "Payout " + p.method + " " + mask88(p.account), detail: (p.reference || p.id) + " · " + p.status, amount: fmt(p.amount) }))]} /></span>
          <button type="button" className="btn btn-purple earn88-cta" onClick={() => setPayoutOpen(true)}><LineIcon name="wallet" size={18} />{t("requestPayout76")}</button>
        </span>
      </div>
      <div className="earn88-stats">
        {stats.map(([icon, value, label, cap]) => (
          <div className="earn88-stat" key={label}>
            <span className="earn88-statlbl"><LineIcon name={icon} size={18} />{label}</span>
            <b>{value}</b><small>{cap}</small>
          </div>
        ))}
      </div>
      <section className="card74 earn96-summary" aria-label={t("pendingBreak96")}>
        <p className="earn96-line">{t("earnSummary96").replace("{avail}", fmt(bal.available)).replace("{held}", fmt(bal.held)).replace("{life}", fmt(bal.lifetime))}</p>
        <p className="earn96-ready">{bal.available >= 5 ? t("ready96") : t("needMore96").replace("{need}", fmt(5 - bal.available))}</p>
        {bal.held > 0 && <>
          <h3>{t("pendingBreak96")}</h3>
          <p className="earn96-why">{t("pendingWhy96")}</p>
          {rows.filter((r) => !/paid|cancel/i.test(r.status)).map((r) => (
            <div className="earn96-pendrow" key={r.id}>
              <Link href={`/dashboard/orders/${r.id}`}>{r.title}</Link>
              <span className={badgeCls(r.status)}>{r.status}</span>
              <span className="earn97-held">{t("held97")} <b>{fmt(r.amount)}</b>
                {r.rate && r.counted ? <> · {t("accrued87")} <b>{fmt(accruedFor(r.counted, r.rate, r.amount))}</b></> : null}</span>
            </div>))}
          <p className="earn97-heldtotal">{t("heldAccrued97")
            .replace("{held}", fmt(rows.filter((r) => !/paid|cancel/i.test(r.status)).reduce((n, r) => n + r.amount, 0)))
            .replace("{acc}", fmt(rows.filter((r) => !/paid|cancel/i.test(r.status)).reduce((n, r) => n + (r.rate && r.counted ? accruedFor(r.counted, r.rate, r.amount) : 0), 0)))}</p>
        </>}
      </section>
      <section className="card74 earn88-chartcard">
        <h3><LineIcon name="chart" size={20} />{t("monthly74")}</h3>
        <div className="earn88-chart" role="img" aria-label={MONTHS.map(([m, v]) => `${m} ${fmt(live ? 0 : v)}`).join(", ")}>
          <span className="earn88-axis" aria-hidden="true">{[30, 20, 10, 0].map((v) => <i key={v}>${v}</i>)}</span>
          <span className="earn88-bars">
            {MONTHS.map(([m, v]) => { const val = live ? 0 : v; return (
              <span className="earn88-col" key={m}>
                <b>{fmt(val)}</b>
                <span className="earn88-bar" data-tip={`${m}: ${fmt(val)}`} title={`${m}: ${fmt(val)}`} style={{ height: Math.max(2, (val / chartMax) * 100) + "%" }} />
                <small>{m}</small>
              </span>); })}
          </span>
        </div>
        <p className="earn88-note">{t("chartNote88")}</p>
      </section>
      <p className="earn88-rails"><LineIcon name="wallet" size={17} />{paymentMethods.join(" · ")} — {t("railsNote88")} <Link href="/dashboard/profile">{t("setupPayout88")}</Link></p>
      <div className="earn88-tabs">
        <SegTabs74 label={t("earningsPayouts74")} value={tab} onChange={setTab} tabs={[
          { id: "payouts", label: t("payouts74"), icon: "coin", count: payouts.length },
          { id: "campaigns", label: t("campaigns"), icon: "briefcase", count: rows.length },
        ]} />
      </div>
      <section className="card74 earn88-history">
        <div className="earn88-filter">
          <Search74 value={q} onChange={setQ} placeholder={t("searchEarn88")} label={t("searchEarn88")} />
          <span className="earn88-status"><Drop76 label={t("status74")} value={statusF} onChange={setStatusF} options={[
            { value: "", label: `${t("all74")} · ${t("status74")}` },
            { value: "paid", label: t("paid74") },
            { value: "requested", label: t("pending74") },
            { value: "progress", label: t("st87_inProgress") },
            { value: "proof", label: t("st87_proofSubmitted") },
            { value: "fail", label: t("failed97") },
          ]} /></span>
        </div>
        {tab === "payouts"
          ? (payoutShown.length
            ? payoutShown.map((p) => (
              <div className="row74 earn88-row" key={p.id}>
                <span className="earn88-main"><b>{fmt(p.amount)} → {p.method} {mask88(p.account)}</b>
                  <small>{fmtDate88(p.createdAt)} · {t("ref88")} {p.reference || p.id.slice(0, 8)}</small></span>
                {/fail/i.test(p.status)
                  ? <span className="earn97-failed"><span className="badge gray">{t("failed97")}</span>
                      <button type="button" className="btn btn-ghost earn97-mini" onClick={() => setPayouts(payouts.map((x) => x.id === p.id ? { ...x, status: "requested" } : x))}>{t("retry97")}</button>
                      <Link href="/dashboard/support">{t("reportMissing97")}</Link></span>
                  : <span className={badgeCls(p.status)}>{p.status}</span>}
                <button type="button" className="btn btn-ghost earn97-mini" onClick={() => {
                  const txt = `Bhuiyan payout receipt\nReference: ${p.reference || p.id}\nAmount: ${fmt(p.amount)}\nMethod: ${p.method} ${mask88(p.account)}\nDate: ${fmtDate88(p.createdAt)}\nStatus: ${p.status}`;
                  const a = document.createElement("a");
                  a.href = URL.createObjectURL(new Blob([txt], { type: "text/plain" }));
                  a.download = `bhuiyan-receipt-${p.reference || p.id}.txt`; a.click();
                  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
                }}>{t("receipt97")}</button>
              </div>))
            : <span className="earn88-empty"><Empty74 icon="coin" title={t("noPayouts74")} sub={t("noPayoutsSub74")} /></span>)
          : (campShown.length
            ? campShown.map((r) => (
              <div className="row74 earn88-row" key={r.id}>
                <span className="earn88-main">
                  <Link className="earn88-title" href={`/dashboard/orders/${r.id}`}>{r.title}</Link>
                  <small>{r.id}{r.rate ? ` · $${r.rate} ${t("perMillion")}` : ""}{r.counted ? ` · ${r.counted.toLocaleString("en-US")} ${t("counted87")}` : ""}{r.date ? ` · ${fmtDate88(r.date) === "—" ? r.date : fmtDate88(r.date)}` : ""}</small>
                </span>
                <span className={badgeCls(r.status)}>{r.status}</span>
                <b className="earn88-amt">{fmt(r.amount)}</b>
              </div>))
            : <span className="earn88-empty"><Empty74 icon="wallet" title={t("noRows74")} /></span>)}
      </section>
      <Modal76 open={payoutOpen} onClose={() => setPayoutOpen(false)} title={t("requestPayout76")}
        sub={`${t("minMax76")}${fmt(bal.available)} · ${t("dollarNote76")}`}
        footer={<>
          <button type="button" className="btn btn-ghost btn74" onClick={() => setPayoutOpen(false)}>{t("cancel76")}</button>
          <button type="button" className="btn btn-purple btn74" disabled={!payoutValid}
            onClick={async () => { if (await requestPayout()) setPayoutOpen(false); }}>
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
          <p className="earn88-terms">{t("terms88")}</p>
          {demo && !user && <p className="earn88-terms">{t("payoutDemo88")}</p>}
        </div>
      </Modal76>
    </DashShell>
  );
}
