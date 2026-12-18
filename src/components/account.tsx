"use client";
// Iteration 15 UI: payout-method registry (masked), account security
// centre, applicant comparison table, campaign clone-to-draft button.
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { PayoutPicker75 } from "@/components/pay75";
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
  const [confirmRemove266, setConfirmRemove266] = useState(""); // i266 destination removal is two-step, never one tap
  useEffect(() => {
    try { setList(normalisePayoutMethods(JSON.parse(localStorage.getItem(DEVICE_KEY) || "[]"))); } catch { /* fresh device */ }
    if (user) fetchMyPayoutMethods(user.uid).then((rows) => { if (rows.length) { setList(rows); setSynced(true); } }).catch(() => {});
  }, [user]);
  async function persist(next: PayoutMethod[]) {
    const clean = normalisePayoutMethods(next);
    setList(clean);
    try { localStorage.setItem(DEVICE_KEY, JSON.stringify(clean)); } catch { /* device full */ }
    if (user) {
      try { await saveMyPayoutMethods(user.uid, clean); setSynced(true); return true; }
      catch { setSynced(false); setErrs(["paySyncFail"]); return false; } // i399 badge stops claiming synced
    }
    return true;
  }
  async function add() {
    const e = validatePayoutMethod(method, holder, account);
    if (list.length >= MAX_PAYOUT_METHODS) e.push("payErrMax");
    setErrs(e); if (e.length) return;
    const item = makePayoutMethod(method, holder, account, list.length === 0);
    if (await persist([...list, item])) { setHolder(""); setAccount(""); } // i399 inputs kept on sync fail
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
            {/* i290 removing default promotes next, never zero-default; comment never rendered */}{confirmRemove266 === m.id
              ? <button className="btn btn-ghost" style={{ padding: "6px 12px", fontSize: 13, color: "#b91c1c" }}
                  aria-label={t("payRemove") + " " + m.method + " " + m.masked}
                  onClick={() => { const rest = list.filter((x) => x.id !== m.id); persist(rest.length && !rest.some((x) => x.isDefault) ? withDefault(rest, rest[0].id) : rest); setConfirmRemove266(""); }}>{t("payRemove")}?</button>
              : <button className="btn btn-ghost" style={{ padding: "6px 12px", fontSize: 13 }}
                  aria-label={t("payRemove") + " " + m.method + " " + m.masked}
                  onClick={() => setConfirmRemove266(m.id)}>{t("payRemove")}</button>}
          </span>
        </div>
      ))}
      {list.length === 0 && <p style={gray}>{t("payEmpty")}</p>}
      <div style={{ margin: "14px 0" }}><PayoutPicker75 value={method} onChange={setMethod} label={t("preferred75")} cols={3} /></div>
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
      await signOut(auth);
      ["bhuiyan-applied","bhuiyan-withdrawn98","bhuiyan-saved-campaigns","bhuiyan-payout-methods","bhuiyan-wallet131","bhuiyan-iftopia-chats206"].forEach((k) => { try { localStorage.removeItem(k); } catch {} });
      try { Object.keys(localStorage).filter((k) => (k.startsWith("bhuiyan-iftopia-chats206-") || k.startsWith("bhuiyan-apply-draft314:"))).forEach((k) => localStorage.removeItem(k)); if (user) localStorage.setItem("bhuiyan-chat-sealed238", user.uid); } catch {} // i266 every sign-out path clears UID chat keys + seal, shared device safe
      setMsg(t("secSignedOut"));
    } catch { setMsg(t("secResetFail")); } // i399 inline
  }
  return (
    <div className="panel" style={{ marginBottom: 18 }}>
      <h3>🔐 {t("secTitle")}</h3>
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
                <td style={{ padding: "8px 10px" }}>${r.quote.toLocaleString("en-US")}</td>
                <td style={{ padding: "8px 10px" }}>{r.expectedViews ? "~" + r.expectedViews.toLocaleString("en-US") : "—"}</td>
                <td style={{ padding: "8px 10px" }}>{per ? "$" + per.toLocaleString("en-US") : "—"}</td>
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
  const { t } = useLang(); const router = useRouter(); const [err399, setErr399] = useState("");
  function clone() {
    try { localStorage.setItem("bhuiyan-campaign-draft", JSON.stringify(cloneDraft(campaign))); } catch { setErr399(t("loadErr98")); return; } // i399 no phantom navigate
    router.push("/campaigns");
  }
  return (
    <span style={{ display: "inline-flex", flexDirection: "column", gap: 6 }}>
      <button className="btn btn-ghost" onClick={clone}>⧉ {t("cloneBtn")}</button>
      {err399 && <span className="err" role="alert">{err399}</span>}
      <span style={{ ...gray, fontSize: 13, maxWidth: 340 }}>{t("cloneNote")}</span>
    </span>
  );
}

