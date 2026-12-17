"use client";
// Iteration 150 Round-2 adversarial settings: auth-loading gate (no demo
// flash / wrong-scope saves), uid-scoped avatar+wallet reads, phone cache
// only after server success, serialized toggle writes with dirty guard,
// verified refresh on focus, one verified chip + one Resend.
// i149 kept: st149-identity LANGS.map signInGoogle149; i156 banner removed, Resend unguarded
// saveNotifPrefs passOpen wallet145-link st146-account
// st146-notifications st146-security, beforeunload unsaved90 guard.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { DashShell, initials156 } from "@/components/dash";
import { LANGS, useLang } from "@/lib/i18n";
import { useAuth, clearDeviceAccountState } from "@/lib/auth";
import { LineIcon } from "@/components/line-icon";
import { PayLogo75, PAY75 } from "@/components/pay75";
import { fetchNotifPrefs, saveNotifPrefs, fetchContactPhone149, saveContactPhone149, fetchMyCreator150, syncPayoutWallet177, requestAccountDeletion } from "@/lib/store";
import { defaultNotifPrefs, type NotifPrefs } from "@/lib/ops";
import { THEME_PREFS184, readTheme184, applyTheme184, type ThemePref184 } from "@/lib/theme184";
import { loadWallet150, persistWallet150, ready150, validDest150, holderOk150, mask150, profileKey150, normDigits150, type Wallet150 } from "@/lib/wallet150";

type Pref149 = "campaign" | "application" | "payment";
type Status150 = "" | "saving" | "account" | "device" | "fail";
const normPhone149 = (raw: string) => {
  let s = normDigits150(raw || "").replace(/[\s\-()]/g, "");
  if (s.startsWith("+880")) s = "0" + s.slice(4);
  else if (s.startsWith("00880")) s = "0" + s.slice(5);
  else if (s.startsWith("880")) s = "0" + s.slice(3);
  else if (s.startsWith("00")) s = "+" + s.slice(2);
  return s;
};
const validPhone149 = (s: string) => /^01[3-9]\d{8}$/.test(s) || /^\+\d{7,15}$/.test(s);

