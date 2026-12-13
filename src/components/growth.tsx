"use client";
// Iteration 10 growth UI: indicative currency display, saved-search digest
// preferences, availability hold requests, response-time definition.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useLang } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import {
  CURRENCIES, FX_NOTE_DATE, formatMoney, defaultDigest, normaliseDigest,
  type Currency, type DigestPrefs, type HoldRequest,
} from "@/lib/growth";
import { toast } from "@/components/widgets";

export function useCurrency(): [Currency, (c: Currency) => void] {
  const [cur, setCur] = useState<Currency>("BDT");
  useEffect(() => {
    const s = localStorage.getItem("bhuiyan-currency") as Currency | null;
    if (s && CURRENCIES.some((c) => c.code === s)) setCur(s);
  }, []);
  const set = (c: Currency) => { setCur(c); try { localStorage.setItem("bhuiyan-currency", c); } catch { /* private mode */ } };
  return [cur, set];
}

export function CurrencyToggle({ cur, setCur }: { cur: Currency; setCur: (c: Currency) => void }) {
  const { t } = useLang();
  return (
    <div className="no-print" style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
      <span style={{ fontWeight: 800, fontSize: 14 }}>{t("currencyDisplay")}</span>
      {CURRENCIES.map((c) => (
        <button key={c.code} className="btn btn-ghost" aria-pressed={cur === c.code}
          style={{ padding: "6px 14px", fontSize: 14, ...(cur === c.code ? { borderColor: "var(--purple)", color: "var(--purple-deep)", background: "var(--lav)" } : {}) }}
          onClick={() => setCur(c.code)}>{c.label}</button>
      ))}
      {cur !== "BDT" && (
        <small style={{ color: "var(--gray)", flexBasis: "100%" }}>
          {t("fxIndicative")} ({FX_NOTE_DATE})
        </small>
      )}
    </div>
  );
}

export function Money({ bdt, cur }: { bdt: number; cur: Currency }) {
  return <>{formatMoney(bdt, cur)}{cur !== "BDT" && <small style={{ color: "var(--gray)", fontWeight: 600 }}> (৳{bdt.toLocaleString("en-IN")})</small>}</>;
}

const DIGEST_KEY = "bhuiyan-digest-prefs";
export function DigestPanel() {
  const { t } = useLang(); const { user } = useAuth();
  const [prefs, setPrefs] = useState<DigestPrefs>(defaultDigest);
  const [synced, setSynced] = useState(false);
  useEffect(() => {
    try { setPrefs(normaliseDigest(JSON.parse(localStorage.getItem(DIGEST_KEY) || "null"))); } catch { /* defaults */ }
  }, []);
  useEffect(() => {
    if (!user) return;
    import("@/lib/store").then((m) => m.fetchDigestPrefs(user.uid))
      .then((p) => { setPrefs(p); setSynced(true); }).catch(() => { /* device copy stays */ });
  }, [user]);
  async function update(next: DigestPrefs) {
    setPrefs(next);
    try { localStorage.setItem(DIGEST_KEY, JSON.stringify(next)); } catch { /* private mode */ }
    if (user) {
      try {
        const m = await import("@/lib/store");
        await m.saveDigestPrefs(user.uid, next); setSynced(true); toast(t("digestSaved"));
      } catch { toast(t("digestDevice")); }
    } else toast(t("digestDevice"));
  }
  const freq: [DigestPrefs["frequency"], string][] = [
    ["daily", t("digestDaily")], ["weekly", t("digestWeekly")], ["off", t("digestOff")],
  ];
  return (
    <section className="panel" style={{ marginTop: 18 }}>
      <h3>📬 {t("digestTitle")} {synced ? "" : `(${t("digestDevice")})`}</h3>
      <p style={{ color: "var(--gray)", lineHeight: 1.7 }}>{t("digestNote")}</p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
        {freq.map(([f, label]) => (
          <button key={f} className="btn btn-ghost" aria-pressed={prefs.frequency === f}
            style={{ padding: "8px 16px", fontSize: 14, ...(prefs.frequency === f ? { borderColor: "var(--purple)", color: "var(--purple-deep)", background: "var(--lav)" } : {}) }}
            onClick={() => update({ ...prefs, frequency: f, enabled: f !== "off" })}>{label}</button>
        ))}
      </div>
      <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
        <label style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 600 }}>
          <input type="checkbox" checked={prefs.channels.inApp}
            onChange={(e) => update({ ...prefs, channels: { ...prefs.channels, inApp: e.target.checked } })} />
          {t("digestInApp")}
        </label>
        <label style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 600 }}>
          <input type="checkbox" checked={prefs.channels.email}
            onChange={(e) => update({ ...prefs, channels: { ...prefs.channels, email: e.target.checked } })} />
          {t("digestEmail")}
        </label>
        <label style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 600 }}>
          <input type="checkbox" checked={prefs.quietHours}
            onChange={(e) => update({ ...prefs, quietHours: e.target.checked })} />
          {t("digestQuiet")}
        </label>
      </div>
    </section>
  );
}

export function HoldRequestPanel({ username, name }: { username: string; name: string }) {
  const { t } = useLang(); const { user } = useAuth();
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const min = new Date(Date.now() + 86400_000).toISOString().slice(0, 10);
  async function send() {
    if (!user || !date || busy) return;
    setBusy(true);
    const hold: HoldRequest = {
      id: "h" + Date.now().toString(36), creatorUsername: username, creatorName: name,
      date, note: note.slice(0, 300), status: "requested", createdAt: new Date().toISOString(),
    };
    try {
      const m = await import("@/lib/store");
      await m.addHoldRequest(user.uid, hold);
      setSent(true); toast(t("holdSent"));
    } catch {
      // Honest device copy when sync fails; never claim the creator saw it.
      try {
        const cur = JSON.parse(localStorage.getItem("bhuiyan-holds") || "[]") as HoldRequest[];
        localStorage.setItem("bhuiyan-holds", JSON.stringify([hold, ...cur].slice(0, 50)));
      } catch { /* private mode */ }
      toast(t("digestDevice"));
    } finally { setBusy(false); }
  }
  return (
    <section className="panel" style={{ marginBottom: 22 }}>
      <h3>🗓 {t("holdTitle")}</h3>
      <p style={{ color: "var(--gray)", lineHeight: 1.7 }}>{t("holdNote")}</p>
      {sent ? <p><span className="badge green">✔ {t("holdSent")}</span></p> : user ? (
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "end" }}>
          <label style={{ fontWeight: 700, fontSize: 14 }}>{t("holdDate")}
            <input className="input" type="date" min={min} value={date}
              onChange={(e) => setDate(e.target.value)} style={{ marginTop: 6 }} />
          </label>
          <input className="input" style={{ flex: 1, minWidth: 200 }} maxLength={300}
            placeholder="Campaign / logo note (optional)" value={note}
            onChange={(e) => setNote(e.target.value)} aria-label="Hold note" />
          <button className="btn btn-purple" disabled={!date || busy} onClick={send}
            style={{ opacity: !date || busy ? 0.55 : 1 }}>{t("holdSend")}</button>
        </div>
      ) : (
        <p>{t("holdLogin")} <Link href={`/login?next=${encodeURIComponent("/" + username)}`}
          style={{ color: "var(--purple-deep)", fontWeight: 800 }}>{t("login")} →</Link></p>
      )}
      <p style={{ color: "var(--gray)", fontSize: 13, lineHeight: 1.65, marginTop: 14 }}>
        <b>{t("responseTime")}:</b> {t("responseNote")}
      </p>
    </section>
  );
}
