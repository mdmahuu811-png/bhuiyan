"use client";
// Iteration 90 Settings PX+functional (75 pattern kept).
// Iteration 75 Settings — exact Ajgubi pattern: narrower centered column,
// segmented 4 equal icon tabs Account/Notifications/Payout/Security.
// Promoter-only, no role-switch card. Payout = owner six methods with
// real logos. Display only, no real money movement.
import { useEffect, useRef, useState } from "react";
import { DashShell } from "@/components/dash";
import { LANGS, useLang, Lang } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { LineIcon } from "@/components/line-icon";
import { SegTabs74 } from "@/components/ajgubi74";
import { PayoutPicker75, PAY75_TINT } from "@/components/pay75";
import { Drop76 } from "@/components/inner76";
import { districts, thanas } from "@/lib/data";
import { usernameTakenByOther98 } from "@/lib/store";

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
  const [method, setMethod] = useState("bKash");
  const [payNums98, setPayNums98] = useState<Record<string, string>>({});
  const payNum = payNums98[method] || "";
  const setPayNum = (v: string) => setPayNums98((m) => ({ ...m, [method]: v }));
  const [bank, setBank] = useState({ bankName: "", bankBranch: "", bankHolder: "" });
  const [show, setShow] = useState([false, false, false]);
  const [district, setDistrict] = useState("Dhaka"); const [thana, setThana] = useState("Mirpur");
  const [newPass, setNewPass] = useState(""); const [confirmPass, setConfirmPass] = useState("");
  const [curPass, setCurPass] = useState(""); const [dirty, setDirty] = useState(false);
  const [err, setErr] = useState(""); const [emailVer, setEmailVer] = useState<boolean | null>(null);
  const [find97, setFind97] = useState(""); const [passBusy101, setPassBusy101] = useState(false); // i101 double password change guard
  const [quiet97, setQuiet97] = useState({ on: false, from: "22:00", to: "07:00" });
  const { demo } = useAuth();
  const loaded105 = useRef(false);
  useEffect(() => {
    if (loaded105.current) return; loaded105.current = true; // i105 stored settings load once, auth arrival never overwrites edits
    if (user) { setName((v) => v || user.name || ""); setEmail((v) => v || user.email || ""); }
    try {
      const s = JSON.parse(localStorage.getItem("bhuiyan-settings75") || "{}");
      const str102 = (v: unknown) => typeof v === "string" ? v : ""; // i102 non-string stored value never crashes .replace
      if (str102(s.phone)) setPhone(s.phone); if (str102(s.loc)) setLoc(s.loc); if (str102(s.bio)) setBio(s.bio);
      if (str102(s.username)) setUsername(s.username.toLowerCase()); if (s.notify && typeof s.notify === "object") setNotify((n) => { const o = { ...n }; for (const k of PREFS) if (typeof s.notify[k] === "boolean") o[k] = s.notify[k]; return o; }); // i101 non-boolean prefs never stick
      if (["escrow","direct"].includes(s.payMode)) setPayMode(s.payMode); // i104 stored payMode outside the two choices never sticks
      if (["bKash","Nagad","Binance"].includes(s.method)) setMethod(s.method); // i106 saved payout method actually restores (was swallowed by comment)
      const time103 = (v: unknown, fb: string) => { const m = typeof v === "string" && v.match(/^(\d{2}):(\d{2})$/); return m && +m[1] < 24 && +m[2] < 60 ? v as string : fb; }; // i103 99:99 quiet time never sticks
      if (s.quiet97 && typeof s.quiet97 === "object") setQuiet97({ on: s.quiet97.on === true, from: time103(s.quiet97.from, "22:00"), to: time103(s.quiet97.to, "07:00") });
      if (s.payNums98 && typeof s.payNums98 === "object") setPayNums98(Object.fromEntries(Object.entries(s.payNums98).filter(([k, v]) => ["bKash","Nagad","Binance"].includes(k) && typeof v === "string")) as Record<string, string>); else if (str102(s.payNum) && ["bKash","Nagad","Binance"].includes(s.method)) setPayNums98({ [s.method]: s.payNum }); // i102 exact-three stored numbers only
      if (str102(s.name)) setName(s.name); if (str102(s.district)) setDistrict(s.district); if (str102(s.thana)) setThana(s.thana);
    } catch {}
  }, [user]);
  const RESERVED90 = ["admin","bhuiyan","settings","profile","dashboard","login","signup","campaigns","earnings","orders","applications","iftopia","support","help","api","rahimuddin","fatemaakter","tanvirhasan","sharminsultana","arifulislam","nusratjahan","kamalhossain","priyadas","mehedirabbi"];
  const userState = !username ? "empty" : !/^[a-z0-9_]{3,30}$/.test(username) ? "bad" : RESERVED90.includes(username) ? "taken" : "ok";
  const [userCheck98, setUserCheck98] = useState<"idle" | "checking" | "free" | "taken" | "unknown">("idle");
  useEffect(() => {
    if (userState !== "ok") { setUserCheck98("idle"); return; }
    if (!user) { setUserCheck98("unknown"); return; }
    setUserCheck98("checking");
    let alive100 = true; const id = setTimeout(() => { usernameTakenByOther98(username, user.uid)
      .then((taken) => { if (alive100) setUserCheck98(taken === null ? "unknown" : taken ? "taken" : "free"); }); }, 400); // i100 race guard
    return () => { alive100 = false; clearTimeout(id); };
  }, [username, userState, user]);
  const mask90 = (v: string) => v.length > 3 ? "••• •••" + v.slice(-3) : "•••";
  const nameMismatch90 = false; // i101 bank removed
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);
  useEffect(() => { (async () => { try {
    const { auth } = await import("@/lib/firebase");
    setEmailVer(auth.currentUser ? auth.currentUser.emailVerified : null);
  } catch {} })(); }, [user]);
  // Iteration 98: save validates only its own tab (an invalid payout
  // no longer blocks saving notifications), and name/district/thana
  // + per-method payout numbers actually persist.
  const persist = (scope98: string = tab) => {
    if (scope98 === "account") {
      if (phone && !/^01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g, ""))) { setErr(t("phoneBad90")); return; }
      if (username && userCheck98 === "checking") { setErr(t("checking98")); return; } // i100 never save mid-check
      if (username && (userState !== "ok" || userCheck98 === "taken")) { setErr(t("usernameBad90")); return; }
    }
    if (scope98 === "notifications" && quiet97.on && (!quiet97.from || !quiet97.to || quiet97.from === quiet97.to)) { setErr(t("quietSame98")); return; } // i101 empty quiet time invalid
    if (scope98 === "payout" && payNum) {
      const bad = ["bKash", "Nagad"].includes(method) ? !/^01[3-9]\d{8}$/.test(payNum.replace(/[\s-]/g, "")) : !/^\S{6,}$/.test(payNum.trim()); // i102 Binance id has no spaces // i101 exact-three
      if (bad) { setErr(t("payoutBad90")); return; }
    }
    try { localStorage.setItem("bhuiyan-settings75", JSON.stringify(
      { phone, loc, bio, username, notify, payMode, method, payNum, payNums98, quiet97, name, district, thana })); } // i102 bank legacy never re-saved
    catch { setErr(t("saveFail98")); return; } // i99 BUG: failed save was shown as saved
    setErr(""); setDirty(false); setMsg(t("savedAccount73"));
  };
  const toggle = (k: Pref, label: string, sub: string) => (
    <div className="pf73-toggle-row" key={k}><span><b>{label}</b><small>{sub}</small></span>
      <button type="button" role="switch" aria-checked={notify[k]} aria-label={label}
        className={`pf73-switch${notify[k] ? " on" : ""}`}
        onClick={() => { setDirty(true); setNotify({ ...notify, [k]: !notify[k] }); }}><i /></button></div>
  );
  const field = (id: string, label: string, icon: string, val: string, set: (v: string) => void, ph = "", type = "text", disabled = false) => (
    <div className="pf73-field"><label className="pf73-lbl" htmlFor={id}>{label}</label>
      <span className="pf73-inwrap"><LineIcon name={icon} size={17} />
        <input id={id} className="pf73-input" type={type} value={val} placeholder={ph} disabled={disabled} style={disabled ? { background: "#f1f5f9", color: "#94a3b8" } : undefined}
          onChange={(e) => { setDirty(true); set(e.target.value); }} /></span></div>
  );
  const card = (title: string, sub: string, body: React.ReactNode, badge?: React.ReactNode) => (
    <section className="card74 st75-card">
      <div className="st75-cardhead"><span><h3>{title}</h3><p className="sub74">{sub}</p></span>{badge}</div>
      {body}
    </section>
  );
  const saveBtn = (label: string, icon = "save", scope98?: string) => (
    <p className="st75-save"><button className="btn btn-purple btn74 st90-savebtn" onClick={() => persist(scope98)}>
      <LineIcon name={icon} size={17} />{label}</button></p>
  );
  const passField = (i: number, label: string, helper?: string) => (
    <div className="pf73-field st75-pass">
      <label className="pf73-lbl" htmlFor={"st-pass" + i}>{label}</label>
      <span className="pf73-inwrap"><LineIcon name="lock" size={17} />
        <input id={"st-pass" + i} className="pf73-input" type={show[i] ? "text" : "password"}
          value={i === 0 ? curPass : i === 1 ? newPass : confirmPass} autoComplete={i === 0 ? "current-password" : "new-password"} onChange={(e) => (i === 0 ? setCurPass : i === 1 ? setNewPass : setConfirmPass)(e.target.value)} />
        <button type="button" className="st75-eye" aria-label={show[i] ? t("hide75") : t("show75")}
          onClick={() => setShow(show.map((v, j) => (j === i ? !v : v)))}>
          <LineIcon name="eye" size={18} /></button></span>
      {helper && <small className="pf73-help">{helper}</small>}
    </div>
  );
  const tint = PAY75_TINT[method] || PAY75_TINT.bKash;
  return (
    <DashShell title={t("settings")} sub={t("settingsSub75")}>
      <div className="st75 st90 st118">
        <div className="st97-find">
          <span className="pf73-inwrap"><LineIcon name="search" size={17} />
            <input className="pf73-input" value={find97} onChange={(e) => setFind97(e.target.value)}
              placeholder={t("findSetting97")} aria-label={t("findSetting97")} /></span>
          {find97.trim() && (() => {
            const entries: [string, string, string, string][] = [
              ["account", t("account74"), "name username phone email district language", "st-name"],
              ["notifications", t("notifications74"), "notification alert digest sound quiet hours", "st-quiet98"],
              ["payout", t("payoutTab74"), "payout bkash nagad binance money", "st-paynum"],
              ["security", t("security74"), "password security login", "st-pass0"],
            ];
            const q = find97.trim().toLowerCase();
            const hits = entries.filter(([, label, keys]) => q.split(/\s+/).every((w) => label.toLowerCase().includes(w) || keys.includes(w))); // i100 multi-word find
            return <div className="st97-hits">{hits.length
              ? hits.map(([id, label, , focus98]) => <button type="button" key={id} className="btn btn-ghost earn97-mini"
                  onClick={() => { setTab(id); setFind97("");
                    setTimeout(() => (document.getElementById(focus98) || document.querySelector(".st75-card input"))?.focus(), 80); }}>{label} →</button>)
              : <small className="pf73-help">{t("noSetting97")}</small>}</div>;
          })()}
        </div>
        <div className="tabs74 st75-tabs">
          <SegTabs74 label={t("settings")} value={tab} onChange={setTab} tabs={[
            { id: "account", label: t("account74"), icon: "user" },
            { id: "notifications", label: t("notifications74"), icon: "bell" },
            { id: "payout", label: t("payoutTab74"), icon: "wallet" },
            { id: "security", label: t("security74"), icon: "shield" },
          ]} />
        </div>
        {dirty && <div className="st90-unsaved" role="status">● {t("unsaved90")}</div>}
        {err && <div className="st90-errbox" role="alert">{err}</div>}
        {msg && <div className="ok" role="status" style={{ marginBottom: 18 }}>{msg}</div>}
        {tab === "account" && <>
          {card(t("accountInfo75"), t("accountInfoSub75"), <>
            <div className="pf73-grid">
              {field("st-name", t("fullName75"), "user", name, setName)}
              {field("st-email", t("emailAddr75"), "mail", email, setEmail, "", "email", true)}
              {field("st-phone", t("phoneNum75"), "phone", phone, setPhone, "01XXXXXXXXX", "tel")}
              <div className="pf73-field st90-verif">
                <span className={emailVer ? "st90-badge ok" : "st90-badge"}>{t("emailAddr75")}: {demo ? t("demoAcct90") : emailVer ? t("verified90") : t("notVerified90")}</span>
                {!demo && user && emailVer === false && <button type="button" className="st90-link" onClick={async () => {
                  try { const { auth } = await import("@/lib/firebase"); const { sendEmailVerification } = await import("firebase/auth");
                    if (auth.currentUser) { await sendEmailVerification(auth.currentUser); setMsg(t("verifSent90")); } }
                  catch { setErr(t("verifFail90")); } }}>{t("resendVerif90")}</button>}
                <span className="st90-badge">{t("phoneNum75")}: {phone ? t("phoneVerif90") : t("phoneAdd90")}</span>
              </div>
              <div className="pf73-field"><label className="pf73-lbl">{t("district76")}</label>
                <Drop76 label={t("district76")} value={district} onChange={(v) => { setDirty(true); setDistrict(v); setThana((thanas[v] || [""])[0]); }}
                  options={districts.map((d) => ({ value: d, label: d }))} /></div>
              <div className="pf73-field"><label className="pf73-lbl">{t("thana76")}</label>
                <Drop76 label={t("thana76")} value={thana} onChange={(v) => { setDirty(true); setThana(v); }}
                  options={(thanas[district] || [thana]).map((d) => ({ value: d, label: d }))} /></div>
            </div>
            {saveBtn(t("saveChanges75"))}
          </>)}
          {card(t("customUrl75"), t("customUrlSub75"), <>
            <div className="pf73-field" style={{ maxWidth: 520 }}>
              <label className="pf73-lbl" htmlFor="st-username">{t("username73")}</label>
              <span className="pf73-inwrap st117-user"><span className="pf73-at">/promoter/</span>
                <input id="st-username" className="pf73-input" value={username} placeholder="yourusername"
                  onChange={(e) => { setDirty(true); setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "")); }} /></span>
              <small className="pf73-help" style={{ display: "block", background: "#f5f3ff", borderRadius: 10, padding: "10px 12px", marginTop: 8 }}>bhuiyan-peach.vercel.app/promoter/{username || "yourusername"}</small>
              {username && <small className={userState === "ok" && userCheck98 !== "taken" ? "st90-ok" : "st90-err"} role="status">{
                userState !== "ok" ? t(userState === "taken" ? "usernameTaken90" : "usernameBad90")
                : userCheck98 === "checking" ? t("checking98") : userCheck98 === "taken" ? t("usernameTaken90")
                : userCheck98 === "unknown" ? t("userUnknown98") : t("usernameFree90")}</small>}
            </div>
            <p className="st75-save"><button className="btn btn-purple btn74 st90-savebtn" disabled={userState !== "ok" || userCheck98 === "taken"} onClick={() => persist("account")}>
              <LineIcon name="save" size={17} />{t("saveUsername75")}</button></p>
          </>)}
          {card(t("lang52"), t("simple52Note"),
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>{LANGS.map((l) => (
              <button key={l.code} className={`pay ${lang === l.code ? "on" : ""}`} aria-pressed={lang === l.code}
                onClick={() => { setLang(l.code as Lang); setMsg(t("langSaved52")); }}>{l.label}</button>))}</div>)}
        </>}
        {tab === "notifications" && card(t("notifPrefs75"), t("notifPrefsSub75"), <>
          <p className="pf73-help" style={{ margin: "0 0 14px" }}>{t("notifCanon90")}</p>
          <h4 className="st75-subhead">{t("emailNotif73")}</h4>
          <div className="pf73-toggles">
            {toggle("campaign", t("newCampaignAlerts73"), t("newCampaignAlertsSub73"))}
            {toggle("application", t("applicationUpdates73"), t("applicationUpdatesSub73"))}
            {toggle("payment", t("paymentNotif75"), t("paymentNotifSub75"))}
            {toggle("digest", t("weeklyDigest73"), t("weeklyDigestSub73"))}
          </div>
          <h4 className="st75-subhead">{t("quiet97")}</h4>
          <div className="pf73-toggle-row"><span><b>{t("quiet97")}</b><small>{t("quietSub97")}</small></span>
            <button type="button" id="st-quiet98" role="switch" aria-checked={quiet97.on} aria-label={t("quiet97")}
              className={`pf73-switch${quiet97.on ? " on" : ""}`}
              onClick={() => { setDirty(true); setQuiet97({ ...quiet97, on: !quiet97.on }); }}><i /></button></div>
          {quiet97.on && <p className="pf73-help" style={{ margin: "0 0 8px" }}>{t("quietSummary98").replace("{from}", quiet97.from).replace("{to}", quiet97.to)}</p>}
          {quiet97.on && <div className="st97-quiet">
            <label>{t("quietFrom97")} <input type="time" className="pf73-input" value={quiet97.from}
              onChange={(e) => { setDirty(true); setQuiet97({ ...quiet97, from: e.target.value }); }} /></label>
            <label>{t("quietTo97")} <input type="time" className="pf73-input" value={quiet97.to}
              onChange={(e) => { setDirty(true); setQuiet97({ ...quiet97, to: e.target.value }); }} /></label>
          </div>}
          <h4 className="st75-subhead">{t("sound75")}</h4>
          <div className="pf73-toggles">{toggle("sound", t("notifSound75"), t("notifSoundSub75"))}</div>
          {saveBtn(t("savePrefs75"), "save", "notifications")}
        </>)}
        {tab === "payout" && card(t("paymentPrefs75"), t("paymentPrefsSub75"), <>
          <div className="st75-paymodes" role="radiogroup" aria-label={t("paymentPrefs75")}>
            {([["escrow", t("escrow75"), t("escrowSub75")], ["direct", t("direct75"), t("directSub75")]] as const).map(([id, title, sub]) => (
              <button type="button" key={id} role="radio" aria-checked={payMode === id}
                className={`st75-paymode${payMode === id ? " on" : ""}`} onClick={() => { setDirty(true); setPayMode(id); }}>
                <span className="st75-check" aria-hidden>{payMode === id && <LineIcon name="check" size={14} />}</span>
                <span><b>{title}</b><small>{sub}</small></span>
              </button>))}
          </div>
          <h4 className="st75-subhead">{t("preferred75")}</h4>
          <PayoutPicker75 value={method} onChange={(v) => { setDirty(true); setMethod(v); }} label={t("preferred75")} cols={3} />
          <div className="pf73-paynum" style={{ background: tint.bg }}>
            <>
            <div className="pf73-field">
              <label className="pf73-lbl" htmlFor="st-paynum">{method + " " + t("accountNumber73")}</label>
              <span className="pf73-inwrap"><LineIcon name="wallet" size={17} />
                <input id="st-paynum" className="pf73-input" value={payNum} placeholder="01XXXXXXXXX"
                  onChange={(e) => { setDirty(true); setPayNum(e.target.value); }} /></span>
              <small className="pf73-help">{t("payHelper75").replace("{m}", method)}</small>
            </div></>
          </div>
          {payNum && <p className="pf73-help" style={{ marginTop: 12 }}>{method}: <b>{mask90(payNum)}</b> · {t("maskNote90")}</p>}
          <p className={nameMismatch90 ? "st90-err" : "pf73-help"} role={nameMismatch90 ? "alert" : undefined} style={{ marginTop: 8 }}>{t("nameMatch90")}</p>
          {saveBtn(t("savePayout75"), "wallet", "payout")}
        </>)}
        {tab === "security" && card(t("changePassword76"), t("changePassSub75"), <>
            {passField(0, t("currentPass90"))}
            {passField(1, t("newPass75"), t("passHelper75"))}
            {passField(2, t("confirmPass75"))}
            {newPass && newPass === curPass && <p className="st90-err" role="alert">{t("passSame90")}</p>}
            {newPass && (() => { const score98 = (newPass.length >= 8 ? 1 : 0) + (/[a-zA-Z]/.test(newPass) ? 1 : 0)
              + (/\d/.test(newPass) ? 1 : 0) + (newPass.length >= 12 || /[^a-zA-Z0-9]/.test(newPass) ? 1 : 0);
              return <div className="st98-passbar" role="status" aria-label={t("passStrength98")}>
                <span><i style={{ width: (score98 * 25) + "%" }} /></span>
                <small>{t("passStrength98")}: {t(score98 <= 1 ? "weak98" : score98 === 2 ? "fair98" : "strong98")}</small></div>; })()}
            <p className="st75-save"><button className="btn btn-purple btn74 st90-savebtn" disabled={passBusy101 || !curPass || newPass.length < 8 || !/[a-zA-Z]/.test(newPass) || !/\d/.test(newPass) || newPass !== confirmPass || newPass === curPass} onClick={async () => { if (passBusy101) return; setPassBusy101(true);
              setErr("");
              if (demo || !user) { setMsg(t("passDemo90")); setCurPass(""); setNewPass(""); setConfirmPass(""); setPassBusy101(false); return; }
              try {
                const { auth } = await import("@/lib/firebase");
                const { EmailAuthProvider, reauthenticateWithCredential, updatePassword } = await import("firebase/auth");
                const u = auth.currentUser; if (!u || !u.email) throw new Error("no-user");
                await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, curPass));
                await updatePassword(u, newPass);
                setMsg(t("passChanged90")); setCurPass(""); setNewPass(""); setConfirmPass("");
              } catch { setErr(t("passWrong90")); } finally { setPassBusy101(false); }
            }}>
              <LineIcon name="shield" size={17} />{t("changePassword76")}</button></p>
            <h4 className="st75-subhead">{t("passwordTips76")}</h4>
            <ul style={{ color: "#64748b", lineHeight: 1.9, paddingLeft: 20, margin: 0 }}>
              <li>{t("passTip1_76")}</li><li>{t("passTip2_76")}</li><li>{t("passTip3_76")}</li>
            </ul>
            <h4 className="st75-subhead st118-dangerhead">{t("danger118")}</h4>
            <p className="pf73-help">{t("dangerSub118")}</p>
            <p className="st75-save"><button type="button" className="btn btn-ghost st118-dangerbtn"
              onClick={() => setErr(t("dangerSub118"))}>{t("deleteAcct118")}</button></p>
          </>)}
        {card(t("profileLink118"), t("profileLinkSub118"), <>
          <p className="pf73-help st118-linktxt">bhuiyan-peach.vercel.app/promoter/{username || "yourusername"}</p>
          <p className="st75-save"><button type="button" className="btn btn-purple btn74 st90-savebtn" onClick={async () => {
            const url118 = "https://bhuiyan-peach.vercel.app/promoter/" + (username || "yourusername");
            try { await navigator.clipboard.writeText(url118); setMsg(t("copied118")); }
            catch { setErr(url118); } /* i118 clipboard denied never crashes, link shown instead */
          }}><LineIcon name="share" size={17} />{t("copy118")}</button></p>
        </>)}
      </div>
    </DashShell>
  );
}
