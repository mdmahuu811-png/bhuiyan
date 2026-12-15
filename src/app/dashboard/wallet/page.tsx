"use client";
// Iteration 131 owner lock: My Wallet = payout destination only.
// Setup moved here from Earnings/Profile. Earnings keeps income,
// history and payout requests. Methods: bKash/Nagad/Binance only.
import { useEffect, useState } from "react";
import Link from "next/link";
import { DashShell } from "@/components/dash";
import { useLang } from "@/lib/i18n";
import { PAY75, PayLogo75, PAY75_TINT } from "@/components/pay75";
import { toast } from "@/components/widgets";

const valid131 = (m: string, v: string) =>
  ["bKash", "Nagad"].includes(m) ? /^01[3-9]\d{8}$/.test(v.replace(/[\s-]/g, "")) : /^\S{6,}$/.test(v.trim());
const mask131 = (v: string) => (v.trim().length > 3 ? "•••" + v.trim().slice(-3) : v.trim());

export default function WalletPage() {
  const { t } = useLang();
  const [nums, setNums] = useState<Record<string, string>>({});
  const [def, setDef] = useState<string>("bKash");
  const [edit, setEdit] = useState<string>(""); const [hide140,setHide140]=useState(false); const [confirm140,setConfirm140]=useState(false);
  useEffect(() => {
    try {
      const w = JSON.parse(localStorage.getItem("bhuiyan-wallet131") || "null");
      if (w && typeof w === "object") {
        if (w.nums && typeof w.nums === "object")
          setNums(Object.fromEntries(Object.entries(w.nums).filter(([k, v]) => (PAY75 as readonly string[]).includes(k) && typeof v === "string")) as Record<string, string>);
        if ((PAY75 as readonly string[]).includes(w.def)) setDef(w.def);
        return;
      }
      const p = JSON.parse(localStorage.getItem("bhuiyan-profile") || "null");
      if (p && typeof p === "object") {
        const migrated: Record<string, string> = {};
        if (p.payoutNumbers100 && typeof p.payoutNumbers100 === "object")
          for (const m of PAY75) if (typeof p.payoutNumbers100[m] === "string") migrated[m] = p.payoutNumbers100[m];
        if ((PAY75 as readonly string[]).includes(p.payoutMethod)) {
          setDef(p.payoutMethod);
          if (typeof p.payoutNumber === "string" && p.payoutNumber) migrated[p.payoutMethod] = p.payoutNumber;
        }
        setNums(migrated);
      }
    } catch { /* corrupt storage never crashes wallet (bugfix) */ }
  }, []);
  function save() {
    for (const m of PAY75) {
      const v = (nums[m] || "").trim();
      if (v && !valid131(m, v)) { toast(m + ": " + t("payoutBad90"), "error"); setEdit(m); return; }
    }
    try { localStorage.setItem("bhuiyan-wallet131", JSON.stringify({ nums, def })); } catch {}
    setEdit(""); toast(t("saveWallet131"));
  }
  return (
    <DashShell title={t("myWallet131")} sub={t("walletSub131")}>
      <p className="wallet131-note">{t("walletNote131")} <Link href="/dashboard/earnings">{t("earnings77")} ›</Link></p>
      <div className="deep134-strip wallet134-hero">
        <span><small>{t("availableBalance76")}</small><b>{hide140?"••••":"$25"}</b><button type="button" className="deep140-mini" onClick={()=>setHide140(!hide140)}>{hide140?"Show":"Hide"}</button></span>
        <span><small>{t("pendingBal74")}</small><b>{hide140?"••••":"$88"}</b></span>
        <span><small>{t("ready131")}</small><b>{PAY75.filter((m) => valid131(m, nums[m] || "")).length}/3</b></span>
        <span><small>bKash · Nagad · Binance</small><b>{def}</b></span>
      </div>
      <div className="wallet144-actions"><Link className="btn btn-purple btn74" href="/dashboard/earnings">Request payout</Link><Link className="btn btn-ghost btn74" href="/dashboard/earnings">Payout history</Link><span>{t("extra144")}: <b>$113 · $25 · $88</b></span></div>
      <div className="wallet131-grid">
        {PAY75.map((m) => {
          const v = nums[m] || ""; const ready = valid131(m, v); const isDef = def === m;
          return (
            <section key={m} className={`wallet131-card${isDef ? " on" : ""}`} style={isDef ? { borderColor: PAY75_TINT[m].border } : undefined}>
              <div className="wallet131-head"><PayLogo75 method={m} size={44} /><b>{m}</b>
                <span className={`badge ${ready ? "green" : "gray"}`}>{ready ? t("ready131") : t("notSet131")}</span></div>
              {edit === m ? (
                <div className="pf73-field"><label className="pf73-lbl" htmlFor={`wallet-${m}`}>{m} {t("accountNumber73")}</label>
                  <input id={`wallet-${m}`} className="pf73-input" value={v} autoFocus
                    onChange={(e) => setNums((n) => ({ ...n, [m]: e.target.value }))} placeholder={m === "Binance" ? "Binance UID / email" : "01XXXXXXXXX"} />
                  <small>{t("payHelper75").replace("{m}", m)}</small></div>
              ) : <p className="wallet131-mask">{v ? mask131(v) : "—"}</p>}
              <div className="wallet131-actions">
                <button type="button" className="btn btn-ghost btn74" onClick={() => setEdit(edit === m ? "" : m)}>{edit === m ? t("cancel76") : v ? "Edit" : "Add"}</button>
                <label className="wallet131-def"><input type="radio" name="wallet-default131" checked={isDef} onChange={() => setDef(m)} /> {t("default131")}</label>
              </div>
            </section>
          );
        })}
      </div>
      <section className="deep140-card wallet141-history"><h3>Payout history</h3><div className="wallet141-row"><span><b>$25.00</b><small>{def} {nums[def]?mask131(nums[def]):"•••—"} · Paid</small></span><span className="badge green">Paid</span></div><div className="wallet141-row"><span><b>$88.00</b><small>{def} {nums[def]?mask131(nums[def]):"•••—"} · Pending</small></span><span className="badge amber">Pending</span></div><p>{def} {nums[def]?mask131(nums[def]):"—"} · {confirm140?"✓ Destination confirmed":"Confirm destination before payout"}</p><div className="deep140-row"><Link className="btn btn-ghost btn74" href="/dashboard/earnings">History ›</Link><button type="button" className="btn btn-ghost btn74" onClick={()=>{if(valid131(def,nums[def]||""))setConfirm140(true);else toast(def+": "+t("payoutBad90"),"error");}}>Confirm {def}</button></div></section>
      <section className="deep140-card wallet144-status"><h3>Payout status</h3><p>Requested → Processing → Paid · {def} {nums[def]?mask131(nums[def]):"•••—"} · Security: destination masked, confirm before payout</p></section>
      <button type="button" className="btn btn-purple wallet131-save" onClick={save}>{t("saveWallet131")}</button>
    </DashShell>
  );
}
