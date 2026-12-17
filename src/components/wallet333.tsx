"use client";
// Iteration 150 Round-2 adversarial wallet: uid-scoped storage (no legacy
// claim into a signed-in account), one readiness predicate, Binance
// UID/email classify, holder-name marks, vault hero. i149 kept: holder149
// review-before-save confirmSave149 removeConfirm149 normBD149
// methodsReady149 securityNote149. Methods bKash/Nagad/Binance only,
// dollar only, no balance/history duplicate. Binance UID / email destination.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { DashShell } from "@/components/dash";
import { useLang } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { PAY75, PayLogo75, PAY75_TINT } from "@/components/pay75";
import { toast } from "@/components/widgets";
import { LineIcon } from "@/components/line-icon";
import { fetchMyOrders98, fetchMyPayouts98, payoutStatus98, centsOf250, orderMoneyState311, payoutPaidCents322, payoutHeldCents322, syncPayoutWallet177, savePayoutWallet177, type PayoutDoc } from "@/lib/store";
import { loadWallet150, persistWallet150, ready150, validDest150, holderOk150,
  binanceClass150, normBD150 as normBD149, normDest150, mask150, group150,
  emptyWallet150, type Wallet150 } from "@/lib/wallet150";

const mask131 = mask150;

export function WalletView333({ embedded333 = false }: { embedded333?: boolean } = {}) { // i333 Payment Methods (Wallet merged)
  const { t, lang } = useLang();
  const { user, loading } = useAuth();
  const uid = user?.uid || null;
  const [w, setW] = useState<Wallet150>(emptyWallet150);
  const [hydrated, setHydrated] = useState(false);
  const [edit, setEdit] = useState(""); const [draft148, setDraft148] = useState(""); const [draftName, setDraftName] = useState("");
  const [step, setStep] = useState<"form" | "review">("form"); const [err, setErr] = useState("");
  const [bal159, setBal159] = useState<{avail:number;pending:number;paid:number}|null>(null); const [hist159, setHist159] = useState<PayoutDoc[]>([]); const [hideBal159, setHideBal159] = useState(false);
  const [balErr275, setBalErr275] = useState(false); const [balRetry275, setBalRetry275] = useState(0); const [trunc311, setTrunc311] = useState(false); // i311 truncation surfaced like Earnings const [balRetry275, setBalRetry275] = useState(0); // i275 balance failure is visible + retryable, never silent dash
  const [shown, setShown] = useState<Record<string, boolean>>({}); const [confirmRemove, setConfirmRemove] = useState("");
  const mut177 = useRef(0); // local mutations during account sync
  // Account change / sign-out: reset reveal + editors, reload scoped wallet.
  useEffect(() => {
    if (loading) return;
    setShown({}); setEdit(""); setConfirmRemove(""); setErr("");
    const local = loadWallet150(uid);
    setW(local); setHydrated(true);
    if (!uid) return;
    // i177: payout methods follow the account (merge, tombstone-safe).
    const before = mut177.current; let alive = true;
    syncPayoutWallet177(uid, local).then((merged) => {
      if (!alive || mut177.current !== before) return; // a save meanwhile pushes itself
      persistWallet150(uid, merged); setW(merged);
    }).catch(() => { if (alive) toast(t("syncFail177"), "error"); });
    return () => { alive = false; };
  }, [uid, loading]); // eslint-disable-line react-hooks/exhaustive-deps
  // i177 push a mutation to the account; failure is said plainly,
  // the device copy stays and the next visit re-syncs it.
  function push177(next: Wallet150) {
    mut177.current++;
    if (!uid) return;
    savePayoutWallet177(uid, next).then((merged) => {
      persistWallet150(uid, merged); setW(merged);
    }).catch(() => toast(t("syncFail177"), "error"));
  }
  const readyCount = PAY75.filter((m) => ready150(m, w)).length;
  // i159 real balance/history from same ledger as Earnings (no fake/demo money for signed-in)
  useEffect(() => { if (embedded333) return; /* i333 Overview owns balance/history */ setBal159(null); setHist159([]); setBalErr275(false); setTrunc311(false); // i275 account switch: previous balance/history never linger
    if (loading || !user) return;
    let alive = true;
    Promise.all([fetchMyOrders98(user.uid), fetchMyPayouts98(user.uid)]).then(([o, pp]) => {
      if (!alive) return;
      if (!o.ok || !pp.ok) { setBalErr275(true); return; } // i275 failure != zero balance
      setTrunc311(!!o.truncated || !!pp.truncated); // i311 partial ledger labelled
      const pays311 = pp.items.filter((x, i, arr) => arr.findIndex((y) => y.id === x.id) === i); // i311 dedupe
      // i311 ONE shared classifier (Earnings semantics), integer cents
      const grossC = o.items.filter((x) => x.creatorUid === user.uid && orderMoneyState311(String(x.status||"")) === "available")
        .reduce((a,x)=>a+centsOf250(x),0);
      const pendC = o.items.filter((x) => x.creatorUid === user.uid && orderMoneyState311(String(x.status||"")) === "pending")
        .reduce((a,x)=>a+centsOf250(x),0);
      const heldC = pays311.reduce((a,x)=>a+payoutHeldCents322(x),0); // i322 failed-partial holds sent part
      const paidC = pays311.reduce((a,x)=>a+payoutPaidCents322(x),0); // i322 partials sent count as paid
      setBal159({ avail: Math.max(0, grossC-heldC)/100, pending: pendC/100, paid: paidC/100 });
      setHist159([...pays311].sort((a,b)=>String(b.createdAt||"").localeCompare(String(a.createdAt||""))).slice(0,3));
    }).catch(()=>{ if (alive) setBalErr275(true); }); // i275
    return () => { alive = false; };
  }, [user, loading, balRetry275]);
  const money159 = (n?: number) => hideBal159 ? "$••••" : "$" + (n||0).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
  function openEdit(m: string) { setDraft148(w.nums[m] || ""); setDraftName(w.holders[m] || ""); setStep("form"); setErr(""); setConfirmRemove(""); setShown((s) => ({ ...s, [m]: false })); setEdit(m);
    // i151 hero Add opens the editor in its row below — bring it into view
    // and focus it, or the click looks dead on a phone.
    requestAnimationFrame(() => { document.getElementById("wallet-row-" + m)?.scrollIntoView({ behavior: "smooth", block: "center" });
      document.getElementById(m !== "Binance" ? "holder-" + m : "wallet-" + m)?.focus({ preventScroll: true }); }); }
  function review(m: string) {
    const v = m === "Binance" ? normDest150(m, draft148) : normBD149(draft148);
    if (m === "Binance" && binanceClass150(v) === "phone") { setErr(t("binancePhone150")); return; }
    if (!validDest150(m, v)) { setErr(t(m === "Binance" ? "badBinance149" : "badNumber149")); return; }
    if (m !== "Binance" && !holderOk150(draftName)) { setErr(t("holderBad150")); return; }
    setDraft148(v); setErr(""); setStep("review");
  }
  function save(m: string) {
    const holder = m === "Binance" ? "" : draftName.trim(); // Binance holder cleared
    if (w.nums[m] === draft148 && (w.holders[m] || "") === holder) {
      setEdit(""); toast(t("unchanged150")); return; // unchanged re-save: no updatedAt bump
    }
    const holders = { ...w.holders }; if (holder) holders[m] = holder; else delete holders[m];
    const removedAt = { ...(w.removedAt || {}) }; delete removedAt[m];
    const next: Wallet150 = { nums: { ...w.nums, [m]: draft148 }, holders,
      updatedAt: { ...w.updatedAt, [m]: new Date().toISOString() }, def: w.def, removedAt, defAt: w.defAt };
    if (!ready150(next.def, next)) { next.def = PAY75.find((x) => ready150(x, next)) || ""; next.defAt = new Date().toISOString(); }
    if (!persistWallet150(uid, next)) { setErr(t("saveFail149")); return; }
    setW(next); setEdit(""); setShown((s) => ({ ...s, [m]: false })); toast(t("savedWallet150")); push177(next);
  }
  function remove(m: string) {
    const nums = { ...w.nums }; delete nums[m];
    const holders = { ...w.holders }; delete holders[m];
    const updatedAt = { ...w.updatedAt }; delete updatedAt[m];
    const next: Wallet150 = { nums, holders, updatedAt, def: w.def, defAt: w.defAt,
      removedAt: { ...(w.removedAt || {}), [m]: new Date().toISOString() } }; // i177 tombstone
    if (!ready150(next.def, next)) { next.def = PAY75.find((x) => ready150(x, next)) || ""; next.defAt = new Date().toISOString(); }
    if (!persistWallet150(uid, next)) { toast(t("saveFail149"), "error"); return; }
    setW(next); setConfirmRemove(""); setShown((s) => ({ ...s, [m]: false })); push177(next);
  }
  const fmtDate = (iso?: string) => {
    if (!iso) return "";
    const d = new Date(iso); if (isNaN(+d)) return "";
    const loc = lang === "bn" ? "bn-BD" : lang === "hi" ? "hi-IN" : lang === "ne" ? "ne-NP" : "en-GB";
    return d.toLocaleDateString(loc, { day: "numeric", month: "short", year: "numeric" });
  };
  const effDef152 = w.def && ready150(w.def, w) ? w.def : (PAY75.find((m) => ready150(m, w)) || ""); // i152 ready method is never shown as empty
  const defReady = !!effDef152;
  const body333 = (
     <div className="wallet148-simple wallet147-simple">
      {!hydrated || loading ? <div className="wallet149-list" aria-busy="true">{PAY75.map((m) => <div key={m} className="wallet149-skel" />)}</div> : <>
      {!embedded333 && user && <section className="w159-balance">
        <span><small>{t("walletBalance159")}</small>
          <b>{bal159 ? money159(bal159.avail) : "—"}</b>
          <small>{t("pending159")} {bal159 ? money159(bal159.pending) : "—"} · {t("paid159")} {bal159 ? money159(bal159.paid) : "—"}</small>
          {trunc311 && <small role="status" style={{ display: "block", marginTop: 6 }}>{t("truncated150")}</small>}
          {balErr275 && <small role="alert" style={{ display: "block", marginTop: 6 }}>{t("loadErr98")} <button type="button" style={{ minHeight: 44, fontWeight: 800 }} onClick={() => setBalRetry275((x) => x + 1)}>{t("retry97")}</button></small>}</span>
        <span className="w159-balact w170-balact">
          <button type="button" className="btn btn-ghost btn74 w170-hidebtn" aria-pressed={hideBal159} onClick={() => setHideBal159(!hideBal159)}>{hideBal159 ? t("show149") : t("hide149")}</button>
          {/* i166: one Request only, never active-looking at $0 / no method (dead end) */}
          {bal159 && bal159.avail > 0 && defReady
            ? <Link className="btn btn-purple btn74" href="/dashboard/payment?payout=1">{t("requestPayout76")}</Link>
            : <span className="w166-reqwrap"><button type="button" className="btn btn-purple btn74 w166-reqdis" disabled aria-describedby="w166-reqwhy">{t("requestPayout76")}</button>
              <small id="w166-reqwhy" role="status">{bal159 && bal159.avail > 0 ? t("nextMethod153") : t("requestReason150")}</small></span>}
        </span>
      </section>}
      <p className="scam314" role="note">🛡 {t("secScamWarn")}</p>
      <p className="fee314" role="note">{lang === "bn" ? "স্বচ্ছতা: payout-এর পরিমাণ US dollar-এ দেখানো হয়। কোনো fee বা minimum কখনো থাকলে confirm করার আগেই এখানে লাইন ধরে দেখানো হবে — লুকানো কাটা নয়।" : "Transparency: payout amounts are shown in US dollars. If a fee or minimum ever applies, it will be shown line by line here before you confirm — never a hidden deduction."} {t("net314")} {t("digit314")}</p>{/* i314 pass2 round20 fee transparency template, no invented fee/minimum */}
      <p className="help314">{lang === "en" && <span lang="bn">{t("bnHelper314")} </span>}<Link href="/dashboard/support?cat=Payments">{t("helpPay314")} →</Link></p>
      {/* Vault hero: strip + count + Request merged into one tinted card */}
      <div className="wallet150-vault" style={defReady ? { borderColor: PAY75_TINT[effDef152].border, background: PAY75_TINT[effDef152].bg } : undefined}>
        {defReady ? <>
          <PayLogo75 method={effDef152} w={84} h={40} />
          <span style={{ flex: 1, minWidth: 180 }}>
            <b>{t("defaultDest149")} · {effDef152} <span className="w156-vaultmask">{mask131(effDef152, w.nums[effDef152])}</span></b>
            <small style={{ display: "block", color: "#64748b" }}>{w.holders[effDef152] || t(binanceClass150(w.nums[effDef152]) === "email" ? "binanceEmail151" : "binanceUid149")} · {t("methodsReady149").replace("{n}", String(readyCount))}</small>
          </span>
          {/* i166: duplicate Request removed — balance hero owns the one CTA */}
        </> : <>
          <span className="wallet150-logos">{PAY75.map((m) => <PayLogo75 key={m} method={m} w={64} h={32} />)}</span>
          <span style={{ flex: 1, minWidth: 180 }}><b>{t("vaultEmpty150")}</b></span>
          <button type="button" className="btn btn-purple btn74"
            onClick={() => openEdit(PAY75.find((m) => !ready150(m, w)) || "bKash")}>{t("addMethod156")}</button>
        </>}
      </div>
      <div className="wallet149-list" style={{ marginTop: 14 }}>
        {PAY75.map((m) => {
          const v = w.nums[m] || ""; const ready = ready150(m, w); const valid = validDest150(m, v);
          const isDef = w.def === m && ready;
          const needsName = valid && m !== "Binance" && !holderOk150(w.holders[m]);
          return (
            <section key={m} id={"wallet-row-" + m} className="wallet149-row" style={isDef ? { borderColor: PAY75_TINT[m].border } : undefined}>
              <div className="wallet149-rowmain">
                <PayLogo75 method={m} w={84} h={40} />
                <span style={{ flex: 1, minWidth: 160 }}><b>{m}</b>
                  {!v && <span className="wallet149-meta">{t(m === "bKash" ? "bkashDesc156" : m === "Nagad" ? "nagadDesc156" : "binanceDesc156")}</span>}
                  {v && <span className="wallet149-mask" style={{ display: "block" }}>{shown[m] ? group150(m, v) : mask131(m, v)}</span>}
                  {v && <span className="wallet149-meta">{valid && !needsName
                    ? (w.holders[m] || t(binanceClass150(v) === "email" ? "binanceEmail151" : "binanceUid149"))
                    : !valid ? t("checkId149") : ""}
                    {w.updatedAt[m] && <>{valid && !needsName || !valid ? " · " : ""}{t("lastChanged149")} {fmtDate(w.updatedAt[m])}</>}</span>}
                </span>
                {isDef ? <span className="badge green">{t("default131")}</span>
                  : ready ? <span className="badge green">{t("ready131")}</span>
                  : needsName ? <span className="badge amber">{t("addName149")}</span> : null}
                {edit !== m && confirmRemove !== m && (
                <span className="wallet149-actions w156-rowactions">
                  <button type="button" className="btn btn-ghost btn74" onClick={() => openEdit(m)}>{v ? t("edit149") : t("add149")}</button>
                  {ready && !isDef && <button type="button" className="btn btn-ghost btn74" onClick={() => {
                    const next = { ...w, def: m, defAt: new Date().toISOString() };
                    if (persistWallet150(uid, next)) { setW(next); toast(t("defaultSet150")); push177(next); }
                    else toast(t("saveFail149"), "error");
                  }}>{t("setDefault149")}</button>}
                  {v && <button type="button" className="btn btn-ghost btn74" aria-pressed={!!shown[m]} onClick={() => setShown((s) => ({ ...s, [m]: !s[m] }))}>{shown[m] ? t("hide149") : t("show149")}</button>}
                  {v && <button type="button" className="btn btn-ghost btn74" style={{ color: "#dc2626" }} onClick={() => setConfirmRemove(m)}>{t("remove149")}</button>}
                </span>)}
              </div>
              {edit === m ? (
                <div className="wallet149-editor">
                  {step === "form" ? <>
                    {m !== "Binance" && <div className="pf73-field"><label className="pf73-lbl" htmlFor={`holder-${m}`}>{t("holder149")}</label>
                      <input id={`holder-${m}`} className="pf73-input" value={draftName} placeholder={t("holderPh149")} onChange={(e) => setDraftName(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); review(m); } }} /></div>}
                    <div className="pf73-field"><label className="pf73-lbl" htmlFor={`wallet-${m}`}>{m === "Binance" ? t("binanceUid149") : `${m} ${t("accountNumber73")}`}</label>
                      <input id={`wallet-${m}`} className="pf73-input" value={draft148} inputMode={m === "Binance" ? "text" : "tel"}
                        aria-invalid={!!err} onChange={(e) => setDraft148(e.target.value)} placeholder={m === "Binance" ? "123456789" : "01XXX-XXXXXX"}
                        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); review(m); } }} />
                      <small>{m === "Binance" ? t("binanceHelp150") : t("neverPin149")}</small></div>
                    {err && <p className="wallet149-err" role="alert">{err}</p>}
                    <div className="wallet149-actions" style={{ marginTop: 0 }}>
                      <button type="button" className="btn btn-purple btn74" onClick={() => review(m)}>{t("review149")}</button>
                      <button type="button" className="btn btn-ghost btn74" onClick={() => setEdit("")}>{t("cancel149")}</button>
                    </div>
                  </> : <>
                    <div className="wallet149-review">
                      <b>{t("checkDigits149")}</b>
                      <p style={{ margin: "8px 0 0" }}><PayLogo75 method={m} w={64} h={32} /> <b>{m} {group150(m, draft148)}</b>
                        {m !== "Binance" && draftName.trim() && <span className="wallet149-meta">{draftName.trim()}</span>}</p>
                      {((m === "bKash" && draft148 === w.nums.Nagad) || (m === "Nagad" && draft148 === w.nums.bKash)) &&
                        <p className="wallet149-err" style={{ color: "#b45309" }}>{t("sameNumber149")}</p>}
                    </div>
                    {err && <p className="wallet149-err" role="alert">{err}</p>}
                    <div className="wallet149-actions" style={{ marginTop: 0 }}>
                      <button type="button" className="btn btn-purple btn74" onClick={() => save(m)}>{t("confirmSave149")}</button>
                      <button type="button" className="btn btn-ghost btn74" onClick={() => setStep("form")}>{t("back149")}</button>
                      <button type="button" className="btn btn-ghost btn74" onClick={() => setEdit("")}>{t("cancel149")}</button>
                    </div>
                  </>}
                </div>
              ) : confirmRemove === m ? (
                <div className="wallet149-editor">
                  <p style={{ margin: 0 }}><b>{t("removeConfirm149").replace("{m}", m).replace("{masked}", mask131(m, v))}</b>
                    {ready && readyCount === 1 && <span className="wallet149-meta" style={{ color: "#b45309" }}>{t("removeLast150")}</span>}
                    {isDef && PAY75.some((x) => x !== m && ready150(x, w)) &&
                      <span className="wallet149-meta">{t("becomesDefault149").replace("{m}", PAY75.find((x) => x !== m && ready150(x, w)) || "")}</span>}</p>
                  <div className="wallet149-actions" style={{ marginTop: 0 }}>
                    <button type="button" className="btn btn74" style={{ background: "#dc2626", color: "#fff" }} onClick={() => remove(m)}>{t("remove149")}</button>
                    <button type="button" className="btn btn-ghost btn74" onClick={() => setConfirmRemove("")}>{t("cancel149")}</button>
                  </div>
                </div>
              ) : null}
            </section>
          );
        })}
      </div>
      <section className="w156-strip" aria-label={t("payoutHow153")}>
        <span>{t("howStrip156")}</span>
        <span className="w156-bar" role="progressbar" aria-valuenow={readyCount} aria-valuemin={0} aria-valuemax={3}
          aria-label={t("methodsReady149").replace("{n}", String(readyCount))}><i style={{ width: (readyCount / 3 * 100) + "%" }} /></span>
      </section>
      {!user && <p className="wallet149-note" role="status">{t("demoNote152")}</p>}
      {!embedded333 && user && <section className="w159-history"><h3>{t("payoutHistory153")}</h3>
        {hist159.length ? hist159.map((x) => <div className="w159-hrow" key={x.id}>
          <span><b>{money159(x.amount)} → {x.method}</b><small>{fmtDate(x.createdAt)} · {x.reference || x.id.slice(0,8)}</small></span>
          <span className={`badge ${payoutStatus98(x.status)==="paid" ? "green" : payoutStatus98(x.status)==="failed" ? "gray" : "amber"}`}>{t(payoutStatus98(x.status)==="paid" ? "statusPaid149" : payoutStatus98(x.status)==="failed" ? "statusFailed149" : payoutStatus98(x.status)==="unknown" ? "checkSupport149" : "statusProcessing149")}</span></div>)
        : <p className="pf73-help">{t("noHistory159")}</p>}
      </section>}
      <div className="w153-links w156-links">
        {!embedded333 && <Link href="/dashboard/payment"><span className="w156-chip"><LineIcon name="dollar" size={19} /></span><span><b>{t("seeEarnings153")}</b></span><LineIcon name="chevR" size={18} /></Link>}
        <Link href="/dashboard/campaigns"><span className="w156-chip"><LineIcon name="megaphone" size={19} /></span><span><b>{t("browseCamp153")}</b><small>{t("stepEarnSub153")}</small></span><LineIcon name="chevR" size={18} /></Link>
      </div>
      <p className="wallet149-note"><LineIcon name="lock" size={18} />{t(user ? "securityNote177" : "securityNote149")}</p>
      </>}
     </div>
  );
  return embedded333 ? body333 : <DashShell title={t("payment333")} sub="">{body333}</DashShell>;
}
