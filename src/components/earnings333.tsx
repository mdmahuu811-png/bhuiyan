"use client";
// Iteration 150 Round-2 adversarial earnings: failed retry = NEW payout
// request (fresh idempotency key), unknown-status money held, deficit
// line, uid-scoped destination, holder required, truthful existed.
// i149 kept: paidTotal149 reasonCounting149 formula149 earn149-timeline
// confirmPayout149, one ledger (availGrossC - reserved98 - paidC),
// no chart/CSV/filter, no invented minimum/fee/ETA.
// stale-vs-zero: error is not empty. tab count deduped. non-string live row guarded. invalid date never renders raw. negative/NaN balance never renders. NaN payout never poisons balance. Binance id has no spaces. receipt click was eaten by comment (i118) — download fires. root cause: a // comment ate fmt args (i117).
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { DashShell } from "@/components/dash";
import { demoOrders } from "@/lib/data";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { fetchMyOrders98, createPayoutDocIdempotent98, payoutStatus98, fetchMyPayouts98, normStatus98, syncPayoutWallet177, centsOf250, orderMoneyState311, payoutPaidCents322, payoutRemainingCents322, payoutHeldCents322, type PayoutDoc } from "@/lib/store";
import { loadWallet150, persistWallet150, ready150, validDest150, normDest150, mask150, group150, parseAmt150, emptyWallet150, type Wallet150 } from "@/lib/wallet150";
import { LineIcon } from "@/components/line-icon";
import { SegTabs74, Empty74 } from "@/components/ajgubi74";
import { PayoutPicker75, PayLogo75, PAY75 } from "@/components/pay75";
import { Modal76 } from "@/components/inner76";
import { toast } from "@/components/widgets";

const demoPayouts: PayoutDoc[] = [
  { id: "demo-p1", amount: 25, method: "bKash", account: "01712345123", status: "paid (demo)", createdAt: "2026-12-10", reference: "PAY-DEMO-1003" },
];
const mask88 = (a: string) => { const s = (a || "").replace(/\s/g, ""); return s.length <= 3 ? "•••" : "•••" + s.slice(-3); };
const parseAmt102 = parseAmt150; // i150 Math.round cents, never floor
const cents = (n: number) => Math.round((Number.isFinite(n) ? Math.max(0, n) : 0) * 100);
type Camp149 = { id: string; title: string; status: string; amount: number; amountCents?: number; rate?: number; counted?: number; date?: string; capCents311?: number };
type State149 = "checking" | "pending" | "available" | "excluded" | "disputed" | "unknown"; // i152 unknown never inflates Pending
const campState149 = (status: string): State149 => orderMoneyState311(status || ""); // i311 ONE shared classifier
const formula149 = (r: Camp149) => (r.rate && r.counted ? Math.round((r.counted / 1e6) * r.rate * 100) / 100 : null);
const demoRows = (): Camp149[] => demoOrders.map((o) => ({ id: o.id, title: o.title, status: o.status, amount: o.amount, rate: o.ratePerMillion, counted: o.countedViews, date: undefined }));
const freshKey150 = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);

