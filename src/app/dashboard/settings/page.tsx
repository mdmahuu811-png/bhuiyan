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
import { PayoutPicker75, PAY75_TINT } from "@/components/pay75";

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
  const [show, setShow] = useState([false, false, false]);
  const [delOpen, setDelOpen] = useState(false);
  useEffect(() => {
    if (user) { setName((v) => v || user.name || ""); setEmail((v) => v || user.email || ""); }
    try {
      const s = JSON.parse(localStorage.getItem("bhuiyan-settings75") || "{}");
      if (s.phone) setPhone(s.phone); if (s.loc) setLoc(s.loc); if (s.bio) setBio(s.bio);
      if (s.username) setUsername(s.username); if (s.notify) setNotify((n) => ({ ...n, ...s.notify }));
      if (s.payMode) setPayMode(s.payMode); if (s.method) setMethod(s.method); if (s.payNum) setPayNum(s.payNum);
    } catch {}
  }, [user]);
  const persist = () => {
    try { localStorage.setItem("bhuiyan-settings75", JSON.stringify(
      { phone, loc, bio, username, notify, payMode, method, payNum })); } catch {}
    setMsg(t("savedAccount73"));
  };
  const toggle = (k: Pref, label: string, sub: string) => (
    <div className="pf73-toggle-row" key={k}><span><b>{label}</b><small>{sub}</small></span>
      <button type="button" role="switch" aria-checked={notify[k]} aria-label={label}
        className={`pf73-switch${notify[k] ? " on" : ""}`}
        onClick={() => setNotify({ ...notify, [k]: !notify[k] })}><i /></button></div>
  );
  const field = (id: string, label: string, icon: string, val: string, set: (v: string) => void, ph = "", type = "text") => (
    <div className="pf73-field"><label className="pf73-lbl" htmlFor={id}>{label}</label>
      <span className="pf73-inwrap"><LineIcon name={icon} size={17} />
        <input id={id} className="pf73-input" type={type} value={val} placeholder={ph}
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
        <input id={"st-pass" + i} className="pf73-input" type={show[i] ? "text" : "password"} autoComplete="off" />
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
              {field("st-email", t("emailAddr75"), "mail", email, setEmail, "", "email")}
              {field("st-phone", t("phoneNum75"), "phone", phone, setPhone, "01XXXXXXXXX", "tel")}
              {field("st-loc", t("location75"), "pin", loc, setLoc, "City, Country")}
              <div className="pf73-field pf73-full">
                <label className="pf73-lbl" htmlFor="st-bio">{t("bio73")}</label>
                <textarea id="st-bio" className="pf73-input pf73-area" rows={3} value={bio}
                  placeholder="Tell us about yourself..." onChange={(e) => setBio(e.target.value)} />
              </div>
            </div>
            {saveBtn(t("saveChanges75"))}
          </>)}
          {card(t("customUrl75"), t("customUrlSub75"), <>
            <div className="pf73-field" style={{ maxWidth: 520 }}>
              <label className="pf73-lbl" htmlFor="st-username">{t("username73")}</label>
              <span className="pf73-inwrap"><span className="pf73-at">@</span>
                <input id="st-username" className="pf73-input" value={username} placeholder="yourusername"
                  onChange={(e) => setUsername(e.target.value)} /></span>
              <small className="pf73-help">{t("usernameHelper75").replace("{u}", (username || "yourusername").toLowerCase().replace(/[^a-z0-9_]/g, ""))}</small>
            </div>
            {saveBtn(t("saveUsername75"))}
          </>, <span className="st75-pro"><LineIcon name="crown" size={15} />{t("proFeature75")}</span>)}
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
            <div className="pf73-field">
              <label className="pf73-lbl" htmlFor="st-paynum">{method} {t("accountNumber73")}</label>
              <span className="pf73-inwrap"><LineIcon name="wallet" size={17} />
                <input id="st-paynum" className="pf73-input" value={payNum} placeholder="01XXXXXXXXX"
                  onChange={(e) => setPayNum(e.target.value)} /></span>
              <small className="pf73-help">{t("payHelper75").replace("{m}", method)}</small>
            </div>
          </div>
          {saveBtn(t("savePayout75"), "wallet")}
        </>)}
        {tab === "security" && <>
          {card(t("changePass75"), t("changePassSub75"), <>
            {passField(0, t("currentPass75"))}
            {passField(1, t("newPass75"), t("passHelper75"))}
            {passField(2, t("confirmPass75"))}
            {saveBtn(t("updatePass75"), "shield")}
          </>)}
          {card(t("twoFa75"), t("twoFaSub75"),
            <div className="st75-row">
              <span className="st75-rowico"><LineIcon name="shield" size={22} /></span>
              <span className="st75-rowtxt"><b>{t("authApp75")}</b><small>{t("authAppSub75")}</small></span>
              <button className="btn btn-ghost btn74" onClick={() => setMsg(t("authAppSub75"))}>{t("enable75")}</button>
            </div>)}
          {card(t("sessions75"), t("sessionsSub75"),
            <div className="st75-row">
              <span className="st75-rowico"><LineIcon name="monitor" size={22} /></span>
              <span className="st75-rowtxt">
                <b>{t("currentSession75")} <span className="badge green">{t("active74")}</span></b>
                <small>{t("sessionMeta75")}</small><small>{t("lastActive75")}</small></span>
            </div>)}
          <section className="card74 st75-card st75-danger">
            <div className="st75-cardhead"><span><h3 className="st75-dangerh">{t("danger75")}</h3></span></div>
            <div className="st75-row">
              <span className="st75-rowtxt"><b>{t("deleteAcc75")}</b><small>{t("deleteSub75")}</small></span>
              <button className="btn btn74 st75-delbtn" onClick={() => setDelOpen(true)}>
                <LineIcon name="trash" size={17} />{t("deleteAcc75")}</button>
            </div>
          </section>
        </>}
      </div>
      {delOpen && (
        <div className="st75-modalwrap" role="dialog" aria-modal="true" aria-label={t("deleteAcc75")}>
          <div className="st75-modal">
            <h3>{t("deleteAcc75")}</h3>
            <p>{t("deleteSub75")}</p>
            <p className="st75-modalnote">{t("deleteNote75")}</p>
            <div className="st75-modalactions">
              <button className="btn btn-ghost btn74" onClick={() => setDelOpen(false)}>{t("cancel75")}</button>
              <button className="btn btn74 st75-delbtn" onClick={() => { setDelOpen(false); setMsg(t("deleteNote75")); }}>
                <LineIcon name="trash" size={17} />{t("deleteConfirm75")}</button>
            </div>
          </div>
        </div>
      )}
    </DashShell>
  );
}
