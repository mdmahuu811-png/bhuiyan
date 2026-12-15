"use client";
// Iteration 117 Earnings Ajgubi simple pattern: purple balance hero
// + withdraw, two stat cards, minimum note, transaction history.
// i102 $NaN never renders
// Iteration 88 Earnings PX + functional — Ajgubi measured: H1 36,
// Request Payout 210x52 + Export 170x52, stats 4x132 padding24,
// chart card padding28 bars with $ values/axis/tooltip, history
// tabs 430x52 + search + status 200x48. ONE payout CTA (modal form);
// duplicate withdraw card removed. Errors = red toast. Sidebar format
// locked (PX only), promoter-only, dollar-only, exact six rails:
// bKash/Nagad/Binance — display only, no real
// money movement. Min/fee/ETA shown as preview, owner confirms final.
import Link from "next/link";
import { useEffect, useState } from "react";
import { DashShell, badgeCls } from "@/components/dash";
import { demoOrders, accruedFor } from "@/lib/data";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { fetchMyOrders98, earningsFromOrders, createPayoutDocIdempotent98, updatePayoutStatus98, payoutStatus98, isHeldOrder98, orderMoneyState98, normStatus98, fetchMyPayouts, type OrderDoc, type PayoutDoc } from "@/lib/store";
import { DemoBadge, toast } from "@/components/widgets";
import { StatementExport } from "@/components/control";
import { LineIcon } from "@/components/line-icon";
import { SegTabs74, Empty74, Search74 } from "@/components/ajgubi74";
import { PayoutPicker75 } from "@/components/pay75";
import { Modal76, Drop76 } from "@/components/inner76";

const demoPayouts: PayoutDoc[] = [
  { id: "demo-p1", amount: 25, method: "bKash", account: "01712345123", status: "paid (demo)", createdAt: "2026-12-10", reference: "PAY-DEMO-1003" },
];
const mask88 = (a: string) => { const s = (a || "").replace(/\s/g, ""); return s.length <= 3 ? "•••" : "••• •••" + s.slice(-3); };
const parseAmt102 = (v: string) => { const s = v.trim().replace(/,/g, ""); return /^\d+(\.\d{1,2})?$/.test(s) ? Math.floor(parseFloat(s) * 100) / 100 : 0; }; // i102 strict amount
const fmtDate88 = (iso?: string) => { if (!iso) return "—"; const d = new Date(iso); return isNaN(+d) ? "—" : d.toLocaleDateString /* i105 invalid date never renders raw doc string */("en-GB", { day: "numeric", month: "short", year: "numeric" }); };
type Row88 = { id: string; title: string; status: string; amount: number; rate?: number; counted?: number; date?: string };

