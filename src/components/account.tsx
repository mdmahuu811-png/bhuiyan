"use client";
// Iteration 15 UI: payout-method registry (masked), account security
// centre, applicant comparison table, campaign clone-to-draft button.
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { paymentMethods } from "@/lib/data";
import { toast } from "@/components/widgets";
import {
  MAX_PAYOUT_METHODS, PAYOUT_REGISTRY_NOTE, SECURITY_NOTE, COMPARE_NOTE, CLONE_NOTE,
  validatePayoutMethod, makePayoutMethod, normalisePayoutMethods, withDefault,
  estPerMillion, cloneDraft, type PayoutMethod, type CloneSource,
} from "@/lib/account";
import { fetchMyPayoutMethods, saveMyPayoutMethods } from "@/lib/store";

const gray = { color: "var(--gray)", lineHeight: 1.7, fontSize: 14 } as const;
const DEVICE_KEY = "bhuiyan-payout-methods";

// Saved payout methods: masked copies only. Signed-in saves to the owner's
// users/{uid}.payoutMethods (deployed rules already permit); guest/demo
// stays on this device, honestly labelled.
export function PayoutMethodsPanel() {
  const { t } = useLang(); const { user } = useAuth();
  const [list, setList] = useState<PayoutMethod[]>([]);
  const [method, setMethod] = useState("bKash");
  const [holder, setHolder] = useState(""); const [account, setAccount] = useState("");
  const [errs, setErrs] = useState<string[]>([]); const [synced, setSynced] = useState(false);
  useEffect(() => {
    try { setList(normalisePayoutMethods(JSON.parse(localStorage.getItem(DEVICE_KEY) || "[]"))); } catch { /* fresh device */ }
    if (user) fetchMyPayoutMethods(user.uid).then((rows) => { if (rows.length) { setList(rows); setSynced(true); } }).catch(() => {});
  }, [user]);
  async function persist(next: PayoutMethod[]) {
    const clean = normalisePayoutMethods(next);
    setList(clean);
    try { localStorage.setItem(DEVICE_KEY, JSON.stringify(clean)); } catch { /* device full */ }
    if (user) {
      try { await saveMyPayoutMethods(user.uid, clean); setSynced(true); }
      catch { toast(t("paySyncFail")); }
    }
  }
  async function add() {
    const e = validatePayoutMethod(method, holder, account);
    if (list.length >= MAX_PAYOUT_METHODS) e.push("payErrMax");
    setErrs(e); if (e.length) return;
    const item = makePayoutMethod(method, holder, account, list.length === 0);
    await persist([...list, item]);
    setHolder(""); setAccount(""); toast(t("paySaved"));
  }
  return (
    <div className="panel" style={{ marginBottom: 18 }}>
      <h3>🏦 {t("payMethods")} {synced
        ? <span className="badge green">● {t("paySynced")}</span>
        : <span className="badge amber">◐ {t("payDeviceOnly")}</span>}</h3>
      <p style={gray}>{t("payNote")}</p>
      {list.map((m) => (
        <div className="row" key={m.id}>
          <span><b>{m.method}</b> {m.masked} · {m.holder}
            {m.isDefault && <span className="badge green" style={{ marginLeft: 8 }}>{t("payDefault")}</span>}</span>
          <span style={{ display: "flex", gap: 8 }}>
            {!m.isDefault && <button className="btn btn-ghost" style={{ padding: "6px 12px", fontSize: 13 }}
              onClick={() => persist(withDefault(list, m.id))}>{t("payMakeDefault")}</button>}
            <button className="btn btn-ghost" style={{ padding: "6px 12px", fontSize: 13 }}
              aria-label={t("payRemove") + " " + m.method + " " + m.masked}
              onClick={() => persist(list.filter((x) => x.id !== m.id))}>{t("payRemove")}</button>
          </span>
        </div>
      ))}
      {list.length === 0 && <p style={gray}>{t("payEmpty")}</p>}
      <div className="paygrid" style={{ margin: "14px 0" }}>{paymentMethods.map((m) => (
        <button key={m} className={`pay ${method === m ? "on" : ""}`} onClick={() => setMethod(m)} aria-pressed={method === m}>{m}</button>))}</div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <input className="input" style={{ flex: 1, minWidth: 200 }} placeholder={t("payHolderPh")}
          value={holder} onChange={(e) => setHolder(e.target.value)} aria-label={t("payHolderPh")} />
        <input className="input" style={{ flex: 1, minWidth: 200 }} placeholder={method + " " + t("payAccountPh")}
          value={account} onChange={(e) => setAccount(e.target.value)} aria-label={t("payAccountPh")} autoComplete="off" />
        <button className="btn btn-lime" onClick={add}>{t("payAdd")}</button>
      </div>
      {errs.map((e) => <p key={e} role="alert" style={{ color: "#b91c1c", fontSize: 14 }}>⚠ {t(e)}</p>)}
      <p style={gray}>{t("payNameMatch")}</p>
    </div>
  );
}

