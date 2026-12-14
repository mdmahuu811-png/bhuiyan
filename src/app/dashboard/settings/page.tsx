"use client";
// Iteration 74 Settings — Ajgubi segmented icon tabs:
// Account / Notifications / Payout / Security. Notification
// preferences live here (bell opens the dropdown panel only).
import { useState } from "react";
import Link from "next/link";
import { DashShell } from "@/components/dash";
import { LANGS, useLang, Lang } from "@/lib/i18n";
import { DataRightsPanel } from "@/components/deals";
import { SecurityPanel } from "@/components/account";
import { paymentMethods } from "@/lib/data";
import { useAuth } from "@/lib/auth";
import { LineIcon } from "@/components/line-icon";
import { SegTabs74 } from "@/components/ajgubi74";

export default function P() {
  const { lang, setLang, t } = useLang();
  const { user } = useAuth();
  const [tab, setTab] = useState("account");
  const [msg, setMsg] = useState("");
  const [notify, setNotify] = useState({ campaign: true, application: true, digest: false });
  const [method, setMethod] = useState("bKash");
  const toggle = (k: keyof typeof notify, label: string, sub: string) => (
    <div className="pf73-toggle-row"><span><b>{label}</b><small>{sub}</small></span>
      <button type="button" role="switch" aria-checked={notify[k]} aria-label={label}
        className={`pf73-switch${notify[k] ? " on" : ""}`} onClick={() => setNotify({ ...notify, [k]: !notify[k] })}><i /></button></div>
  );
  return (
    <DashShell title={t("settings")} sub={t("settingsSub74")}>
      <div className="tabs74">
        <SegTabs74 label={t("settings")} value={tab} onChange={setTab} tabs={[
          { id: "account", label: t("account74"), icon: "user" },
          { id: "notifications", label: t("notifications74"), icon: "bell" },
          { id: "payout", label: t("payoutTab74"), icon: "wallet" },
          { id: "security", label: t("security74"), icon: "shield" },
        ]} />
      </div>
      {msg && <div className="ok" role="status" style={{ marginBottom: 18 }}>{msg}</div>}
      {tab === "account" && <>
        <section className="card74">
          <h3><LineIcon name="user" size={20} />{t("account74")}</h3>
          <div className="pf73-grid">
            <div className="pf73-field"><label className="pf73-lbl" htmlFor="st-name">{t("displayName73")}</label>
              <span className="pf73-inwrap"><LineIcon name="user" size={17} /><input id="st-name" className="pf73-input" defaultValue={user?.name || ""} /></span></div>
            <div className="pf73-field"><label className="pf73-lbl" htmlFor="st-email">{t("email74")}</label>
              <span className="pf73-inwrap"><LineIcon name="mail" size={17} /><input id="st-email" className="pf73-input" type="email" defaultValue={user?.email || ""} /></span></div>
            <div className="pf73-field"><label className="pf73-lbl" htmlFor="st-phone">{t("phone74")}</label>
              <span className="pf73-inwrap"><LineIcon name="phone" size={17} /><input id="st-phone" className="pf73-input" type="tel" placeholder="+880…" /></span></div>
          </div>
          <p style={{ margin: "20px 0 0" }}>
            <button className="btn btn-purple btn74" onClick={() => setMsg(t("savedAccount73"))}><LineIcon name="save" size={17} />{t("save74")}</button>{" "}
            <Link href="/dashboard/profile" className="btn btn-ghost btn74">{t("profile")}</Link>
          </p>
        </section>
        <section className="card74">
          <h3><LineIcon name="globe" size={20} />{t("lang52")}</h3>
          <p className="sub74">{t("simple52Note")}</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>{LANGS.map((l) => (
            <button key={l.code} className={`pay ${lang === l.code ? "on" : ""}`} aria-pressed={lang === l.code}
              onClick={() => { setLang(l.code as Lang); setMsg(t("langSaved52")); }}>{l.label}</button>))}</div>
        </section>
      </>}
      {tab === "notifications" && (
        <section className="card74">
          <h3><LineIcon name="bell" size={20} />{t("notifications74")}</h3>
          <p className="sub74">{t("emailNotifSub73")}</p>
          <div className="pf73-toggles">
            {toggle("campaign", t("newCampaignAlerts73"), t("newCampaignAlertsSub73"))}
            {toggle("application", t("applicationUpdates73"), t("applicationUpdatesSub73"))}
            {toggle("digest", t("weeklyDigest73"), t("weeklyDigestSub73"))}
          </div>
          <p style={{ margin: "20px 0 0" }}>
            <button className="btn btn-purple btn74" onClick={() => setMsg(t("savedAccount73"))}><LineIcon name="save" size={17} />{t("save74")}</button>
          </p>
        </section>
      )}
      {tab === "payout" && (
        <section className="card74">
          <h3><LineIcon name="wallet" size={20} />{t("payout73")}</h3>
          <p className="sub74">{t("payoutSub73")}</p>
          <div className="paygrid" style={{ marginBottom: 16 }}>{paymentMethods.map((m) => (
            <button key={m} className={`pay ${method === m ? "on" : ""}`} onClick={() => setMethod(m)} aria-pressed={method === m}>{m}</button>))}</div>
          <div className="pf73-field" style={{ maxWidth: 460 }}>
            <label className="pf73-lbl" htmlFor="st-paynum">{method} {t("accountNumber73")}</label>
            <span className="pf73-inwrap"><LineIcon name="wallet" size={17} /><input id="st-paynum" className="pf73-input" /></span>
            <small className="pf73-help">{t("payoutHelper73")}</small>
          </div>
          <p style={{ margin: "20px 0 0" }}>
            <button className="btn btn-purple btn74" onClick={() => setMsg(t("savedAccount73"))}><LineIcon name="save" size={17} />{t("save74")}</button>
          </p>
        </section>
      )}
      {tab === "security" && <>
        <SecurityPanel />
        <DataRightsPanel />
        <section className="card74">
          <h3><LineIcon name="shield" size={20} />{t("account74")}</h3>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link href="/privacy" className="btn btn-ghost btn74">Privacy policy</Link>
            <Link href="/terms" className="btn btn-ghost btn74">Terms</Link>
          </div>
        </section>
      </>}
    </DashShell>
  );
}
