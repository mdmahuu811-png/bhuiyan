"use client";
// Iteration 75 Settings — exact Ajgubi pattern: narrower centered column,
// segmented 4 equal icon tabs Account/Notifications/Payout/Security.
// Promoter-only, no role-switch card. Payout = owner six methods with
// real logos. Display only, no real money movement.
import { useEffect, useState } from "react";
import { DashShell } from "@/components/dash";
import { LANGS, useLang, Lang } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { LineIcon } from "@/components/line-icon";
import { SegTabs74 } from "@/components/ajgubi74";
import { PayoutPicker75, PAY75_TINT, BankFields83, type Bank83 } from "@/components/pay75";
import { Drop76 } from "@/components/inner76";
import { districts, thanas } from "@/lib/data";

const PREFS = ["campaign", "application", "payment", "digest", "work", "message", "promo", "sound"] as const;
type Pref = (typeof PREFS)[number];

export default function P() {
  const { lang, setLang, t } = useLang();
  const { user } = useAuth();
  const [tab, setTab] = useState("account");
  const [msg, setMsg] = useState("");
  const [name, setName] = useState(""); const [email, setEmail] = useState("");
  const [phone, setPhone] = useState(""); const [loc, setLoc] = useState(""); const [bio, setBio] = useState("");
  const [username, setUsername] = useState("");
  const [notify, setNotify] = useState<Record<Pref, boolean>>(
    { campaign: true, application: true, payment: true, digest: true, work: true, message: true, promo: true, sound: true });
  const [payMode, setPayMode] = useState("escrow");
  const [method, setMethod] = useState("bKash"); const [payNum, setPayNum] = useState("");
  const [bank, setBank] = useState<Bank83>({ bankName: "", bankBranch: "", bankHolder: "" });
  const [show, setShow] = useState([false, false]);
  const [district, setDistrict] = useState("Dhaka"); const [thana, setThana] = useState("Mirpur");
  const [newPass, setNewPass] = useState(""); const [confirmPass, setConfirmPass] = useState("");
  useEffect(() => {
    if (user) { setName((v) => v || user.name || ""); setEmail((v) => v || user.email || ""); }
    try {
      const s = JSON.parse(localStorage.getItem("bhuiyan-settings75") || "{}");
      if (s.phone) setPhone(s.phone); if (s.loc) setLoc(s.loc); if (s.bio) setBio(s.bio);
      if (s.username) setUsername(s.username); if (s.notify) setNotify((n) => ({ ...n, ...s.notify }));
      if (s.payMode) setPayMode(s.payMode); if (s.method) setMethod(s.method); if (s.payNum) setPayNum(s.payNum); if (s.bank) setBank(s.bank);
    } catch {}
  }, [user]);
  const persist = () => {
    try { localStorage.setItem("bhuiyan-settings75", JSON.stringify(
      { phone, loc, bio, username, notify, payMode, method, payNum, bank })); } catch {}
    setMsg(t("savedAccount73"));
  };
  const toggle = (k: Pref, label: string, sub: string) => (
    <div className="pf73-toggle-row" key={k}><span><b>{label}</b><small>{sub}</small></span>
      <button type="button" role="switch" aria-checked={notify[k]} aria-label={label}
        className={`pf73-switch${notify[k] ? " on" : ""}`}
        onClick={() => setNotify({ ...notify, [k]: !notify[k] })}><i /></button></div>
  );
  const field = (id: string, label: string, icon: string, val: string, set: (v: string) => void, ph = "", type = "text", disabled = false) => (
    <div className="pf73-field"><label className="pf73-lbl" htmlFor={id}>{label}</label>
      <span className="pf73-inwrap"><LineIcon name={icon} size={17} />
        <input id={id} className="pf73-input" type={type} value={val} placeholder={ph} disabled={disabled} style={disabled ? { background: "#f1f5f9", color: "#94a3b8" } : undefined}
          onChange={(e) => set(e.target.value)} /></span></div>
  );
  const card = (title: string, sub: string, body: React.ReactNode, badge?: React.ReactNode) => (
    <section className="card74 st75-card">
      <div className="st75-cardhead"><span><h3>{title}</h3><p className="sub74">{sub}</p></span>{badge}</div>
      {body}
    </section>
  );
  const saveBtn = (label: string, icon = "save") => (
    <p className="st75-save"><button className="btn btn-purple btn74" onClick={persist}>
      <LineIcon name={icon} size={17} />{label}</button></p>
  );
  const passField = (i: number, label: string, helper?: string) => (
    <div className="pf73-field st75-pass">
      <label className="pf73-lbl" htmlFor={"st-pass" + i}>{label}</label>
      <span className="pf73-inwrap"><LineIcon name="lock" size={17} />
        <input id={"st-pass" + i} className="pf73-input" type={show[i] ? "text" : "password"} autoComplete="off"
          value={i === 0 ? newPass : confirmPass} onChange={(e) => (i === 0 ? setNewPass : setConfirmPass)(e.target.value)} />
        <button type="button" className="st75-eye" aria-label={show[i] ? t("hide75") : t("show75")}
          onClick={() => setShow(show.map((v, j) => (j === i ? !v : v)))}>
          <LineIcon name="eye" size={18} /></button></span>
      {helper && <small className="pf73-help">{helper}</small>}
    </div>
  );
  const tint = PAY75_TINT[method] || PAY75_TINT.bKash;
  return (
    <DashShell title={t("settings")} sub={t("settingsSub75")}>
      <div className="st75">
        <div className="tabs74 st75-tabs">
          <SegTabs74 label={t("settings")} value={tab} onChange={setTab} tabs={[
            { id: "account", label: t("account74"), icon: "user" },
            { id: "notifications", label: t("notifications74"), icon: "bell" },
            { id: "payout", label: t("payoutTab74"), icon: "wallet" },
            { id: "security", label: t("security74"), icon: "shield" },
          ]} />
        </div>
        {msg && <div className="ok" role="status" style={{ marginBottom: 18 }}>{msg}</div>}
        {tab === "account" && <>
          {card(t("accountInfo75"), t("accountInfoSub75"), <>
            <div className="pf73-grid">
              {field("st-name", t("fullName75"), "user", name, setName)}
              {field("st-email", t("emailAddr75"), "mail", email, setEmail, "", "email", true)}
              {field("st-phone", t("phoneNum75"), "phone", phone, setPhone, "01XXXXXXXXX", "tel")}
              <div className="pf73-field"><label className="pf73-lbl">{t("district76")}</label>
                <Drop76 label={t("district76")} value={district} onChange={(v) => { setDistrict(v); setThana((thanas[v] || [""])[0]); }}
                  options={districts.map((d) => ({ value: d, label: d }))} /></div>
              <div className="pf73-field"><label className="pf73-lbl">{t("thana76")}</label>
                <Drop76 label={t("thana76")} value={thana} onChange={setThana}
                  options={(thanas[district] || [thana]).map((d) => ({ value: d, label: d }))} /></div>
            </div>
            {saveBtn(t("saveChanges75"))}
          </>)}
          {card(t("customUrl75"), t("customUrlSub75"), <>
            <div className="pf73-field" style={{ maxWidth: 520 }}>
              <label className="pf73-lbl" htmlFor="st-username">{t("username73")}</label>
              <span className="pf73-inwrap"><span className="pf73-at">/promoter/</span>
                <input id="st-username" className="pf73-input" value={username} placeholder="yourusername"
                  onChange={(e) => setUsername(e.target.value)} /></span>
              <small className="pf73-help" style={{ display: "block", background: "#f5f3ff", borderRadius: 10, padding: "10px 12px", marginTop: 8 }}>bhuiyan-peach.vercel.app/promoter/{(username || "yourusername").toLowerCase().replace(/[^a-z0-9_]/g, "")}</small>
            </div>
            {saveBtn(t("saveUsername75"))}
          </>)}
          {card(t("lang52"), t("simple52Note"),
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>{LANGS.map((l) => (
              <button key={l.code} className={`pay ${lang === l.code ? "on" : ""}`} aria-pressed={lang === l.code}
                onClick={() => { setLang(l.code as Lang); setMsg(t("langSaved52")); }}>{l.label}</button>))}</div>)}
        </>}
        {tab === "notifications" && card(t("notifPrefs75"), t("notifPrefsSub75"), <>
          <h4 className="st75-subhead">{t("emailNotif73")}</h4>
          <div className="pf73-toggles">
            {toggle("campaign", t("newCampaignAlerts73"), t("newCampaignAlertsSub73"))}
            {toggle("application", t("applicationUpdates73"), t("applicationUpdatesSub73"))}
            {toggle("payment", t("paymentNotif75"), t("paymentNotifSub75"))}
            {toggle("digest", t("weeklyDigest73"), t("weeklyDigestSub73"))}
          </div>
          <h4 className="st75-subhead">{t("pushNotif75")}</h4>
          <div className="pf73-toggles">
            {toggle("work", t("orderUpdates75"), t("orderUpdatesSub75"))}
            {toggle("message", t("messageAlerts75"), t("messageAlertsSub75"))}
            {toggle("promo", t("promotional75"), t("promotionalSub75"))}
          </div>
          <h4 className="st75-subhead">{t("sound75")}</h4>
          <div className="pf73-toggles">{toggle("sound", t("notifSound75"), t("notifSoundSub75"))}</div>
          {saveBtn(t("savePrefs75"))}
        </>)}
        {tab === "payout" && card(t("paymentPrefs75"), t("paymentPrefsSub75"), <>
          <div className="st75-paymodes" role="radiogroup" aria-label={t("paymentPrefs75")}>
            {([["escrow", t("escrow75"), t("escrowSub75")], ["direct", t("direct75"), t("directSub75")]] as const).map(([id, title, sub]) => (
              <button type="button" key={id} role="radio" aria-checked={payMode === id}
                className={`st75-paymode${payMode === id ? " on" : ""}`} onClick={() => setPayMode(id)}>
                <span className="st75-check" aria-hidden>{payMode === id && <LineIcon name="check" size={14} />}</span>
                <span><b>{title}</b><small>{sub}</small></span>
              </button>))}
          </div>
          <h4 className="st75-subhead">{t("preferred75")}</h4>
          <PayoutPicker75 value={method} onChange={setMethod} label={t("preferred75")} cols={3} />
          <div className="pf73-paynum" style={{ background: tint.bg }}>
            {method === "Bank account" ? (
              <BankFields83 idPrefix="st" value={bank} onChange={(k, v) => setBank({ ...bank, [k]: v })}
                number={payNum} onNumber={setPayNum} />
            ) : (<>
            <div className="pf73-field">
              <label className="pf73-lbl" htmlFor="st-paynum">{method === "Bank account" ? t("bankNumber83") : method + " " + t("accountNumber73")}</label>
              <span className="pf73-inwrap"><LineIcon name="wallet" size={17} />
                <input id="st-paynum" className="pf73-input" value={payNum} placeholder="01XXXXXXXXX"
                  onChange={(e) => setPayNum(e.target.value)} /></span>
              <small className="pf73-help">{t("payHelper75").replace("{m}", method)}</small>
            </div></>)}
          </div>
          {saveBtn(t("savePayout75"), "wallet")}
        </>)}
        {tab === "security" && card(t("changePassword76"), t("changePassSub75"), <>
            {passField(0, t("newPass75"), t("passHelper75"))}
            {passField(1, t("confirmPass75"))}
            <p className="st75-save"><button className="btn btn-purple btn74" disabled={newPass.length < 8 || newPass !== confirmPass} onClick={persist}>
              <LineIcon name="shield" size={17} />{t("changePassword76")}</button></p>
            <h4 className="st75-subhead">{t("passwordTips76")}</h4>
            <ul style={{ color: "#64748b", lineHeight: 1.9, paddingLeft: 20, margin: 0 }}>
              <li>{t("passTip1_76")}</li><li>{t("passTip2_76")}</li><li>{t("passTip3_76")}</li>
            </ul>
          </>)}
      </div>
    </DashShell>
  );
}