export default function P() {
  const { lang, setLang, t } = useLang();
  const { user, demo, loading, role } = useAuth();
  const [msg, setMsg] = useState(""); const [err, setErr] = useState("");
  const [phone, setPhone] = useState(""); const [phoneSaved, setPhoneSaved] = useState<string | null>(null);
  const [phoneBusy150, setPhoneBusy150] = useState(false);
  const [notify, setNotify] = useState<Record<Pref149, boolean>>({ campaign: true, application: true, payment: true });
  const [prefs149, setPrefs149] = useState<NotifPrefs>(defaultNotifPrefs);
  const [prefsLoaded150, setPrefsLoaded150] = useState(false);
  const [prefsErr150, setPrefsErr150] = useState(false);
  const [prefsReload150, setPrefsReload150] = useState(0);
  const [saveState, setSaveState] = useState<Status150>("");
  const [wallet149, setWallet149] = useState<{ def: string; masked: string; needsHolder: boolean } | null>(null);
  const [avatar149, setAvatar149] = useState("");
  const [profileName150, setProfileName150] = useState(""); const [username311, setUsername311] = useState(""); const [delReason311, setDelReason311] = useState(""); const [delSent311, setDelSent311] = useState(false); const [delBusy311, setDelBusy311] = useState(false);
  const [passOpen, setPassOpen] = useState(false);
  const [view162, setView162] = useState<"root"|"account"|"notifications"|"security"|"password"|"theme184"|"language187">("root");
  const [theme184, setTheme184] = useState<ThemePref184>("light");
  useEffect(() => { setTheme184(readTheme184()); }, []); // i184 saved theme // i162 nested drill-down
  const [show, setShow] = useState([false, false, false]);
  const [curPass, setCurPass] = useState(""); const [newPass, setNewPass] = useState(""); const [confirmPass, setConfirmPass] = useState("");
  const [passBusy101, setPassBusy101] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const [resendBusy150, setResendBusy150] = useState(false);
  const [emailVer150, setEmailVer150] = useState<boolean | null>(null);
  const [phoneErr152, setPhoneErr152] = useState(false);
  const [avatarErr152, setAvatarErr152] = useState(false); const [copied159, setCopied159] = useState(false);
  const phoneRef = useRef<HTMLInputElement>(null);
  const toggleQueue150 = useRef<Promise<void>>(Promise.resolve());
  const notifyTouched150 = useRef(false);
  const phoneTouched150 = useRef(false);
  const uid = user?.uid || null;
  const uidKey = uid || "demo";
  const providers = user?.providers || [];
  const hasGoogle = providers.includes("google.com");
  const hasPassword = providers.includes("password");
  const emailVer = user ? (emailVer150 ?? !!user.emailVerified) : null;
  // i182 one wallet-row derivation (local + account-synced copies agree).
  const walletRow182 = (w: Wallet150) => {
    const def = w.def && ready150(w.def, w) ? w.def : (PAY75.find((m) => ready150(m, w)) || "");
    return { def, masked: def ? mask150(def, w.nums[def]) : "",
      needsHolder: !def && PAY75.some((m) => m !== "Binance" && validDest150(m, w.nums[m] || "") && !holderOk150(w.holders[m])) };
  };
  // i182 fresh device: Settings wallet row syncs from the account too,
  // not only after a My Wallet/Earnings visit (Binance/Fiverr bar).
  useEffect(() => {
    if (loading || !uid) return;
    let alive = true;
    syncPayoutWallet177(uid, loadWallet150(uid)).then((merged) => {
      if (!alive) return; persistWallet150(uid, merged); setWallet149(walletRow182(merged));
    }).catch(() => { /* device copy already shown; Wallet visit retries */ });
    return () => { alive = false; };
  }, [uid, loading]); // eslint-disable-line react-hooks/exhaustive-deps

  // Scoped local reads only after auth resolves — no wrong-scope flash.
  useEffect(() => {
    if (loading) return;
    notifyTouched150.current = false; phoneTouched150.current = false;
    setPrefsLoaded150(false); setPrefsErr150(false); setSaveState("");
    setEmailVer150(null); setWallet149(null);
    try {
      const p = JSON.parse(localStorage.getItem(profileKey150(uid)) || "null");
      setAvatar149(typeof p?.avatarUrl === "string" && /^(data:image\/|https:\/\/)/.test(p.avatarUrl) ? p.avatarUrl : "");
      setProfileName150(typeof p?.name === "string" ? p.name : "");
      setWallet149(walletRow182(loadWallet150(uid))); // i182 one derivation, i152 Wallet-hero agreement kept
      const local = JSON.parse(localStorage.getItem(`bhuiyan-settings149:${uidKey}`) || "null");
      if (local?.notify) setNotify((n) => ({ ...n, ...local.notify }));
      if (typeof local?.phone === "string") { setPhone(local.phone); setPhoneSaved(local.phone); }
      else { setPhone(""); setPhoneSaved(user ? null : ""); }
      if (!user) setPrefsLoaded150(true);
    } catch { setWallet149({ def: "", masked: "", needsHolder: false }); if (!user) setPrefsLoaded150(true); }
  }, [uid, uidKey, loading]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (loading || !user) return;
    let alive = true;
    fetchNotifPrefs(user.uid).then((p) => { if (!alive) return; setPrefs149(p); setPrefsLoaded150(true); setPrefsErr150(false);
      if (!notifyTouched150.current) setNotify({ campaign: p.campaign, application: p.application, payment: p.payment }); })
      .catch(() => { if (alive) { setPrefsErr150(true); setPrefsLoaded150(true); } });
    // i151 identity agrees with Profile: server name/photo fill local gaps.
    fetchMyCreator150(user.uid).then(({ data: d, ok }) => { if (!alive || !ok || !d) return;
      const prof = (d.profile as Record<string, unknown>) || {};
      const nm = String(d.name || prof.name || "");
      if (nm) setProfileName150((cur) => cur || nm);
      if (typeof d.username === "string" && d.username) setUsername311(d.username); // i311 real username only
      if (typeof d.avatarUrl === "string" && /^(data:image\/|https:\/\/)/.test(d.avatarUrl))
        setAvatar149((cur) => cur || (d.avatarUrl as string)); }).catch(() => {});
    fetchContactPhone149(user.uid).then((ph) => { if (!alive) return; setPhoneErr152(false);
      if (!phoneTouched150.current) { if (ph) { setPhone(ph); setPhoneSaved(ph); } else setPhoneSaved((v) => v ?? ""); } })
      .catch(() => { if (alive) setPhoneErr152(true); }); // i152 load failure is not "no phone"
    return () => { alive = false; };
  }, [user, loading, prefsReload150]);
  useEffect(() => { if (phoneSaved === null || normPhone149(phone) === phoneSaved) return; const h = (e: BeforeUnloadEvent) => { e.preventDefault(); }; window.addEventListener("beforeunload", h); return () => window.removeEventListener("beforeunload", h); }, [phone, phoneSaved]); // unsaved90 phone guard
  useEffect(() => { if (!resendIn) return; const id = setTimeout(() => setResendIn(resendIn - 1), 1000); return () => clearTimeout(id); }, [resendIn]);
  // Auto-clear success status.
  useEffect(() => { if (saveState !== "account" && saveState !== "device") return;
    const id = setTimeout(() => setSaveState(""), 4000); return () => clearTimeout(id); }, [saveState]);
  // Email-verified refresh when returning to the tab.
  useEffect(() => {
    if (!user) return;
    const refresh = async () => {
      try {
        const { auth } = await import("@/lib/firebase");
        if (auth.currentUser) { await auth.currentUser.reload(); setEmailVer150(!!auth.currentUser.emailVerified); }
      } catch { /* keep last known */ }
    };
    const onVis = () => { if (document.visibilityState === "visible") refresh(); };
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", onVis);
    return () => { window.removeEventListener("focus", refresh); document.removeEventListener("visibilitychange", onVis); };
  }, [user]);

  useEffect(() => { // i152 returning from My Wallet/Profile tab refreshes identity + wallet row
    const refresh = () => { if (loading) return;
      try { const p = JSON.parse(localStorage.getItem(profileKey150(uid)) || "null");
        if (typeof p?.name === "string" && p.name) setProfileName150(p.name);
        if (typeof p?.avatarUrl === "string") { setAvatar149(/^(data:image\/|https:\/\/)/.test(p.avatarUrl) ? p.avatarUrl : ""); setAvatarErr152(false); }
        setWallet149(walletRow182(loadWallet150(uid)));
      } catch { /* keep last known */ } };
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, [uid, loading]);
  const cacheLocal = (patch: Record<string, unknown>) => {
    try {
      const cur = JSON.parse(localStorage.getItem(`bhuiyan-settings149:${uidKey}`) || "{}");
      localStorage.setItem(`bhuiyan-settings149:${uidKey}`, JSON.stringify({ ...cur, ...patch }));
    } catch { /* device cache only */ }
  };
  function toggle(k: Pref149) {
    if (!prefsLoaded150) return;
    notifyTouched150.current = true;
    const prev = notify; const next = { ...notify, [k]: !notify[k] };
    setNotify(next); setSaveState("saving");
    // Serialized writes: rapid toggles queue, never race each other.
    toggleQueue150.current = toggleQueue150.current.then(async () => {
      if (!user) { cacheLocal({ notify: next }); setSaveState("device"); return; }
      const full: NotifPrefs = { ...prefs149, ...next };
      try { await saveNotifPrefs(user.uid, full); setPrefs149(full); cacheLocal({ notify: next }); setSaveState("account"); }
      catch { setNotify((cur) => JSON.stringify(cur) === JSON.stringify(next) ? prev : cur); setSaveState("fail"); } // i152 newer toggle survives
    });
  }
  async function savePhone(raw?: string) {
    if (phoneBusy150) return;
    const v = normPhone149(raw ?? phone);
    if (v && !validPhone149(v)) { setErr(t("phoneBad149")); return; }
    setErr(""); setPhoneBusy150(true);
    try {
      if (user) await saveContactPhone149(user.uid, v); // cache ONLY after server success
      cacheLocal({ phone: v });
      setPhone(v); setPhoneSaved(v); phoneTouched150.current = false;
      setMsg(v ? (user ? t("statusSavedAccount150") : t("statusSavedDevice150")) : t("phoneRemoved150"));
    } catch { setErr(t("saveFail149")); }
    finally { setPhoneBusy150(false); }
  }
  async function resend() {
    if (resendIn || resendBusy150) return;
    setResendBusy150(true);
    try {
      const { auth } = await import("@/lib/firebase");
      const { sendEmailVerification } = await import("firebase/auth");
      if (!auth.currentUser) { setErr(t("verifFail90")); return; }
      await sendEmailVerification(auth.currentUser); setMsg(t("verifSent90")); setErr(""); setResendIn(60);
    } catch { setErr(t("verifFail90")); }
    finally { setResendBusy150(false); }
  }
  const passValid151 = !passBusy101 && !!curPass && newPass.length >= 8 && /\p{L}/u.test(newPass)
    && /\d/.test(newPass) && newPass === confirmPass && newPass !== curPass;
  async function changePass151() {
    if (!passValid151) return; setPassBusy101(true); setErr("");
    try {
      const { auth } = await import("@/lib/firebase");
      const { EmailAuthProvider, reauthenticateWithCredential, updatePassword } = await import("firebase/auth");
      const u = auth.currentUser; if (!u || !u.email) { setErr(t("passNoUser150")); return; }
      await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, curPass));
      await updatePassword(u, newPass);
      setMsg(t("passChanged90")); closePass150(); setView162("security");
    } catch (e) {
      const code = (e as { code?: string })?.code || "";
      setErr(t(code.includes("weak-password") ? "passWeak150"
        : code.includes("requires-recent-login") ? "passNoUser150"
        : /wrong-password|invalid-credential/.test(code) ? "passWrong150" : "passFail152")); // i152 network/limit is not "wrong password"
    } finally { setPassBusy101(false); }
  }
  const closePass150 = () => { setPassOpen(false); setCurPass(""); setNewPass(""); setConfirmPass(""); setShow([false, false, false]); };
  const toggleRow = (k: Pref149, label: string, sub: string, icon: string) => (
    <div className={`pf73-toggle-row st158-row st158-${k}`} key={k}><span className="st156-chip st158-chip"><LineIcon name={icon} size={18} /></span><span style={{ flex: 1 }}><b>{label}</b><small>{sub}</small></span>
      <span className="st158-state" aria-hidden>{notify[k] ? "On" : "Off"}</span>
      <button type="button" role="switch" aria-checked={notify[k]} aria-label={label} disabled={!prefsLoaded150}
        className={`pf73-switch${notify[k] ? " on" : ""}`} onClick={() => toggle(k)}><i /></button></div>
  );
  const passField = (i: number, label: string) => (
    <div className="pf73-field st75-pass">
      <label className="pf73-lbl" htmlFor={"st-pass" + i}>{label}</label>
      <span className="pf73-inwrap"><LineIcon name="lock" size={17} />
        <input id={"st-pass" + i} className="pf73-input" type={show[i] ? "text" : "password"}
          value={i === 0 ? curPass : i === 1 ? newPass : confirmPass}
          autoComplete={i === 0 ? "current-password" : "new-password"}
          onChange={(e) => (i === 0 ? setCurPass : i === 1 ? setNewPass : setConfirmPass)(e.target.value)} />
        <button type="button" className="st75-eye" aria-label={show[i] ? t("hide149") : t("show149")}
          onClick={() => setShow(show.map((v, j) => (j === i ? !v : v)))}><LineIcon name="eye" size={18} /></button></span>
    </div>
  );
  const card = (title: string, sub: string, body: React.ReactNode, id146?: string, badge?: React.ReactNode) => (
    <section className="card74 st75-card" id={id146}>
      <div className="st75-cardhead"><span><h3>{title}</h3><p className="sub74">{sub}</p></span>{badge}</div>{body}
    </section>
  );
  const resendBtn151 = (
    <button type="button" className="st90-link" disabled={!!resendIn || resendBusy150} onClick={resend}>
      {t("resend149")}{resendIn ? ` (${resendIn}s)` : ""}</button>);
  const authName152 = user?.name && user.name !== user.email && user.name !== "Member" ? user.name : "";
  const name = (profileName150 || authName152 || user?.name || (demo ? "Demo" : "")).trim(); // i157 same name source as sidebar
  const photo = avatarErr152 ? "" : avatar149 || user?.photoURL || "";
  const statusText150 = saveState === "saving" ? t("saving149")
    : saveState === "account" ? t("statusSavedAccount150")
    : saveState === "device" ? t("statusSavedDevice150")
    : saveState === "fail" ? t("statusFail150") : "";
  const back162 = (to: typeof view162, label: string) => (
    <button type="button" className="st162-back" onClick={() => { if (to !== "password") closePass150(); setView162(to); }}>
      <LineIcon name="back" size={18} />{label}</button>);
  const menu162 = (v: typeof view162, icon: string, title: string, sub: string) => (
    <button type="button" className="st162-menu" onClick={() => setView162(v)}>
      <span className="st156-chip"><LineIcon name={icon} size={18} /></span>
      <span style={{ flex: 1 }}><b>{title}</b><small>{sub}</small></span>
      <LineIcon name="chevR" size={18} /></button>);
  if (loading) return (
    <DashShell title={t("settings")} sub={t("settingsSub75")}>
      <div className="st75 st90 st118 st146-onepage" aria-busy="true">
        <div className="wallet149-skel" /><div className="wallet149-skel" /><div className="wallet149-skel" />
        <p role="status">{t("loading150")}</p>
      </div>
    </DashShell>);
  return (
    <DashShell title={t("settings")} sub={t("settingsSub75")}>
      <div className="st75 st90 st118 st146-onepage">
        <Link className="st149-identity" href="/dashboard/profile" aria-label={t("viewProfile149")}>
          <span className="st149-avatar">{photo ? <img src={photo} alt="" width={64} height={64} loading="lazy" decoding="async" onError={() => setAvatarErr152(true)} /> : initials156(name, demo && !user ? "D" : "P")}</span>
          <span style={{ flex: 1, minWidth: 0 }}><b className="st156-name">{name || t("account149")}</b>
            <small style={{ display: "block", color: "#64748b" }}>{username311 ? `@${username311} · ` : ""}{demo || !user ? t("demoAcct149") : role === "admin" ? "Admin" : t("promoter159")}{user && emailVer === false ? ` · ${t("notVerified90")}` : ""}</small>
            {uid && <small className="id159-id" style={{ display: "block" }}>{t("bhuiyanId159")}: IF-{uid.slice(0, 8).toUpperCase()}</small>}</span>
          <LineIcon name="chevR" size={18} />
        </Link>
        {err && <div className="st90-errbox" role="alert">{err}</div>}
        {msg && <div className="ok" role="status">{msg}</div>}

        {view162 === "root" && <nav className="st162-nav" aria-label={t("settings")}>
          {menu162("account", "user", t("account149"), t("accountInfoSub75"))}
          {menu162("notifications", "bell", t("notifPrefs75"), t("notifPrefsSub75"))}
          {menu162("security", "shield", t("security149"), t("changePassSub75"))}
          <button type="button" className="st162-menu" onClick={() => setView162("language187")}>
            <span className="st156-chip"><LineIcon name="globe" size={18} /></span>
            <span style={{ flex: 1 }}><b>{t("language149")}</b><small>{(LANGS.find((l) => l.code === lang) || LANGS[0]).label} · {t("langHelper149")}</small></span>
            <LineIcon name="chevR" size={18} /></button>
          <button type="button" className="st162-menu" onClick={() => setView162("theme184")}>
            <span className="st156-chip"><LineIcon name={theme184 === "dark" ? "moon184" : "sun184"} size={18} /></span>
            <span style={{ flex: 1 }}><b>{t("theme184")}</b><small>{t(theme184 === "dark" ? "themeDark184" : "themeLight184")} · {t("themeSub184")}</small></span>
            <LineIcon name="chevR" size={18} /></button>
        </nav>}
        {view162 === "account" && <>{back162("root", t("settings"))}{card(t("account149"), t("accountInfoSub75"), <>
          <div className="st149-row">
            <span className="st156-chip"><LineIcon name="mail" size={18} /></span>
            <span style={{ flex: 1 }}><b>{t("email149")}</b></span>
            <span className="st156-val">{user?.email || t("demoAcct149")}
              {user && (emailVer
                ? <span className="st90-badge ok">{t("emailVerified149")}</span>
                : <><span className="st90-badge">{t("notVerified90")}</span>{resendBtn151}</>)}</span>
          </div>
          <form className="st149-row" onSubmit={(e) => { e.preventDefault(); savePhone(); }}>
            <span className="st156-chip"><LineIcon name="phone" size={18} /></span>
            <span style={{ flex: 1, minWidth: 180 }}><b>{t("phone149")}</b><small>{phoneErr152 ? t("phoneLoadFail152") : t("phoneHelper156")}</small>
                {phoneErr152 && <button type="button" className="st90-link" onClick={() => setPrefsReload150(prefsReload150 + 1)}>{t("retryLoad150")}</button>}</span>
            <span style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              <input ref={phoneRef} className="pf73-input" style={{ maxWidth: 260 }} type="tel" inputMode="tel"
                aria-label={t("phone149")} placeholder="01XXXXXXXXX" value={phone}
                onChange={(e) => { phoneTouched150.current = true; setPhone(e.target.value); }} />
              {normPhone149(phone) !== (phoneSaved || "") &&
                <button type="submit" className="btn btn-purple btn74" disabled={phoneBusy150}>
                  {phoneBusy150 ? t("saving149") : t("saveChanges75")}</button>}
              {phoneSaved && normPhone149(phone) === phoneSaved && <>
                <span className="st156-saved" role="status">{t("phoneSaved156")}</span>
                <button type="button" className="st90-link" disabled={phoneBusy150} onClick={() => savePhone("")}>{t("removePhone150")}</button></>}
            </span>
          </form>
          {user && <div className="st149-row" style={{ flexWrap: "wrap" }}>
            <span className="st156-chip"><LineIcon name="trash" size={18} /></span>
            <span style={{ flex: 1, minWidth: 180 }}><b>Delete account</b>
              <small>Request account deletion. Admin reviews it; your profile is hidden when handled. This does not delete anything instantly.</small></span>
            {delSent311 ? <span role="status" style={{ fontWeight: 700 }}>Deletion requested ✔</span> : <>
              <input className="pf73-input" style={{ maxWidth: 260 }} aria-label="Deletion reason (optional)"
                placeholder="Reason (optional)" value={delReason311} onChange={(e) => setDelReason311(e.target.value)} />
              <button type="button" className="btn btn-ghost btn74" disabled={delBusy311} onClick={async () => {
                if (!window.confirm("Request account deletion? Admin will review and hide your profile.")) return;
                setDelBusy311(true);
                try { await requestAccountDeletion(user.uid, delReason311); setDelSent311(true); }
                catch { window.alert(t("loadErr98")); } finally { setDelBusy311(false); }
              }}>Request deletion</button></>}
          </div>}
        </>, "st146-account")}</>}

        {view162 === "root" && <Link className="st149-walletrow wallet145-link" href="/dashboard/wallet" aria-busy={wallet149 === null}>
          {wallet149?.def ? <PayLogo75 method={wallet149.def} w={64} h={32} /> : <LineIcon name="wallet" size={30} />}
          <span style={{ flex: 1 }}><b>{t("myWallet131")}</b>
            <small>{wallet149 === null ? t("loading150")
              : wallet149.def ? t("walletDefault149").replace("{m}", wallet149.def).replace("{masked}", wallet149.masked)
              : wallet149.needsHolder ? t("addHolder150")
              : t("walletNotSet156")}</small></span>
          <LineIcon name="chevR" size={18} />
        </Link>}

        {view162 === "notifications" && <>{back162("root", t("settings"))}{card(t("notifPrefs75"), t("notifPrefsSub75"), <>
          {prefsErr150
            ? <p className="pf73-help" role="alert">{t("prefsFail150")}{" "}
                <button type="button" className="st90-link" onClick={() => { setPrefsErr150(false); setPrefsLoaded150(false); setPrefsReload150(prefsReload150 + 1); }}>{t("retryLoad150")}</button></p>
            : !prefsLoaded150 ? <p className="pf73-help" role="status">{t("loading150")}</p>
            : <div className="pf73-toggles st158-notif">
                {toggleRow("campaign", t("newCampaignAlerts73"), t("newCampaignAlertsSub73"), "megaphone")}
                {toggleRow("application", t("applicationUpdates73"), t("applicationUpdatesSub73"), "receipt")}
                {toggleRow("payment", t("paymentNotif75"), t("paymentNotifSub75"), "dollar")}
              </div>}
          <p className="pf73-help">{t("notifChoice314")}</p>
          <p className="pf73-help">{t("notifNote149")}</p>
        </>, "st146-notifications", statusText150
          ? <span className="st149-status" role="status" style={saveState === "fail" ? { color: "#dc2626" } : undefined}>{statusText150}</span>
          : undefined)}</>}

        {view162 === "security" && <>{back162("root", t("settings"))}{card(t("security149"), t("changePassSub75"), <>
          <div className="st149-row">
            <span className="st156-chip"><LineIcon name="shield" size={18} /></span>
            <span style={{ flex: 1 }}><b>{hasGoogle && hasPassword ? t("signInBoth150")
              : hasGoogle ? t("signInGoogle149") : hasPassword ? t("signInEmail149")
              : demo || !user ? t("demoAcct149") : t("security149")}</b>
              <small>{hasGoogle && !hasPassword ? t("noPass149") : user && !hasGoogle && !hasPassword ? t("signInUnknown152") : ""}</small></span>
            <LineIcon name={hasGoogle ? "globe" : "mail"} size={20} />
          </div>
          {(demo || !user) && <p className="pf73-help">{t("demoPassNote150")}</p>}
          {hasPassword && <>
            <button type="button" className="st149-row" style={{ width: "100%", background: "none", border: 0, cursor: "pointer", textAlign: "left" }}
              aria-expanded={passOpen} onClick={() => { setPassOpen(true); setView162("password"); }}>
              <span className="st156-chip"><LineIcon name="lock" size={18} /></span>
              <span style={{ flex: 1 }}><b>{t("changePassword76")}</b><small>{t("passRule149")}</small></span>
              <LineIcon name="chevR" size={18} />
            </button>
          </>}
        </>, "st146-security")}</>}
        {view162 === "password" && <>{back162("security", t("security149"))}
          {card(t("changePassword76"), t("passRule149"), <>
            <form style={{ display: "grid", gap: 12, maxWidth: 420 }}
              onSubmit={(e) => { e.preventDefault(); changePass151(); }}>
              {passField(0, t("currentPass90"))}
              {passField(1, t("newPass75"))}
              {passField(2, t("confirmPass75"))}
              {newPass && newPass === curPass && <p className="st90-err" role="alert">{t("passSame90")}</p>}
              {confirmPass && newPass !== confirmPass && <p className="st90-err" role="alert">{t("passMismatch149")}</p>}
              <span style={{ display: "flex", gap: 10 }}>
                <button type="button" className="btn btn-ghost btn74" onClick={() => { closePass150(); setView162("security"); }}>{t("cancel149")}</button>
                <button type="submit" className="btn btn-purple btn74" disabled={!passValid151}>
                  <LineIcon name="shield" size={17} />{t("changePassword76")}</button>
              </span>
            </form>
          </>, "st162-password")}</>}
        {view162 === "language187" && <>{back162("root", t("settings"))}{card(t("language149"), t("langHelper149"), <>
          <div className="th184-list" role="radiogroup" aria-label={t("language149")}>
            {LANGS.map((l) => (
              <button type="button" key={l.code} role="radio" aria-checked={lang === l.code}
                className={`th184-row${lang === l.code ? " on" : ""}`} onClick={() => setLang(l.code)}>
                <span className="st156-chip"><LineIcon name="globe" size={18} /></span>
                <span style={{ flex: 1 }}><b>{l.label}</b></span>
                {lang === l.code && <LineIcon name="check" size={18} />}
              </button>))}
          </div>
        </>, "st187-language")}</>}
        {view162 === "theme184" && <>{back162("root", t("settings"))}{card(t("theme184"), t("themeSub184"), <>
          <div className="th184-list" role="radiogroup" aria-label={t("theme184")}>
            {THEME_PREFS184.map((pref) => (
              <button type="button" key={pref} role="radio" aria-checked={theme184 === pref} disabled={pref === "dark"} aria-disabled={pref === "dark"}
                className={`th184-row${theme184 === pref ? " on" : ""}${pref === "dark" ? " th188-disabled" : ""}`}
                onClick={() => { if (pref === "dark") return; setTheme184(pref); applyTheme184(pref); }}>
                <span className="st156-chip"><LineIcon name={pref === "dark" ? "moon184" : "sun184"} size={18} /></span>
                <span style={{ flex: 1 }}><b>{t(pref === "dark" ? "themeDark184" : "themeLight184")}</b>
                  <small>{t(pref === "dark" ? "themeDarkSub184" : "themeLightSub184")}</small></span>
                {theme184 === pref && <LineIcon name="check" size={18} />}
              </button>))}
          </div>
        </>, "st184-theme")}</>}
        {view162 === "root" && <nav className="st162-nav st172-legal" aria-label={t("privacy172")}>
          <Link className="st162-menu" href="/privacy">
            <span className="st156-chip"><LineIcon name="shield" size={18} /></span>
            <span style={{ flex: 1 }}><b>{t("privacy172")}</b><small>{t("privacySub172")}</small></span>
            <LineIcon name="chevR" size={18} /></Link>
          <Link className="st162-menu" href="/terms">
            <span className="st156-chip"><LineIcon name="doc" size={18} /></span>
            <span style={{ flex: 1 }}><b>{t("terms172")}</b><small>{t("termsSub172")}</small></span>
            <LineIcon name="chevR" size={18} /></Link>
        </nav>}
        {view162 === "root" && user && <button type="button" className="id159-signout st172-signout" onClick={async () => {
          try { const { auth } = await import("@/lib/firebase"); const { signOut } = await import("firebase/auth"); await signOut(auth); }
          catch { window.alert(t("loadErr98")); return; } // i230 signout failure stays, never false redirect
          clearDeviceAccountState(user?.uid); // i311 central device clear
          window.location.href = "/login"; }}>
          <span className="st172-signout-ic"><LineIcon name="logout" size={18} /></span>{t("signOut159")}</button>}
      </div>
    </DashShell>
  );
}
