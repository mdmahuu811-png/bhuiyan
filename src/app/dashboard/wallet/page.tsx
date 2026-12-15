"use client";
// Iteration 150 Round-2 adversarial wallet: uid-scoped storage (no legacy
// claim into a signed-in account), one readiness predicate, Binance
// UID/email classify, holder-name marks, vault hero. i149 kept: holder149
// review-before-save confirmSave149 removeConfirm149 normBD149
// methodsReady149 securityNote149. Methods bKash/Nagad/Binance only,
// dollar only, no balance/history duplicate. Binance UID / email destination.
import { useEffect, useState } from "react";
import Link from "next/link";
import { DashShell } from "@/components/dash";
import { useLang } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { PAY75, PayLogo75, PAY75_TINT } from "@/components/pay75";
import { toast } from "@/components/widgets";
import { LineIcon } from "@/components/line-icon";
import { loadWallet150, persistWallet150, ready150, validDest150, holderOk150,
  binanceClass150, normBD150 as normBD149, normDest150, mask150, group150,
  emptyWallet150, type Wallet150 } from "@/lib/wallet150";

const mask131 = mask150;

export default function WalletPage() {
  const { t, lang } = useLang();
  const { user, loading } = useAuth();
  const uid = user?.uid || null;
  const [w, setW] = useState<Wallet150>(emptyWallet150);
  const [hydrated, setHydrated] = useState(false);
  const [edit, setEdit] = useState(""); const [draft148, setDraft148] = useState(""); const [draftName, setDraftName] = useState("");
  const [step, setStep] = useState<"form" | "review">("form"); const [err, setErr] = useState("");
  const [shown, setShown] = useState<Record<string, boolean>>({}); const [confirmRemove, setConfirmRemove] = useState("");
  // Account change / sign-out: reset reveal + editors, reload scoped wallet.
  useEffect(() => {
    if (loading) return;
    setShown({}); setEdit(""); setConfirmRemove(""); setErr("");
    setW(loadWallet150(uid)); setHydrated(true);
  }, [uid, loading]);
  const readyCount = PAY75.filter((m) => ready150(m, w)).length;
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
    const next: Wallet150 = { nums: { ...w.nums, [m]: draft148 }, holders,
      updatedAt: { ...w.updatedAt, [m]: new Date().toISOString() }, def: w.def };
    if (!ready150(next.def, next)) next.def = PAY75.find((x) => ready150(x, next)) || "";
    if (!persistWallet150(uid, next)) { setErr(t("saveFail149")); return; }
    setW(next); setEdit(""); setShown((s) => ({ ...s, [m]: false })); toast(t("savedWallet150"));
  }
  function remove(m: string) {
    const nums = { ...w.nums }; delete nums[m];
    const holders = { ...w.holders }; delete holders[m];
    const updatedAt = { ...w.updatedAt }; delete updatedAt[m];
    const next: Wallet150 = { nums, holders, updatedAt, def: w.def };
    if (!ready150(next.def, next)) next.def = PAY75.find((x) => ready150(x, next)) || "";
    if (!persistWallet150(uid, next)) { toast(t("saveFail149"), "error"); return; }
    setW(next); setConfirmRemove(""); setShown((s) => ({ ...s, [m]: false }));
  }
  const fmtDate = (iso?: string) => {
    if (!iso) return "";
    const d = new Date(iso); if (isNaN(+d)) return "";
    const loc = lang === "bn" ? "bn-BD" : lang === "hi" ? "hi-IN" : lang === "ne" ? "ne-NP" : "en-GB";
    return d.toLocaleDateString(loc, { day: "numeric", month: "short", year: "numeric" });
  };
  const effDef152 = w.def && ready150(w.def, w) ? w.def : (PAY75.find((m) => ready150(m, w)) || ""); // i152 ready method is never shown as empty
  const defReady = !!effDef152;
  return (
    <DashShell title={t("myWallet131")} sub={t("walletSub149")}>
     <div className="wallet148-simple wallet147-simple">
      {!hydrated || loading ? <div className="wallet149-list" aria-busy="true">{PAY75.map((m) => <div key={m} className="wallet149-skel" />)}</div> : <>
      {/* Vault hero: strip + count + Request merged into one tinted card */}
      <div className="wallet150-vault" style={defReady ? { borderColor: PAY75_TINT[effDef152].border, background: PAY75_TINT[effDef152].bg } : undefined}>
        {defReady ? <>
          <PayLogo75 method={effDef152} size={44} />
          <span style={{ flex: 1, minWidth: 180 }}>
            <b>{t("defaultDest149")} · {effDef152} {mask131(effDef152, w.nums[effDef152])}</b>
            <small style={{ display: "block", color: "#64748b" }}>{w.holders[effDef152] || t(binanceClass150(w.nums[effDef152]) === "email" ? "binanceEmail151" : "binanceUid149")} · {t("vaultReady150").replace("{n}", String(readyCount))}</small>
          </span>
          <Link className="btn btn-purple btn74" href="/dashboard/earnings">{t("requestPayout76")}</Link>
        </> : <>
          <span className="wallet150-logos">{PAY75.map((m) => <PayLogo75 key={m} method={m} size={36} />)}</span>
          <span style={{ flex: 1, minWidth: 180 }}><b>{t("vaultEmpty150")}</b>
            <small style={{ display: "block", color: "#64748b" }}>{t("methodsReady149").replace("{n}", String(readyCount))}</small></span>
        </>}
      </div>
      <section className="w153-how" aria-label={t("payoutHow153")}>
        <div className="w153-howhead"><b>{t("payoutHow153")}</b><span>{t("readyOf153").replace("{n}", String(readyCount))}</span></div>
        <div className="w153-bar" role="progressbar" aria-valuenow={readyCount} aria-valuemin={0} aria-valuemax={3}><i style={{ width: (readyCount / 3 * 100) + "%" }} /></div>
        <div className="w153-steps">
          {[["wallet","stepAdd153","stepAddSub153",readyCount>0],["megaphone","stepEarn153","stepEarnSub153",false],["coin","stepReq153","stepReqSub153",defReady]].map(([icon,title,sub,done]) => (
            <div key={title as string} className={`w153-step${done ? " done" : ""}`}><span className="w153-stepico"><LineIcon name={icon as string} size={20} /></span>
              <span><b>{t(title as string)}</b><small>{t(sub as string)}</small></span></div>))}
        </div>
      </section>
      <div className="wallet149-list" style={{ marginTop: 14 }}>
        {PAY75.map((m) => {
          const v = w.nums[m] || ""; const ready = ready150(m, w); const valid = validDest150(m, v);
          const isDef = w.def === m && ready;
          const needsName = valid && m !== "Binance" && !holderOk150(w.holders[m]);
          return (
            <section key={m} id={"wallet-row-" + m} className="wallet149-row" style={isDef ? { borderColor: PAY75_TINT[m].border } : undefined}>
              <div className="wallet149-rowmain">
                <PayLogo75 method={m} size={44} />
                <span style={{ flex: 1, minWidth: 160 }}><b>{m}</b><span className="wallet149-meta">{t(m === "bKash" ? "bkashDesc153" : m === "Nagad" ? "nagadDesc153" : "binanceDesc153")}</span>{isDef && <> <span className="badge green">{t("default131")}</span></>}
                  <span className="wallet149-mask" style={{ display: "block" }}>{v ? (shown[m] ? group150(m, v) : mask131(m, v)) : "—"}</span>
                  <span className="wallet149-meta">{valid ? (w.holders[m] || (m === "Binance" ? t(binanceClass150(v) === "email" ? "binanceEmail151" : "binanceUid149") : t("addName149"))) : v ? t("checkId149") : t("notSet131")}
                    {w.updatedAt[m] && <> · {t("lastChanged149")} {fmtDate(w.updatedAt[m])}</>}</span></span>
                <span className={`badge ${ready ? "green" : "gray"}`}>{ready ? t("ready131") : needsName ? t("addName149") : t("notSet131")}</span>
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
                      <p style={{ margin: "8px 0 0" }}><PayLogo75 method={m} size={28} /> <b>{m} {group150(m, draft148)}</b>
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
              ) : (
                <div className="wallet149-actions">
                  <button type="button" className="btn btn-ghost btn74" onClick={() => openEdit(m)}>{v ? t("edit149") : t("add149")}</button>
                  {ready && !isDef && <button type="button" className="btn btn-ghost btn74" onClick={() => {
                    const next = { ...w, def: m };
                    if (persistWallet150(uid, next)) { setW(next); toast(t("defaultSet150")); }
                    else toast(t("saveFail149"), "error");
                  }}>{t("setDefault149")}</button>}
                  {v && <button type="button" className="btn btn-ghost btn74" aria-pressed={!!shown[m]} onClick={() => setShown((s) => ({ ...s, [m]: !s[m] }))}>{shown[m] ? t("hide149") : t("show149")}</button>}
                  {v && <button type="button" className="btn btn-ghost btn74" style={{ color: "#dc2626" }} onClick={() => setConfirmRemove(m)}>{t("remove149")}</button>}
                </div>
              )}
            </section>
          );
        })}
      </div>
      {!user && <p className="wallet149-note" role="status">{t("demoNote152")}</p>}
      <div className="w153-links">
        <Link href="/dashboard/earnings"><LineIcon name="coin" size={20} /><span><b>{t("seeEarnings153")}</b><small>{t("availableBalance76")} · {t("pendingBal74")} · {t("paidTotal149")}</small></span><LineIcon name="chevron" size={18} /></Link>
        <Link href="/dashboard/campaigns"><LineIcon name="megaphone" size={20} /><span><b>{t("browseCamp153")}</b><small>{t("stepEarnSub153")}</small></span><LineIcon name="chevron" size={18} /></Link>
      </div>
      <p className="wallet149-note"><LineIcon name="lock" size={18} />{t("securityNote149")}</p>
      </>}
     </div>
    </DashShell>
  );
}