export default function P() {
  const { user, demo } = useAuth(); const { t } = useLang();
  const [method, setMethod] = useState("bKash"); const [payNums101, setPayNums101] = useState<Record<string,string>>({}); const num = payNums101[method] || ""; const setNum = (v: string) => setPayNums101((m) => ({ ...m, [method]: v })); // i101: number belongs to its method
  const [amount, setAmount] = useState("");
  const [bal, setBal] = useState({ available: 25, held: 88, lifetime: 113, completed: 1 });
  const [payoutOpen, setPayoutOpen] = useState(false);
  const [live, setLive] = useState(false);
  const [rows, setRows] = useState<Row88[]>(demoOrders.map((o) => ({ id: o.id, title: o.title, status: o.status, amount: o.amount, rate: o.ratePerMillion, counted: o.countedViews, date: o.due })));
  const [payouts, setPayouts] = useState<PayoutDoc[]>(demoPayouts);
  const [tab, setTab] = useState("payouts");
  const [q, setQ] = useState(""); const [statusF, setStatusF] = useState("");
  const [loaded98, setLoaded98] = useState(false); const [loadErr98, setLoadErr98] = useState(false); const [reload98, setReload98] = useState(0);
  const [sending98, setSending98] = useState(false); const [reqKey98, setReqKey98] = useState("");
  useEffect(() => {
    if (!user) return;
    // Iteration 98 stale-vs-zero: demo numbers never flash to a real
    // account; a failed load shows an error + retry, not $0.00.
    let alive106 = true; // i106 stale fetch never overwrites newer account/reload
    fetchMyOrders98(user.uid).then((r) => {
      if (!alive106) return;
      setLoaded98(true); setLive(true); setLoadErr98(!r.ok);
      if (r.ok) { setBal(earningsFromOrders(r.items));
        setRows(r.items.map((o) => ({ id: String(o.id || ""), title: typeof o.title === "string" ? o.title : "Bhuiyan", status: typeof o.status === "string" ? o.status : "", amount: Number.isFinite(o.amount) ? Math.max(0, o.amount) : 0, rate: Number.isFinite(o.ratePerMillion) ? Math.max(0, o.ratePerMillion as number) : undefined, counted: Number.isFinite(o.countedViews) ? Math.max(0, o.countedViews as number) : undefined, date: typeof o.deliveryDate === "string" ? o.deliveryDate : undefined }))); } /* i105 non-string live row never crashes search */
    });
    fetchMyPayouts(user.uid).then((r) => { if (alive106) setPayouts(r); }).catch(() => { if (alive106) setPayouts([]); });
    return () => { alive106 = false; };
  }, [user, reload98]);
  // Iteration 98: cents-exact amount (never rounded up), reserved
  // pending requests reduce what can be requested again, one
  // idempotency key per modal open so a double click sends once.
  const payouts103 = payouts.filter((p, i, arr) => arr.findIndex((x) => x.id === p.id) === i); // i103 duplicate payout doc never reserves twice
  const reserved98 = payouts103.filter((p) => payoutStatus98(p.status) === "pending").reduce((n, p) => n + (Number.isFinite(p.amount) ? Math.max(0, p.amount) : 0), 0); // i101 NaN payout never poisons balance
  const availLeft98 = Math.max(0, Math.round((bal.available - reserved98) * 100) / 100);
  const acctValid98 = ["bKash", "Nagad"].includes(method) ? /^01[3-9]\d{8}$/.test(num.replace(/[\s-]/g, "")) : /^\S{6,}$/.test(num.trim()); // i102 Binance id has no spaces // i101 exact-three
  async function requestPayout(): Promise<boolean> {
    if (sending98) return false;
    const amt = parseAmt102(amount); // i102 strict: "5abc" never parses as money
    if (!acctValid98) { toast(t("needAccount88"), "error"); return false; }
    if (!amt || amt < 5) { toast(t("needMin88"), "error"); return false; }
    if (amt > availLeft98) { toast(t("insufficient76"), "error"); return false; }
    const key98 = reqKey98 || (Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
    const local: PayoutDoc = { id: "local-" + key98, amount: amt, method, account: num.trim(), status: "requested", createdAt: new Date().toISOString(), reference: "PAY-" + key98.slice(-6).toUpperCase() };
    setSending98(true);
    try {
      if (user) {
        const r = await createPayoutDocIdempotent98(user.uid, key98,
          { amount: amt, method, account: num.trim(), reference: local.reference, });
        local.id = r.id;
        if (r.existed) { toast(t("dupPayout98")); setPayouts((ps) => ps.some((x) => x.id === r.id) ? ps : [local, ...ps]); }
        else { toast(t("payoutSent88")); setPayouts((ps) => [local, ...ps]); }
      } else { toast(t("payoutDemo88")); setPayouts((ps) => [local, ...ps]); }
      setAmount(""); setNum(""); setReqKey98("");
      return true;
    } catch { toast(t("payoutFail88"), "error"); return false; }
    finally { setSending98(false); }
  }
  // i117 root cause: a // comment here ate the toLocaleString(...)
  // call arguments, so amounts rendered raw function text. i103:
  // negative/NaN balance never renders -$ or $NaN.
  const fmt = (n: number) => "$" + (Number.isFinite(n) ? Math.max(0, n) : 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const amtNum = parseAmt102(amount); const amtBad102 = amount.trim() !== "" && amtNum === 0;
  const payoutValid = amtNum >= 5 && amtNum <= availLeft98 && acctValid98 && !sending98;
  const payoutShown = payouts103.filter((p) =>
    (!statusF || payoutStatus98(p.status) === (statusF === "requested" ? "pending" : statusF === "fail" ? "failed" : statusF)) &&
    (!q.trim() || (p.method + " " + mask88(p.account) + " " + p.status + " " + (p.reference || p.id)).toLowerCase().includes(q.trim().toLowerCase().replace(/\s+/g, " ")))); // i122 repeated spaces in history search never hide rows; i100 full account never searchable
  const campShown = rows.filter((r) =>
    (!statusF || (statusF === "paid" ? orderMoneyState98(r.status) === "paid"
      : statusF === "requested" ? isHeldOrder98(r.status) || orderMoneyState98(r.status) === "available"
      : statusF === "fail" ? orderMoneyState98(r.status) === "excluded"
      : normStatus98(r.status).includes(statusF))) &&
    (!q.trim() || (r.title + " " + r.status + " " + r.id).toLowerCase().includes(q.trim().toLowerCase().replace(/\s+/g, " ")))); // i122 repeated spaces in history search never hide rows
  const now118 = new Date(); // i118 this-month = payouts in current month, invalid dates never count
  const thisMonth118 = payouts103.reduce((n, p) => { const d = p.createdAt ? new Date(p.createdAt) : null;
    return d && !isNaN(+d) && d.getMonth() === now118.getMonth() && d.getFullYear() === now118.getFullYear()
      ? n + (Number.isFinite(p.amount) ? Math.max(0, p.amount) : 0) : n; }, 0);
  const heldRows118 = rows.filter((r) => isHeldOrder98(r.status));
  const stats118: [string, string, string, string][] = [
    ["wallet", user && !loaded98 ? "—" : fmt(availLeft98), t("availableBalance76"), t("ready96")],
    ["chart", user && !loaded98 ? "—" : fmt(bal.lifetime), t("totalEarned74"), t("capLife88")],
    ["clock", user && !loaded98 ? "—" : fmt(bal.held), t("pendingBal74"),
      t("heldAccrued97").replace("{held}", fmt(heldRows118.reduce((n, r) => n + r.amount, 0)))
        .replace("{acc}", fmt(heldRows118.reduce((n, r) => n + (r.rate && r.counted ? accruedFor(r.counted, r.rate, r.amount) : 0), 0)))],
    ["coin", user && !loaded98 ? "—" : fmt(thisMonth118), t("monthly74"), t("earn128")],
  ]; // i128 desktop 4 stats 355x148 // i121 extra payout summary card removed; stacked white cards only
  return (
    <DashShell title="" sub="">
      <div className="earn88-head earn117-head">
        <span className="earn88-headtxt">
          <h1>{t("earnings77")} <DemoBadge live={live} /></h1>
          <p>{live ? t("earnSubLive88") : t("earnSubDemo88")}</p>
        </span>
        <span className="earn88-actions earn128-actions earn139-actions">
          <button type="button" className="btn btn-purple earn128-request" onClick={() => { setReqKey98(Date.now().toString(36) + Math.random().toString(36).slice(2, 8)); setPayoutOpen(true); }}>{t("requestPayout76")}</button>
          <span className="earn88-export earn139-export"><StatementExport demo={!live} rows={[...rows.map((r) => ({ label: r.title, detail: r.status, amount: fmt(r.amount) })), ...payouts103.map((p) => ({ label: "Payout " + p.method + " " + mask88(p.account), detail: (p.reference || p.id) + " · " + p.status, amount: fmt(p.amount) }))]} /></span>
        </span>
      </div>
      {user && !loaded98 && <p className="load98-line" role="status">{t("loading98")}</p>}
      {loadErr98 && <p className="load98-err" role="alert">{t("loadErr98")} <button type="button" onClick={() => setReload98(reload98 + 1)}>{t("retry97")}</button></p>}
      <div className="earn128-cards earn118-cards earn119-cards earn120-cards earn121-cards">
        {stats118.map(([icon, value, label, cap]) => (
          <div className="earn118-card" key={label}>
            <span className="earn118-ico"><LineIcon name={icon} size={20} /></span>
            <span className="earn118-txt"><small>{label}</small><b>{value}</b><small>{cap}</small></span>
          </div>
        ))}
      </div>
      <div className="deep134-strip" aria-label={t("extra134")}>
        <span><small>{t("availableBalance76")}</small><b>{fmt(availLeft98)}</b></span>
        <span><small>{t("pendingBal74")}</small><b>{fmt(bal.held)}</b></span>
        <span><small>{t("paid74")}</small><b>{fmt(Math.max(0, bal.lifetime - bal.held - availLeft98))}</b></span>
        <span><small>{t("counted87")}</small><b>{rows.reduce((n, r) => n + (r.counted || 0), 0).toLocaleString("en-US")}</b></span>
      </div>
      <section className="deep140-card"><h3>Earnings ledger</h3>{rows.slice(0,5).map(r=><Link key={r.id} className="deep140-ledger" href={`/dashboard/orders/${encodeURIComponent(r.id)}`}><span><b>{r.title}</b><small>{(r.counted||0).toLocaleString("en-US")} views · ${r.rate||0}/1M · {r.status}</small></span><b>{fmt(r.amount)}</b></Link>)}{!rows.length&&<p>—</p>}<small>Clearance: counted views → pending → available → paid</small></section>
      <section className="earn118-withdraw-card" aria-label={t("requestPayout76")}>
        <span className="earn118-txt"><b>{t("requestPayout76")}</b>
          <small>{t("minMax76")}{fmt(availLeft98)} · bKash · Nagad · Binance</small>
          {reserved98 > 0 && <small>{t("reserved98").replace("{amt}", fmt(reserved98)).replace("{left}", fmt(availLeft98))}</small>}
          <small>{user && !loaded98 ? "" : availLeft98 >= 5 ? t("ready96") : t("needMore96").replace("{need}", fmt(Math.max(0, 5 - availLeft98)))}</small></span>
        <button type="button" className="btn btn-purple earn118-withdraw" onClick={() => { setReqKey98(Date.now().toString(36) + Math.random().toString(36).slice(2, 8)); setPayoutOpen(true); }}><LineIcon name="wallet" size={18} />{t("requestPayout76")}</button>
      </section>
      {/* i130 Monthly Earnings chart permanently removed by owner; stat boxes stay */}
      <div className="earn88-tabs">
        <SegTabs74 label={t("earningsPayouts74")} value={tab} onChange={setTab} tabs={[
          { id: "payouts", label: t("payouts74"), icon: "coin", count: payouts103.length }, /* i105 tab count deduped like list */
          { id: "campaigns", label: t("campaigns"), icon: "briefcase", count: rows.length },
        ]} />
      </div>
      <section className="card74 earn88-history">
        <div className="earn88-filter earn122-controls earn123-controls earn124-controls earn125-controls earn126-controls">
          <Search74 value={q} onChange={setQ} placeholder={t("searchEarn88")} label={t("searchEarn88")} />
          <span className="earn88-status"><Drop76 label={t("status74")} value={statusF} onChange={setStatusF} options={[
            { value: "", label: `${t("all74")} · ${t("status74")}` },
            { value: "paid", label: t("paid74") },
            { value: "requested", label: t("pending74") },
            ...(tab === "campaigns" ? [{ value: "progress", label: t("st87_inProgress") }, { value: "proof", label: t("st87_proofSubmitted") }] : []), // i100: order-only filters hid every payout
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
                      <button type="button" className="btn btn-ghost earn97-mini" onClick={async () => {
                        if (p.amount > availLeft98) { toast(t("insufficient76"), "error"); return; } // i99: retry cannot reserve more than available
                        if (user && !p.id.startsWith("local-") && !p.id.startsWith("demo-")) {
                          try { await updatePayoutStatus98(p.id, "requested"); } catch { toast(t("payoutFail88"), "error"); return; } }
                        setPayouts(payouts.map((x) => x.id === p.id ? { ...x, status: "requested" } : x)); }}>{t("retry97")}</button>
                      <Link href="/dashboard/support">{t("reportMissing97")}</Link></span>
                  : <span className={badgeCls(p.status)}>{p.status}</span>}
                <button type="button" className="btn btn-ghost earn97-mini" onClick={() => {
                  const txt = `Bhuiyan payout receipt\nReference: ${p.reference || p.id}\nAmount: ${fmt(p.amount)}\nMethod: ${p.method} ${mask88(p.account)}\nDate: ${fmtDate88(p.createdAt)}\nStatus: ${p.status}`;
                  const a = document.createElement("a");
                  a.href = URL.createObjectURL(new Blob([txt], { type: "text/plain" }));
                  a.download = `bhuiyan-receipt-${String(p.reference || p.id).replace(/[^a-z0-9_-]+/gi, "-")}.txt`; a.click(); // i118 receipt click was eaten by comment, download never fired
                  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
                }}>{t("receipt97")}</button>
              </div>))
            : <span className="earn88-empty"><Empty74 icon="coin" title={t("noPayouts74")} sub={t("noPayoutsSub74")} /></span>)
          : (campShown.length
            ? campShown.map((r) => (
              <div className="row74 earn88-row" key={r.id}>
                <span className="earn88-main">
                  <Link className="earn88-title" href={`/dashboard/orders/${encodeURIComponent(r.id)}`}>{r.title}</Link>
                  <small>{r.id}{r.rate ? ` · $${r.rate} ${t("perMillion")}` : ""}{r.counted ? ` · ${r.counted.toLocaleString("en-US")} ${t("counted87")}` : ""}{r.date ? ` · ${fmtDate88(r.date) === "—" ? r.date : fmtDate88(r.date)}` : ""}</small>
                </span>
                <span className={badgeCls(r.status)}>{r.status}</span>
                <b className="earn88-amt">{fmt(r.amount)}</b>
              </div>))
            : <span className="earn88-empty"><Empty74 icon="wallet" title={t("noRows74")} /></span>)}
      </section>
      <Modal76 open={payoutOpen} onClose={() => setPayoutOpen(false)} title={t("requestPayout76")}
        sub={`${t("minMax76")}${fmt(availLeft98)} · ${t("dollarNote76")}`}
        footer={<>
          <button type="button" className="btn btn-ghost btn74" onClick={() => setPayoutOpen(false)}>{t("cancel76")}</button>
          <button type="button" className="btn btn-purple btn74" disabled={!payoutValid}
            onClick={async () => { if (await requestPayout()) setPayoutOpen(false); }}>
            <LineIcon name="wallet" size={17} />{sending98 ? t("sending98") : t("submitRequest76")}</button>
        </>}>
        <div className="payout76-bal"><LineIcon name="wallet" size={28} />
          <span><small style={{ color: "#64748b" }}>{t("availableBalance76")}</small><b>{fmt(availLeft98)}</b></span></div>
        {amtNum > availLeft98 && (
          <div className="payout76-alert" role="alert"><LineIcon name="help" size={19} />{t("insufficient76")}</div>)}
        <div className="form76">
          <div style={{ marginBottom: 4 }}><PayoutPicker75 value={method} onChange={setMethod} label={t("preferred75")} cols={3} /></div>
          <div className="pf73-field"><label className="pf73-lbl" htmlFor="payout-acct">{method} {t("accountNumber73")}</label>
              <input id="payout-acct" className="pf73-input" value={num} onChange={(e) => setNum(e.target.value)}
                placeholder={method === "Binance" ? "Binance UID / wallet" : "01XXXXXXXXX"} /></div>
          <div className="pf73-field"><label className="pf73-lbl" htmlFor="payout-amt">{t("requestPayout76")} ($)</label>
            <input id="payout-amt" className="pf73-input" type="number" min={5} max={availLeft98} autoFocus
              value={amount} inputMode="decimal" onChange={(e) => setAmount(e.target.value)} aria-label="Payout amount in US dollars" />
            {amtBad102 && <small className="pf73-help earn102-bad" role="alert">{t("amountBad102")}</small>}
            <small className="pf73-help">{t("minMax76")}{fmt(availLeft98)}</small>{availLeft98 >= 5 && <button type="button" className="btn btn-ghost earn101-max" onClick={() => setAmount(String(availLeft98))}>{t("useMax101")}</button>}</div>
          <p className="earn88-terms">{t("terms88")}</p>
          {demo && !user && <p className="earn88-terms">{t("payoutDemo88")}</p>}
        </div>
      </Modal76>
    </DashShell>
  );
}
