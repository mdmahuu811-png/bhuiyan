"use client";
// Iteration 11 trust-ops UI: metric provenance, masked contact, order
// top-up, notification tiers + mail-queue preview, claim registry, referral.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useLang } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import type { Creator } from "@/lib/data";
import { paymentMethods } from "@/lib/data";
import {
  metricRows, metricFreshness, COMBINED_REACH_NOTE, CONTACT_POLICY,
  topUpMath, TOPUP_MIN, defaultNotifPrefs, normaliseNotifPrefs,
  mailQueuePreview, CLAIM_TYPES, referralCode,
  fmtNum, fmtDate, type NotifPrefs,
} from "@/lib/ops";
import { toast } from "@/components/widgets";

const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const fmt = (n: number) => "$" + n.toLocaleString("en-US");

export function MetricProvenancePanel({ c, live }: { c: Creator; live: boolean }) {
  const { t, lang } = useLang();
  const rows = metricRows(c, live);
  return (
    <section className="panel" aria-label={t("metricSource")} style={{ marginBottom: 22 }}>
      <h3>📊 {t("metricSource")}</h3>
      {rows.map((r) => {
        const fresh = metricFreshness(r.checkedAt);
        return (
          <div className="row" key={r.platform}>
            <span><b>{r.platform}</b><br />
              <small style={{ color: "var(--gray)" }}>
                {t("metricFollowers")}: {r.followers}
                {r.avgViews ? ` · ${t("metricAvgViews")}: ${fmtNum(r.avgViews, lang)}` : ""}
                <br />{r.source}{r.checkedAt ? ` · ${t("metricCheckedAt")}: ${fmtDate(r.checkedAt, lang)} (${fresh})` : ""}
              </small></span>
            <span className={r.state === "checked" ? "badge green" : "badge amber"}>
              {r.state === "checked" ? "✔ " + t("metricStateChecked")
                : r.state === "reported" ? "◐ " + t("metricStateReported")
                : "◐ " + t("metricStateSample")}
            </span>
          </div>
        );
      })}
      <p style={{ ...gray, fontSize: 13 }}><b>{t("combinedReach")}:</b> {COMBINED_REACH_NOTE}</p>
    </section>
  );
}

export function MaskedContactPanel() {
  const { t } = useLang();
  return (
    <section className="panel" aria-label={t("maskedContact")} style={{ marginBottom: 22 }}>
      <h3>🔐 {t("maskedContact")}</h3>
      <p style={gray}>{t("maskedContactNote")}</p>
      <div className="row"><span style={{ color: "var(--gray)", fontWeight: 700 }}>Phone</span><b>+880 •••• ••</b></div>
      <div className="row"><span style={{ color: "var(--gray)", fontWeight: 700 }}>Email</span><b>•••@•••</b></div>
      <ul style={{ ...gray, fontSize: 14, paddingLeft: 18 }}>
        {CONTACT_POLICY.map((x) => <li key={x}>{x}</li>)}
      </ul>
    </section>
  );
}

export function TopUpPanel({ amount, onRecord }: {
  amount: number; onRecord?: (topUp: number, newTotal: number) => Promise<void>;
}) {
  const { t } = useLang();
  const [input, setInput] = useState("1000");
  const [method, setMethod] = useState(paymentMethods[0]);
  const [done, setDone] = useState(0); const [note399, setNote399] = useState("");
  const m = topUpMath(amount + done, Number(input) || 0);
  async function confirm() {
    setNote399(""); if (!m.valid) { setNote399(`Minimum top-up is ${fmt(TOPUP_MIN)}.`); return; }
    if (onRecord) {
      try { await onRecord(m.topUp, m.newTotal); } catch { setNote399("Recorded on screen only — cloud sync failed."); } // i399 no false success
    }
    setDone(done + m.topUp);
  }
  return (
    <section className="panel" aria-label={t("topUp")} style={{ marginBottom: 18 }}>
      <h3>➕ {t("topUp")} <span className="badge amber">{t("demoNoPayment")}</span></h3>
      <p style={gray}>{t("topUpNote")}</p>
      <div className="row"><span>{t("topUpCurrent")}</span><b>{fmt(amount + done)}</b></div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", margin: "12px 0" }}>
        <label style={{ fontWeight: 700, fontSize: 14 }}>{t("topUpAmount")}
          <input className="input" type="number" min={TOPUP_MIN} step={100} value={input}
            onChange={(e) => setInput(e.target.value)} style={{ marginTop: 6, width: 180 }} />
        </label>
        <label style={{ fontWeight: 700, fontSize: 14 }}>{t("paymentMethod")}
          <select className="input" value={method} onChange={(e) => setMethod(e.target.value)}
            style={{ marginTop: 6 }} aria-label={t("paymentMethod")}>
            {paymentMethods.map((x) => <option key={x}>{x}</option>)}
          </select>
        </label>
      </div>
      <div className="row"><span>{t("topUp")} ({method})</span><b>{fmt(m.topUp)}</b></div>
      <div className="row"><span style={{ fontWeight: 800 }}>{t("topUpNewTotal")}</span><b>{fmt(m.newTotal)}</b></div>
      <p style={{ ...gray, fontSize: 13 }}>{fmt(amount + done)} + {fmt(m.topUp)} = {fmt(m.newTotal)}. Release/refund follow the same order terms and stage rules as the original deposit.</p>
      <button className="btn btn-purple" onClick={confirm} disabled={!m.valid}
        style={{ opacity: m.valid ? 1 : 0.55 }}>{t("topUpConfirm")}</button>
      {note399 && <div className="err" role="alert" style={{ marginTop: 12 }}>{note399}</div>}
      {done > 0 && !note399 && <div className="ok" role="status" style={{ marginTop: 12 }}>✔ {t("topUpDone")} (+{fmt(done)})</div>}
    </section>
  );
}