export function EarningsView333({ embedded333 = false }: { embedded333?: boolean } = {}) { // i333 Payment Overview (Earnings merged)
  const { user, loading } = useAuth(); const { t, lang } = useLang();
  const uid = user?.uid || null;
  const [method, setMethod] = useState("bKash");
  const [saved149, setSaved149] = useState<Wallet150>(emptyWallet150);
  const [demoNum, setDemoNum] = useState("");
  const [amount, setAmount] = useState("");
  const [payoutOpen, setPayoutOpen] = useState(false); const [step149, setStep149] = useState<"form" | "confirm" | "done">("form");
  const [howOpen, setHowOpen] = useState(false); const [lastRef, setLastRef] = useState("");
  const [retryPartial151, setRetryPartial151] = useState(0); // failed amount above Available
  const [live, setLive] = useState(false);
  const [rows, setRows] = useState<Camp149[]>([]); // i311 demo seeded only for guest/demo below
  const [payouts, setPayouts] = useState<PayoutDoc[]>([]);
  const [tab, setTab] = useState("payouts");
  const [loaded98, setLoaded98] = useState(false); const [loadErr98, setLoadErr98] = useState(false); const [reload98, setReload98] = useState(0);
  const [truncated150, setTruncated150] = useState(false);
  const [showAll150, setShowAll150] = useState(false);
  const [sending98, setSending98] = useState(false); const [payoutErr397, setPayoutErr397] = useState(""); const [reqKey98, setReqKey98] = useState(""); // i397 toast is no-op: modal must show failure inline const [reqKey98, setReqKey98] = useState("");
  const attemptRef311 = useRef<{ key: string; payload: Record<string, unknown> } | null>(null); // i311 verbatim retry
  const prevUid150 = useRef<string | null | undefined>(undefined);
  // Destination read: uid-scoped, normalised + validated on read.
  useEffect(() => { if (!loading) setSaved149(loadWallet150(uid)); }, [uid, loading, payoutOpen]);
  // i177 new device: account payout methods arrive here too, not only
  // after a Payment Methods visit (Fiverr/Binance account-level destination).
  useEffect(() => {
    if (loading || !uid) return;
    let alive = true;
    syncPayoutWallet177(uid, loadWallet150(uid)).then((merged) => {
      if (!alive) return; persistWallet150(uid, merged); setSaved149(merged);
    }).catch(() => { /* device copy already shown; Wallet visit retries */ });
    return () => { alive = false; };
  }, [uid, loading]);
  useEffect(() => { // i152 Wallet change in another tab reaches Earnings
    const onStorage = () => { if (!loading) setSaved149(loadWallet150(uid)); };
    window.addEventListener("storage", onStorage); window.addEventListener("focus", onStorage);
    return () => { window.removeEventListener("storage", onStorage); window.removeEventListener("focus", onStorage); };
  }, [uid, loading]);
  const uidRef152 = useRef<string | null>(null); uidRef152.current = uid;
  useEffect(() => {
    if (loading) return;
    if (!user) { setRows(demoRows()); setPayouts(demoPayouts); } // i311 demo only guest
    if (prevUid150.current !== undefined && prevUid150.current !== uid) {
      // Sign-out / account switch: money state never carries over.
      setRows(uid ? [] : demoRows()); setPayouts(uid ? [] : demoPayouts); setLive(false); attemptRef311.current = null;
      setLoaded98(false); setLoadErr98(false); setAmount(""); setReqKey98("");
      setPayoutOpen(false); setDemoNum(""); setTruncated150(false); setTab("payouts"); setLastRef(""); setRetryPartial151(0); setSending98(false); setShowAll150(false);
    }
    prevUid150.current = uid;
    if (!user) return;
    let alive106 = true;
    setLoaded98(false); setLoadErr98(false);
    Promise.all([fetchMyOrders98(user.uid), fetchMyPayouts98(user.uid)]).then(([o, p]) => {
      if (!alive106) return;
      setLoaded98(true);
      if (!o.ok || !p.ok) { setLoadErr98(true); setLive(false); return; }
      setLive(true); setTruncated150(!!o.truncated || !!p.truncated);
      setRows(o.items.filter((x) => x.creatorUid === user.uid) // i152 creator-only: brand/creator-less orders are not earnings
        .map((x) => ({
          id: String(x.id || ""), title: typeof x.title === "string" ? x.title : "Iftopia",
          status: typeof x.status === "string" ? x.status : "", amount: Number.isFinite(x.amount) ? Math.max(0, x.amount) : 0, amountCents: x.amountCents,
          rate: Number.isFinite(x.ratePerMillion) ? Math.max(0, x.ratePerMillion as number) : undefined,
          counted: Number.isFinite(x.countedViews) ? Math.max(0, x.countedViews as number) : undefined,
          date: typeof x.deliveryDate === "string" ? x.deliveryDate : undefined, capCents311: x.capCents309 }))
        .sort((a, b) => String(b.date || "").localeCompare(String(a.date || ""))));
      setPayouts(p.items);
    });
    return () => { alive106 = false; };
  }, [user, uid, loading, reload98]);

  const payouts103 = payouts.filter((p) => !user || !(p.id.startsWith("demo-") || /demo/i.test(p.status || ""))) // i348 demo paid never in real totals
    .filter((p, i, arr) => arr.findIndex((x) => x.id === p.id) === i)
    .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
  const sumC = (list: number[]) => list.reduce((a, b) => a + b, 0);
  const displayAmt152 = (r: Camp149) => campState149(r.status) === "checking"
    ? (!r.counted ? 0 : Math.min(formula149(r) ?? r.amount, r.capCents311 ? r.capCents311 / 100 : Math.max(0, r.amount))) : r.amount; // i312 unknown cap: estimate never above saved amount
  const rowC250 = (r: Camp149) => centsOf250(r); const payC250 = (p: PayoutDoc) => centsOf250(p);
  const checkingC = sumC(rows.filter((r) => campState149(r.status) === "checking").map((r) => cents(displayAmt152(r))));
  const disputedC = sumC(rows.filter((r) => campState149(r.status) === "disputed").map(rowC250));
  const pendingOkC = sumC(rows.filter((r) => campState149(r.status) === "pending").map(rowC250));
  const availGrossC = sumC(rows.filter((r) => campState149(r.status) === "available").map(rowC250));
  // Unknown-status payout money is HELD in reserved, never free again.
  const reserved98 = sumC(payouts103.filter((p) => ["pending", "unknown"].includes(payoutStatus98(p.status))).map(payoutRemainingCents322)); // i322 partial sent part is paid, not reserved
  const unknownHeld247 = sumC(payouts103.filter((p) => payoutStatus98(p.status) === "unknown").map(payC250)); // i247 unknown money visible aggregate, not silently lumped
  const unknownOrder267 = sumC(rows.filter((r) => campState149(r.status) === "unknown").map(rowC250)); // i267 unknown-status order money visible, never hidden or counted as earnings
  const paidC = sumC(payouts103.map(payoutPaidCents322)); // i322 includes partials + failed-partial sent part (never re-available)
  const availLeft98 = Math.max(0, availGrossC - reserved98 - paidC) / 100; // paid never re-available
  const deficit150 = reserved98 + paidC > availGrossC;
  const pendingC = checkingC + pendingOkC;
  const totalC361 = availGrossC + pendingC; // i348 total = Available gross + Pending (checking+approved), paid/reserved never double-counted
  const fmt = (n: number) => "$" + (Number.isFinite(n) ? Math.max(0, n) : 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmtC = (c: number) => fmt(c / 100);
  const fmtDate88 = (iso?: string) => {
    if (!iso) return "—"; const d = new Date(iso); if (isNaN(+d)) return "—";
    const loc = lang === "bn" ? "bn-BD" : lang === "hi" ? "hi-IN" : lang === "ne" ? "ne-NP" : "en-GB";
    return d.toLocaleDateString(loc, { day: "numeric", month: "short", year: "numeric" });
  };
  const readyMethods = PAY75.filter((m) => ready150(m, saved149));
  const num = user ? normDest150(method, saved149.nums[method] || "") : normDest150(method, demoNum);
  const holder = user && typeof saved149.holders[method] === "string" ? saved149.holders[method] : "";
  const acctValid98 = user ? ready150(method, saved149)
    : validDest150(method, num);
  const showMoney152 = !loading && (!user || (loaded98 && !loadErr98));
  const amtNum = parseAmt102(amount); const amtBad102 = amount.trim() !== "" && amtNum === 0;
  const payoutValid = amtNum > 0 && amtNum <= availLeft98 && acctValid98 && !sending98 && showMoney152 && !truncated150; // i152 partial/stale ledger is not spendable
  // Failed alert only when no newer requested/paid exists after latest failed.
  const latestFailedIdx = payouts103.findIndex((p) => payoutStatus98(p.status) === "failed");
  const failedAlert150 = latestFailedIdx >= 0 &&
    !payouts103.slice(0, latestFailedIdx).some((p) => ["pending", "paid"].includes(payoutStatus98(p.status)));
  const showMoney = showMoney152;
  const visiblePayouts = showAll150 ? payouts103 : payouts103.slice(0, 20);
  const visibleRows = showAll150 ? rows : rows.slice(0, 20);

  const [doneInfo152, setDoneInfo152] = useState("");
  async function requestPayout(): Promise<boolean> {
    if (sending98 || !payoutValid) return false;
    const submitUid152 = uid; // i152 completion never lands in another account
    const key98 = attemptRef311.current?.key || reqKey98 || freshKey150(); // i311 per-open reqKey is the idempotency key
    const local: PayoutDoc = { id: "local-" + key98, amount: amtNum, method, account: num,
      holderName: method === "Binance" ? undefined : holder || undefined,
      status: "requested", createdAt: new Date().toISOString(), reference: "PAY-" + key98.replace(/[^a-z0-9]/gi, "").slice(-6).toUpperCase() }; // i311 reference derived from key
    setSending98(true);
    try {
      if (user && attemptRef311.current
        && attemptRef311.current.payload.amountCents === cents(amtNum)
        && attemptRef311.current.payload.method === method
        && attemptRef311.current.payload.account === num) { // i311 pass2 edited form = new attempt, never verbatim old amount
        // i311 retry in same modal session: same key + payload verbatim,
        // no re-derivation from account/gross/held, no random reference.
        const r = await createPayoutDocIdempotent98(user.uid, attemptRef311.current.key, attemptRef311.current.payload);
        if (uidRef152.current !== submitUid152) return false; // overnight-local payout completion never lands in next account (server payout for A stands)
        local.id = r.id;
        if (r.existed && r.doc) { setPayouts((ps) => [r.doc as PayoutDoc, ...ps.filter((x) => x.id !== r.id)]); setLastRef(r.doc.reference || local.reference || ""); }
        else { setPayouts((ps) => ps.some((x) => x.id === r.id) ? ps : [local, ...ps]); setLastRef(local.reference || ""); }
      } else if (user) {
        attemptRef311.current = null;
        // i152 reconcile against fresh server ledger before creating:
        // another tab/device request must shrink Available first.
        const [o2, p2] = await Promise.all([fetchMyOrders98(user.uid), fetchMyPayouts98(user.uid)]);
        if (uidRef152.current !== submitUid152) return false;
        if (!o2.ok || !p2.ok || o2.truncated || p2.truncated) { setPayoutErr397(t("loadErr98")); setReload98((n) => n + 1); return false; }
        const gross2 = o2.items.filter((x) => x.creatorUid === user.uid && campState149(String(x.status || "")) === "available")
          .reduce((a, x) => a + centsOf250(x), 0);
        const held2 = p2.items.reduce((a, p) => a + payoutHeldCents322(p), 0); // i322 failed-partial holds sent part
        if (amtNum > Math.max(0, gross2 - held2) / 100) { setPayoutErr397(t("insufficient76")); setReload98((n) => n + 1); return false; }
        setPayouts(p2.items);
        // i311 key = per-open reqKey only (account never in doc id);
        // payload persisted verbatim for retry.
        const payload311 = { amountCents: cents(amtNum), grossCents234: gross2, heldCents234: held2, method, account: num, reference: local.reference,
            ...(local.holderName ? { holderName: local.holderName } : {}) };
        attemptRef311.current = { key: key98, payload: payload311 };
        const r = await createPayoutDocIdempotent98(user.uid, key98, payload311);
        if (uidRef152.current !== submitUid152) return false; // overnight-local payout completion never lands in next account (server payout for A stands)
        if (r.existed && r.doc) {
          // Truthful: show the server doc, toast, fresh key for next time.
          setPayouts((ps) => [r.doc as PayoutDoc, ...ps.filter((x) => x.id !== r.id)]);
          setLastRef(r.doc.reference || r.id.slice(0, 8));
          setDoneInfo152(`${fmt(r.doc.amount)} · ${r.doc.method} · ${t(payoutStatus98(r.doc.status)==="paid" ? "statusPaid149" : payoutStatus98(r.doc.status)==="failed" ? "statusFailed149" : payoutStatus98(r.doc.status)==="unknown" ? "checkSupport149" : "statusProcessing149")}`); toast(t("existed150"));
        } else {
          local.id = r.id;
          setPayouts((ps) => ps.some((x) => x.id === r.id) ? ps : [local, ...ps]);
          setLastRef(local.reference || "");
        }
      } else { setPayouts((ps) => [local, ...ps]); setLastRef(local.reference || ""); setDoneInfo152(t("demoNote152")); }
      setAmount(""); setReqKey98(freshKey150()); attemptRef311.current = null; // i311 success clears attempt
      return true;
    } catch { // i152 ambiguous failure: reconcile list, never assume nothing was created
      if (user && uidRef152.current === submitUid152) fetchMyPayouts98(user.uid).then((p) => { if (p.ok && uidRef152.current === submitUid152) setPayouts(p.items); }).catch(() => {});
      if (uidRef152.current === submitUid152) setPayoutErr397(t("payoutFail88")); return false; } // overnight-local payout error never shown to next account
    finally { if (uidRef152.current === submitUid152) setSending98(false); }
  }
  function openPayout(prefill?: { amount: number }) {
    attemptRef311.current = null; setPayoutErr397(""); // i311 new modal session, new attempt
    setReqKey98(freshKey150()); // every open = fresh idempotency key
    const fresh152 = loadWallet150(uid); setSaved149(fresh152); setDoneInfo152(""); // i152 never choose from stale wallet
    const readyFresh152 = PAY75.filter((m) => ready150(m, fresh152));
    const m151 = fresh152.def && ready150(fresh152.def, fresh152) ? fresh152.def
      : readyFresh152.length ? readyFresh152[0] : method;
    setMethod(m151);
    // i151 demo: reuse the destination saved in Payment Methods instead of re-typing.
    if (!user && ready150(m151, fresh152)) setDemoNum(fresh152.nums[m151] || "");
    // i151 retry above Available: say so, never silently shrink the amount.
    setRetryPartial151(prefill && prefill.amount > availLeft98 ? prefill.amount : 0);
    if (prefill) setAmount(String(Math.min(prefill.amount, availLeft98)));
    setStep149("form"); setPayoutOpen(true);
  }
  const payoutDeep194 = useRef(false);
  useEffect(() => { // i194 wallet Request Payout deep-link
    if (payoutDeep194.current || loading) return;
    try { if (new URLSearchParams(window.location.search).get("payout") === "1") { payoutDeep194.current = true; openPayout(); } } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);
  const reasonKey = (r: Camp149) => {
    const v = normStatus98(r.status || ""); const st = campState149(r.status);
    if (st === "unknown") return "checkSupport149";
    if (st === "excluded") return "reasonExcluded149";
    if (st === "disputed") return "reasonDisputed150";
    if (st === "pending") return "reasonApproved149";
    if (st === "available") return v === "paid" || v.includes("sent") ? "reasonPaidOrder150" : "reasonAvailable149";
    if (v.includes("revision")) return "reasonRevision149";
    if (v.includes("proof")) return "reasonProof149";
    return "reasonCounting149";
  };
  const chip = (label: string, cls: string) => <span className={`badge ${cls}`}>{label}</span>;
  const timeline = (p: PayoutDoc) => {
    const st = payoutStatus98(p.status); const v = normStatus98(p.status);
    if (st === "failed") return <span className="earn149-timeline"><span className="on"><i /> {t("statusRequested149")}</span><em>—</em><span className="fail"><i /> {t("statusFailed149")}</span></span>;
    if (st === "unknown") return <span className="earn149-timeline"><span className="cur"><i /> {t("checkSupport149")}</span></span>;
    const processing = ["processing", "in progress", "approved", "scheduled"].includes(v);
    return <span className="earn149-timeline">
      <span className="on"><i /> {t("statusRequested149")}</span><em>—</em>
      <span className={st === "paid" ? "on" : processing ? "cur" : ""}><i /> {t("statusProcessing149")}</span><em>—</em>
      <span className={st === "paid" ? "on" : ""}><i /> {t("statusPaid149")}</span></span>;
  };
  const countedTotal330 = rows.reduce((a, r) => a + (r.counted || 0), 0); // i330 metrics behind money
  const stats118: [string, string, string, string][] = [
    ["wallet", showMoney ? fmt(availLeft98) : "—", t("availableBalance76"), ""],
    ["clock", showMoney ? fmtC(pendingC) : "—", t("pendingBal74"), ""],
    ["dollar", showMoney ? fmtC(paidC) : "—", t("paidTotal149"), ""],
  ];
  const body333 = (
     <div className="earn148-simple">
      {!embedded333 && <div className="earn88-head earn117-head earn147-simple">
        <span className="earn88-headtxt">
        </span>
      </div>}
      {loadErr98 && <p className="load98-err" role="alert">{t("loadErr98")} <button type="button" onClick={() => setReload98(reload98 + 1)}>{t("retry97")}</button></p>}
      {showMoney && failedAlert150 && <div className="earn149-alert" role="alert"><span>{t("statusFailed149")} · {t("returned149")}</span>
        {tab !== "payouts" && <button type="button" className="btn btn-ghost btn74" onClick={() => setTab("payouts")}>{t("viewPayouts149")}</button>}</div>}
      {showMoney && deficit150 && <div className="earn149-alert" role="alert"><span>{t("deficit150")}</span></div>}
      {/* Exactly one Request / one wallet CTA in every state. */}
      {/* i181  Earnings boxes like My Work stat boxes
          (separate white cards, icon tile, big value, label) — not one
          joined strip. Request stays inside Available, pinned bottom. */}
            <div className="stats74 earn181-stats">
        {stats118.map(([icon, value, label, sub], i) => (
          <div className={`stat74 earn181-card${i === 0 ? " earn150-available" : ""}`} key={label}>
            <span className="earn181-top">
              <span className={`stat74-tile ${["mint", "cream", "lav", "lime"][i % 4]}`}><LineIcon name={icon} size={24} /></span>
              <span className="stat74-txt earn181-txt"><b>{value}</b><small>{label}</small></span>
            </span>
            {sub && <span className="earn149-subline earn181-sub">{sub}</span>}
            {/* i194  no Request Payout inside the Available box; request lives in Payment Overview (deep-link opens this modal) */}
          </div>
        ))}
      </div>
      {/* i337 owner: cash-out core always visible — Available amount +
          Request Payout in every state; disabled only at $0 available.
          No method yet: button goes to Methods to add bKash/Nagad/Binance. */}
      {/* i348 owner: balance hero first on mobile, reason always
          visible; button always responds (toast explains $0) */}
      <div className="e153-next pay348-balance">
        <span className="pay348-balmain"><small>{t("availableBalance76")}</small><b>{showMoney ? fmt(availLeft98) : "—"}</b>
          {(!showMoney || availLeft98 <= 0) && <small id="pay401-why" tabIndex={-1} className="pay348-why" role="status">{t("requestReason150")}</small>}
          {availLeft98 > 0 && user && !readyMethods.length && <small className="pay348-why" role="status">{t("vaultEmpty150")}</small>}
        </span>
        {availLeft98 > 0 && user && !readyMethods.length
          ? <Link className="btn btn-purple btn74 pay348-req" href="/dashboard/payment?view=methods">{t("requestPayout76")}</Link>
          : <button type="button" className="btn btn-purple btn74 pay348-req" aria-disabled={!showMoney || availLeft98 <= 0}
              onClick={() => { if (!showMoney || availLeft98 <= 0) { const el = document.getElementById("pay401-why"); el?.scrollIntoView({ block: "nearest", behavior: "smooth" }); el?.focus({ preventScroll: true }); } else openPayout(); }}>{t("requestPayout76")}</button>}
      </div>
      {/* i338 owner: methods row removed from Overview; Methods tab remains */}
      {/* i264 unknown money never hidden behind other states */}{showMoney && (reserved98 > 0 || checkingC > 0 || disputedC > 0 || unknownHeld247 > 0 || unknownOrder267 > 0) && <p className="earn149-total">{reserved98 > 0 && <> · {t("requestedHeld152")} {fmtC(reserved98)}</>}{unknownHeld247 > 0 && <> · {t("unknownHeld247").replace("{a}", fmtC(unknownHeld247))}</>}{unknownOrder267 > 0 && <> · {t("unknownOrder267").replace("{a}", fmtC(unknownOrder267))}</>}
        {checkingC > 0 && <> · {t("checkingNotInTotal151").replace("{a}", fmtC(checkingC))}</>}
        {disputedC > 0 && <> · {t("disputedNotInTotal152").replace("{a}", fmtC(disputedC))}</>}</p>}
      {showMoney && truncated150 && <p className="earn149-reason">{t("truncated150")}</p>}
      <div className="earn88-tabs e156-tabs">
        <SegTabs74 label={t("earningsPayouts74")} value={tab} onChange={(v) => { setTab(v); setShowAll150(false); }} tabs={[
          { id: "payouts", label: t("payouts74"), icon: "dollar", count: showMoney ? payouts103.length : undefined },
          { id: "campaigns", label: t("campaigns"), icon: "briefcase", count: showMoney ? rows.length : undefined },
        ]} />
      </div>
      <section className="card74 earn88-history">
        {!showMoney ? <p className="load98-line" role="status">{loadErr98 ? t("loadErr98") : t("loadingEarn156")}</p>
        : tab === "payouts"
          ? (payouts103.length ? <>
            {visiblePayouts.map((p) => {
              const st = payoutStatus98(p.status);
              const known152 = (PAY75 as readonly string[]).includes(p.method);
              const pMethod = known152 ? p.method : "bKash";
              return (
              <div className="row74 earn88-row" key={p.id}>
                {known152 ? <PayLogo75 method={pMethod} w={64} h={32} /> : <LineIcon name="wallet" size={30} />}
                <span className="earn88-main"><b>{fmtC(centsOf250(p))} → {p.method} {known152 ? mask150(pMethod, p.account) : mask88(p.account)}</b>
                  <small>{fmtDate88(p.createdAt)} · {t("ref88")} {p.reference || p.id.slice(0, 8)}{p.holderName ? ` · ${p.holderName}` : ""}</small>
                  {timeline(p)}
</span>
                {st === "failed"
                  ? <span className="earn97-failed">
                      <button type="button" className="btn btn-ghost earn97-mini" disabled={availLeft98 <= 0}
                        onClick={() => openPayout({ amount: centsOf250(p) / 100 })}>{t("retryPayout150")}</button>
                      <Link href="/dashboard/support">{t("reportMissing97")}</Link></span>
                  : null}
                {st === "paid" && <button type="button" className="btn btn-ghost earn97-mini" onClick={() => {
                  const txt = `${user ? "" : `${t("demoNoPayment")}\n`}Iftopia ${t("receipt97")}\n${t("ref88")}: ${p.reference || p.id}\n${t("amount149")}: ${fmtC(centsOf250(p))}\n${t("paymentMethod")}: ${p.method} ${known152 ? mask150(pMethod, p.account) : mask88(p.account)}${p.holderName ? `\n${t("holder149")}: ${p.holderName}` : ""}\n${t("requestedDate150")}: ${fmtDate88(p.createdAt)}\n${t("status74")}: ${t("statusPaid149")}`; // batch: receipt body localised, existing keys only
                  const a = document.createElement("a");
                  a.href = URL.createObjectURL(new Blob([txt], { type: "text/plain" }));
                  a.download = `iftopia-receipt-${String(p.reference || p.id).replace(/[^a-z0-9_-]+/gi, "-")}.txt`; a.click();
                  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
                }}>{t("receipt97")}</button>}
              </div>); })}
            {payouts103.length > 20 && !showAll150 &&
              <button type="button" className="btn btn-ghost btn74" onClick={() => setShowAll150(true)}>{t("showMore150")} ({payouts103.length - 20})</button>}
            </>
            : <span className="earn88-empty"><Empty74 icon="dollar" title={t("noPayouts149")} cta={t("browse149")} href="/dashboard/campaigns" /></span>)
          : (rows.length ? <>
            {visibleRows.map((r) => {
              const st = campState149(r.status); const f = formula149(r);
              const displayAmt = displayAmt152(r);
              const adjusted = f !== null && st !== "checking" && Math.abs(f - r.amount) > 0.005;
              return (
              <div className="row74 earn88-row" key={r.id} style={st === "excluded" ? { opacity: 0.55 } : undefined}>
                <span className="earn88-main">
                  <Link className="earn88-title" href={`/dashboard/orders/${encodeURIComponent(r.id)}`}>{r.title}</Link>
                  <small>{f !== null && r.counted && r.rate
                    ? `${r.counted.toLocaleString("en-US")} ${t("counted87")} × $${r.rate} ${t("perMillion")} = ${fmt(f)}`
                    : t("viewsNotCounted149")}{r.date && fmtDate88(r.date) !== "—" ? ` · ${fmtDate88(r.date)}` : ""}</small>
                </span>
                {chip(st === "checking" ? t("checkingChip150") : st === "pending" ? t("pendingBal74")
                    : st === "available" ? (["paid", "payment sent", "payout sent"].includes(normStatus98(r.status)) ? t("statusPaid149") : t("availableBalance76"))
                    : st === "disputed" ? t("chipDisputed151") : st === "unknown" ? t("checkSupport149") : t("chipExcluded151"),
                  st === "available" ? "green" : st === "excluded" || st === "unknown" ? "gray" : "amber")}
                <b className="earn88-amt">{fmt(displayAmt)}</b>
              </div>); })}
            {rows.length > 20 && !showAll150 &&
              <button type="button" className="btn btn-ghost btn74" onClick={() => setShowAll150(true)}>{t("showMore150")} ({rows.length - 20})</button>}
            </>
            : <span className="earn88-empty"><Empty74 icon="wallet" title={t("noCamp149")} cta={t("browse149")} href="/dashboard/campaigns" /></span>)}
      </section>


      <Modal76 open={payoutOpen} onClose={() => { if (!sending98) setPayoutOpen(false); }}
        title={step149 === "confirm" ? t("confirmPayout149") : step149 === "done" ? t("payoutRequested149") : t("requestPayout76")}
        footer={step149 === "done" ? <>
          <button type="button" className="btn btn-ghost btn74" onClick={() => setPayoutOpen(false)}>{t("close151")}</button>
          <button type="button" className="btn btn-purple btn74" onClick={() => { setPayoutOpen(false); setTab("payouts"); }}>{t("viewPayouts149")}</button>
        </> : step149 === "confirm" ? <>
          <button type="button" className="btn btn-ghost btn74" disabled={sending98} onClick={() => setStep149("form")}>{t("back149")}</button>
          <button type="button" className="btn btn-purple btn74" disabled={!payoutValid}
            onClick={async () => { if (await requestPayout()) setStep149("done"); }}>
            <LineIcon name="wallet" size={17} />{sending98 ? t("sending98") : t("confirmRequest149")}</button>
        </> : <>
          <button type="button" className="btn btn-ghost btn74" onClick={() => setPayoutOpen(false)}>{t("cancel149")}</button>
          <button type="button" className="btn btn-purple btn74" disabled={!payoutValid} onClick={() => { const fresh333 = loadWallet150(uid); setSaved149(fresh333); setStep149("confirm"); }}>{t("continue149")} // i333 confirm re-reads saved destination/default fresh</button>
        </>}>
        {step149 === "done" ? (
          <div className="earn149-done"><LineIcon name="checkcheck" size={44} />
            <b>{t("payoutRequested149")}</b><small>{t("ref88")} {lastRef}</small>
            {doneInfo152 && <small role="status">{doneInfo152}</small>}</div>
        ) : step149 === "confirm" ? (
          <div className="earn149-confirm">
            <span className="earn149-big">{fmt(amtNum)}</span>
            <span><PayLogo75 method={method} w={64} h={32} /> <b>{method} {mask150(method, num)}</b>
              {holder && method !== "Binance" && <span className="earn149-reason">{t("holder149")}: {holder}</span>}</span>
            <span className="earn149-reason">{t("availableAfter149")}: {fmt(Math.max(0, availLeft98 - amtNum))}</span>
            {method === "Binance" && <span className="earn149-reason" role="note">{{ en: "Binance pays to your UID or account email — never paste a wallet address, and check every digit: a wrong UID or someone else's email cannot be reversed.", bn: "Binance আপনার UID বা account email-এ পাঠায় — wallet address বসাবেন না, প্রতিটা digit মিলিয়ে দেখুন: ভুল UID বা অন্যের email ফেরত আনা যায় না।", hi: "Binance आपके UID या account email पर भेजता है — wallet address न डालें, हर digit जाँचें: ग़लत UID या किसी और का email वापस नहीं आता।", ne: "Binance तपाईंको UID वा account email मा पठाउँछ — wallet address नहाल्नुहोस्, हरेक digit जाँच्नुहोस्: गलत UID वा अरूको email फिर्ता आउँदैन।" }[lang]}</span>}
            {payoutErr397 && <span className="payout76-alert" role="alert">{payoutErr397}</span>}
          </div>
        ) : user && !readyMethods.length ? (
          <div className="earn149-done"><LineIcon name="wallet" size={40} /><b>{t("noMethod149")}</b>
            {retryPartial151 > 0 && <small role="status">{t("retryPartial151").replace("{a}", fmt(retryPartial151)).replace("{b}", fmt(availLeft98))}</small>}
            <Link className="btn btn-purple btn74" href="/dashboard/payment?view=methods">{t("goWallet149")}</Link></div>
        ) : (
        <div className="form76">
          {retryPartial151 > 0 && <div className="payout76-alert" role="status"><LineIcon name="help" size={19} />{t("retryPartial151").replace("{a}", fmt(retryPartial151)).replace("{b}", fmt(availLeft98))}</div>}
          {amtNum > availLeft98 && <div className="payout76-alert" role="alert"><LineIcon name="help" size={19} />{t("insufficient76")}</div>}
          <div style={{ marginBottom: 4 }}><PayoutPicker75 value={method} onChange={setMethod} label={t("preferred75")} cols={3}
            disabled151={user ? PAY75.filter((m) => !ready150(m, saved149)) : []} disabledLabel151={t("notReady152")} /></div>
          {user && !acctValid98 && <div className="payout76-alert" role="alert"><LineIcon name="help" size={19} />{t("destNotReady152")}</div>}
          {user ? (
            <p className="earn149-reason" style={{ fontSize: 14 }}>{method} {num ? mask150(method, num) : "—"}
              {holder && method !== "Binance" ? ` · ${holder}` : ""} · <Link href="/dashboard/payment?view=methods">{t("changeWallet149")}</Link></p>
          ) : (
            <div className="pf73-field"><label className="pf73-lbl" htmlFor="payout-acct">{method} {t("accountNumber73")}</label>
              <input id="payout-acct" className="pf73-input" value={demoNum} onChange={(e) => setDemoNum(e.target.value)}
                placeholder={method === "Binance" ? "Binance UID / email" : "01XXXXXXXXX"} /></div>
          )}
          <div className="pf73-field"><label className="pf73-lbl" htmlFor="payout-amt">{t("amount149")}</label>
            <input id="payout-amt" className="pf73-input" type="text" placeholder="0.00"
              value={amount} inputMode="decimal" onChange={(e) => setAmount(e.target.value)} aria-label={t("amount149")} />
            {amtBad102 && <small className="pf73-help earn102-bad" role="alert">{t("amountBad102")}</small>}
            <small className="pf73-help">{t("availableBalance76")}: {fmt(availLeft98)}</small>
            {availLeft98 > 0 && <button type="button" className="btn btn-ghost earn101-max" onClick={() => setAmount(String(availLeft98))}>{t("useMax101")}</button>}</div>
        </div>)}
      </Modal76>
     </div>
  );
  return embedded333 ? body333 : <DashShell title="" sub="">{body333}</DashShell>;
}