// Account security centre: real password-reset email + sign-out, OTP/PIN
// scam warning, honest note about what needs a backend.
export function SecurityPanel() {
  const { t } = useLang(); const { user } = useAuth();
  const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  async function resetPassword() {
    if (!user?.email) { setMsg(t("secNeedLogin")); return; }
    setBusy(true);
    try {
      const { auth } = await import("@/lib/firebase");
      const { sendPasswordResetEmail } = await import("firebase/auth");
      await sendPasswordResetEmail(auth, user.email);
      setMsg(t("secResetSent"));
    } catch { setMsg(t("secResetFail")); } finally { setBusy(false); }
  }
  async function signOutNow() {
    try {
      const { auth } = await import("@/lib/firebase");
      const { signOut } = await import("firebase/auth");
      await signOut(auth); toast(t("secSignedOut"));
    } catch { toast(t("secResetFail")); }
  }
  return (
    <div className="panel" style={{ marginBottom: 18 }}>
      <h3>🔐 {t("secTitle")}</h3>
      <p role="alert" style={{ background: "#fef3c7", border: "1px solid #f59e0b", borderRadius: 12, padding: "12px 16px", lineHeight: 1.7 }}>
        ⚠ {t("secScamWarn")}</p>
      <p style={gray}>{t("secNote")}</p>
      {user?.email && <p style={gray}>{t("secSignedInAs")} <b>{user.email}</b></p>}
      {msg && <div className="ok" role="status">{msg}</div>}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 10 }}>
        <button className="btn btn-purple" disabled={busy} onClick={resetPassword}>{t("secResetBtn")}</button>
        <button className="btn btn-ghost" onClick={signOutNow}>{t("secSignOut")}</button>
      </div>
      <ul style={{ ...gray, paddingLeft: 20 }}>
        <li>{t("secTip1")}</li><li>{t("secTip2")}</li><li>{t("secTip3")}</li>
      </ul>
    </div>
  );
}

// Applicant comparison: quote vs stated expected views, est. per-million.
export type CompareRow = { name: string; quote: number; expectedViews: number; status: string; demo?: boolean };
export function ApplicantCompare({ rows }: { rows: CompareRow[] }) {
  const { t } = useLang(); const [open, setOpen] = useState(false);
  if (rows.length < 2) return null;
  const sorted = [...rows].sort((a, b) =>
    (estPerMillion(a.quote, a.expectedViews) ?? Infinity) - (estPerMillion(b.quote, b.expectedViews) ?? Infinity));
  return (
    <div className="panel" style={{ marginBottom: 18 }}>
      <h3>⚖️ {t("cmpTitle")} <span className="badge">{rows.length}</span></h3>
      <button className="btn btn-ghost" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? t("cmpHide") : t("cmpShow")}</button>
      {open && <>
        <div style={{ overflowX: "auto", marginTop: 14 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead><tr>{[t("cmpCreator"), t("cmpQuote"), t("cmpViews"), t("cmpPerMillion"), t("cmpStatus")].map((h) => (
              <th key={h} style={{ textAlign: "left", padding: "8px 10px", borderBottom: "2px solid var(--border, #e5e7eb)" }}>{h}</th>))}</tr></thead>
            <tbody>{sorted.map((r, i) => {
              const per = estPerMillion(r.quote, r.expectedViews);
              return (<tr key={r.name + i}>
                <td style={{ padding: "8px 10px" }}><b>{r.name}</b>{r.demo && <span className="badge amber" style={{ marginLeft: 6 }}>demo</span>}</td>
                <td style={{ padding: "8px 10px" }}>৳{r.quote.toLocaleString("en-IN")}</td>
                <td style={{ padding: "8px 10px" }}>{r.expectedViews ? "~" + r.expectedViews.toLocaleString("en-IN") : "—"}</td>
                <td style={{ padding: "8px 10px" }}>{per ? "৳" + per.toLocaleString("en-IN") : "—"}</td>
                <td style={{ padding: "8px 10px" }}>{r.status}</td>
              </tr>);
            })}</tbody>
          </table>
        </div>
        <p style={gray}>{t("cmpNote")}</p>
      </>}
    </div>
  );
}

// Duplicate campaign brief into a fresh device draft, then open the wizard.
export function CloneCampaignButton({ campaign }: { campaign: CloneSource }) {
  const { t } = useLang(); const router = useRouter();
  function clone() {
    try { localStorage.setItem("bhuiyan-campaign-draft", JSON.stringify(cloneDraft(campaign))); } catch { /* device full */ }
    toast(t("cloneDone"));
    router.push("/dashboard/create-campaign");
  }
  return (
    <span style={{ display: "inline-flex", flexDirection: "column", gap: 6 }}>
      <button className="btn btn-ghost" onClick={clone}>⧉ {t("cloneBtn")}</button>
      <span style={{ ...gray, fontSize: 13, maxWidth: 340 }}>{t("cloneNote")}</span>
    </span>
  );
}