const PREFS_KEY = "bhuiyan-notif-prefs";
export function NotificationPrefsPanel() {
  const { t } = useLang(); const { user } = useAuth();
  const [prefs, setPrefs] = useState<NotifPrefs>(defaultNotifPrefs);
  const [synced, setSynced] = useState(false);
  useEffect(() => {
    try { setPrefs(normaliseNotifPrefs(JSON.parse(localStorage.getItem(PREFS_KEY) || "null"))); } catch { /* defaults */ }
  }, []);
  useEffect(() => {
    if (!user) return;
    import("@/lib/store").then((m) => m.fetchNotifPrefs(user.uid))
      .then((p) => { setPrefs(p); setSynced(true); }).catch(() => { /* device copy stays */ });
  }, [user]);
  async function update(next: NotifPrefs) {
    const clean = normaliseNotifPrefs(next); setPrefs(clean);
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(clean)); } catch { /* private mode */ }
    if (user) {
      try {
        const m = await import("@/lib/store");
        await m.saveNotifPrefs(user.uid, clean); setSynced(true); toast(t("digestSaved"));
      } catch { setSynced(false); } // i399 heading stops claiming synced
    } else toast(t("digestDevice"));
  }
  const rows: [keyof NotifPrefs, string][] = [
    ["orders", t("notifOrders")], ["verification", t("notifVerification")],
    ["payouts", t("notifPayouts")], ["marketing", t("notifMarketing")],
  ];
  return (
    <section className="panel" style={{ marginTop: 18 }} aria-label={t("notifPrefs")}>
      <h3>🔔 {t("notifPrefs")} {synced ? "" : `(${t("digestDevice")})`}</h3>
      <div className="ok" role="status" style={{ marginBottom: 14 }}>⚠ {t("notifCritical")}</div>
      <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
        {rows.map(([k, label]) => (
          <label key={k} style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 600 }}>
            <input type="checkbox" checked={!!prefs[k]}
              onChange={(e) => update({ ...prefs, [k]: e.target.checked })} />{label}
          </label>
        ))}
      </div>
      <h4 style={{ marginBottom: 6 }}>✉ {t("mailQueueTitle")}</h4>
      <p style={{ ...gray, fontSize: 14 }}>{t("mailQueueNote")}</p>
      {mailQueuePreview(prefs).map((q) => (
        <div className="row" key={q.kind}>
          <span>{q.kind}<br /><small style={{ color: "var(--gray)" }}>{q.why}</small></span>
          <span className={q.queued ? "badge green" : "badge gray"}>{q.queued ? "would queue" : "would not queue"}</span>
        </div>
      ))}
    </section>
  );
}

export function ClaimRegistryPanel() {
  const { t } = useLang();
  return (
    <section className="panel" aria-label={t("claimRegistry")}>
      <h3>📜 {t("claimRegistry")}</h3>
      <p style={gray}>{t("claimRegistryNote")}</p>
      {CLAIM_TYPES.map((x) => (
        <div className="row" key={x.claim}>
          <span><b>{x.claim}</b><br />
            <small style={{ color: "var(--gray)" }}>{t("claimEvidence")}: {x.evidence}<br />{t("claimStates")}: {x.states}</small></span>
        </div>
      ))}
      <p style={{ ...gray, fontSize: 14 }}>
        Think a claim here is wrong on a profile or order? <Link href="/report" style={{ fontWeight: 800 }}>Report it</Link> — no account needed.
      </p>
    </section>
  );
}

export function ReferralPanel() {
  const { t } = useLang(); const { user } = useAuth();
  const [copied, setCopied] = useState(false); const [copyErr399, setCopyErr399] = useState(false);
  const code = referralCode(user?.name || "");
  const link = typeof window !== "undefined" ? `${window.location.origin}/signup?ref=${code}` : `/signup?ref=${code}`;
  async function copy() {
    try { await navigator.clipboard.writeText(link); setCopied(true); setCopyErr399(false); }
    catch { setCopied(false); setCopyErr399(true); } // i399 inline copy failure
  }
  return (
    <section className="panel ref294-panel" aria-label={t("referral")}>
      {/* i294 hero already titles the page; panel heading repeat removed */}
      {/* i292 not-live disclosure lives once in referral hero sub, never repeated here */}
      {user ? (
        <>
          <label className="lbl">{t("referralYourLink")}</label>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <input className="input ref292-link" readOnly value={link} aria-label={t("referralYourLink")} onFocus={(e) => e.target.select()} />
            <button className="btn btn-purple" onClick={copy}>{copied ? "✔ " + t("copied") : t("referralCopy")}</button>
          </div>
          {copyErr399 && <p className="err" role="alert">Copy failed — select the link manually.</p>}
        </>
      ) : (
        <p>{t("referralLogin")} <Link href="/login?next=/referral" style={{ color: "var(--purple-deep)", fontWeight: 800 }}>{t("login")} →</Link></p>
      )}
    </section>
  );
}
