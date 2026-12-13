"use client";
// Iteration 13 UI: structured offer panel, ranking transparency note,
// account data export + deletion request.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useLang } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import type { Creator } from "@/lib/data";
import {
  validateOffer, offerMath, makeOffer, OFFER_EXPIRY_OPTIONS, OFFER_NOTE,
  NO_PAID_PLACEMENT, CREATOR_SORT_KEYS, CAMPAIGN_SORT_KEYS,
  DEVICE_DATA_KEYS, buildDataExport, DELETION_STEPS, type OfferRecord,
} from "@/lib/deals";
import { recordOffer, fetchMyAccountDoc, requestAccountDeletion } from "@/lib/store";
import { fmtNum, fmtDate } from "@/lib/ops";
import { toast } from "@/components/widgets";

const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const fmt = (n: number) => "৳" + n.toLocaleString("en-IN");

export function OfferPanel({ c, pkgPrice }: { c: Creator; pkgPrice: number }) {
  const { t, lang } = useLang();
  const { user, demo } = useAuth();
  const [amount, setAmount] = useState(pkgPrice);
  const [videos, setVideos] = useState(1);
  const [days, setDays] = useState(7);
  const [expiry, setExpiry] = useState(48);
  const [note, setNote] = useState("");
  const [errs, setErrs] = useState<string[]>([]);
  const [sent, setSent] = useState<OfferRecord | null>(null);
  const [busy, setBusy] = useState(false);
  const math = offerMath(amount || 0, videos || 0, c.avgViews);
  const username = c.username ?? c.id;

  async function send() {
    const input = { amount, videos, days, expiryHours: expiry, note };
    const v = validateOffer(input);
    setErrs(v);
    if (v.length) return;
    const offer = makeOffer(input, username, c.name);
    setBusy(true);
    try {
      if (user) {
        await recordOffer(user.uid, offer);
        toast(t("offerSent"));
      } else {
        // Demo/guest preview: device copy only, honestly labelled below.
        const cur = JSON.parse(localStorage.getItem("bhuiyan-offers") || "[]");
        localStorage.setItem("bhuiyan-offers", JSON.stringify([offer, ...cur].slice(0, 20)));
        toast(t("offerSentDevice"));
      }
      setSent(offer);
    } catch {
      setErrs(["offerErrSend"]);
    } finally { setBusy(false); }
  }

  return (
    <section className="panel" aria-label={t("offerTitle")} style={{ marginBottom: 22 }}>
      <h3>🤝 {t("offerTitle")}</h3>
      <p style={gray}>{t("offerNote")}</p>
      {sent ? (
        <div>
          <div className="ok">✅ {user ? t("offerSent") : t("offerSentDevice")}</div>
          <div className="row"><span style={gray}>{sent.id} · {fmt(sent.amount)} · {sent.videos} × 🎬 · {sent.days}d</span>
            <span className="badge amber">{t("offerExpires")} {fmtDate(sent.expiresAt, lang)}</span></div>
          <p style={{ ...gray, fontSize: 14 }}>{t("offerStateNote")}</p>
          <Link href="/dashboard/messages" className="btn btn-ghost">{t("message")}</Link>
        </div>
      ) : (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 12 }}>
            <label style={{ fontWeight: 700, fontSize: 14 }}>{t("offerAmount")}
              <input className="input" type="number" min={100} value={amount || ""}
                onChange={(e) => setAmount(+e.target.value)} /></label>
            <label style={{ fontWeight: 700, fontSize: 14 }}>{t("offerVideos")}
              <input className="input" type="number" min={1} max={100} value={videos || ""}
                onChange={(e) => setVideos(+e.target.value)} /></label>
            <label style={{ fontWeight: 700, fontSize: 14 }}>{t("offerDays")}
              <input className="input" type="number" min={1} max={90} value={days || ""}
                onChange={(e) => setDays(+e.target.value)} /></label>
            <label style={{ fontWeight: 700, fontSize: 14 }}>{t("offerExpiry")}
              <select className="input" value={expiry} onChange={(e) => setExpiry(+e.target.value)}>
                {OFFER_EXPIRY_OPTIONS.map((h) => <option key={h} value={h}>{h} {t("offerHours")}</option>)}
              </select></label>
          </div>
          <label style={{ fontWeight: 700, fontSize: 14, display: "block", marginTop: 12 }}>{t("offerNoteField")}
            <textarea className="input" rows={2} maxLength={500} value={note}
              onChange={(e) => setNote(e.target.value)} /></label>
          <div className="row" style={{ marginTop: 8 }}>
            <span style={gray}>{t("offerPerVideo")}: <b>{fmt(math.perVideo)}</b>
              {math.estViews ? <> · {t("offerEstViews")}: <b>{fmtNum(math.estViews, lang)}</b></> : null}
              {math.estPerMillion ? <> · {t("offerEstPerMillion")}: <b>{fmt(math.estPerMillion)}</b></> : null}
            </span>
          </div>
          <p style={{ ...gray, fontSize: 13 }}>{t("offerEstNote")}</p>
          {errs.map((e) => <div className="err" key={e}>{t(e)}</div>)}
          {user || demo ? (
            <button className="btn btn-purple" disabled={busy} onClick={send}>
              {busy ? "…" : t("offerSend")}</button>
          ) : (
            <Link className="btn btn-purple"
              href={`/login?next=${encodeURIComponent("/" + username)}`}>{t("offerLogin")}</Link>
          )}
          <p style={{ ...gray, fontSize: 13 }}>{OFFER_NOTE}</p>
        </div>
      )}
    </section>
  );
}

export function RankingNote({ sort, kind = "creators" }: { sort: string; kind?: "creators" | "campaigns" }) {
  const { t } = useLang();
  const key = (kind === "creators" ? CREATOR_SORT_KEYS : CAMPAIGN_SORT_KEYS)[sort];
  return (
    <details className="panel" style={{ marginBottom: 16, padding: "12px 18px" }}>
      <summary style={{ cursor: "pointer", fontWeight: 700 }}>↕️ {t("rankingTitle")}</summary>
      <p style={{ ...gray, marginBottom: 6 }}>{t("rankingNote")}</p>
      {key && <p style={{ ...gray, marginBottom: 6 }}><b>{t("rankingCurrent")}:</b> {t(key)}</p>}
      <p style={{ ...gray, fontSize: 14, marginBottom: 0 }}>{NO_PAID_PLACEMENT}</p>
    </details>
  );
}

export function DataRightsPanel() {
  const { t } = useLang();
  const { user, demo } = useAuth();
  const [msg, setMsg] = useState("");
  const [reason, setReason] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [deleteState, setDeleteState] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    fetchMyAccountDoc(user.uid)
      .then((d) => {
        const r = d.deletionRequest as { status?: string } | undefined;
        if (r?.status) setDeleteState(r.status);
      }).catch(() => {});
  }, [user]);

  async function exportData() {
    setBusy(true);
    try {
      const device: Record<string, unknown> = {};
      for (const k of DEVICE_DATA_KEYS) {
        const v = localStorage.getItem(k);
        if (v !== null) { try { device[k] = JSON.parse(v); } catch { device[k] = v; } }
      }
      let account: Record<string, unknown> | null = null;
      if (user) account = await fetchMyAccountDoc(user.uid).catch(() => null);
      const blob = new Blob([JSON.stringify(buildDataExport(account, device), null, 2)],
        { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "bhuiyan-my-data.json";
      a.click();
      URL.revokeObjectURL(a.href);
      setMsg("✅ " + t(account ? "dataExportDone" : "dataExportDevice"));
    } finally { setBusy(false); }
  }

  async function sendDeletion() {
    if (!user || !confirm) return;
    setBusy(true);
    try {
      await requestAccountDeletion(user.uid, reason);
      setDeleteState("requested");
      setMsg("✅ " + t("dataDeleteSent"));
    } catch {
      setMsg(t("dataDeleteErr"));
    } finally { setBusy(false); }
  }

  return (
    <div className="panel" style={{ marginBottom: 18 }}>
      <h3>🗂️ {t("dataTitle")}</h3>
      <p style={gray}>{t("dataNote")}</p>
      {msg && <div className="ok">{msg}</div>}
      <button className="btn btn-ghost" disabled={busy} onClick={exportData}>
        ⬇️ {t("dataExport")}</button>
      <h4 style={{ marginTop: 22 }}>{t("dataDeleteTitle")}</h4>
      <p style={gray}>{t("dataDeleteNote")}</p>
      <ol style={{ ...gray, fontSize: 14, paddingLeft: 20 }}>
        {DELETION_STEPS.map((s) => <li key={s}>{s}</li>)}
      </ol>
      {deleteState ? (
        <div className="ok">✅ {t("dataDeleteSent")} ({deleteState})</div>
      ) : user ? (
        <div>
          <label style={{ fontWeight: 700, fontSize: 14, display: "block" }}>{t("dataDeleteReason")}
            <textarea className="input" rows={2} maxLength={500} value={reason}
              onChange={(e) => setReason(e.target.value)} /></label>
          <label style={{ display: "flex", gap: 10, alignItems: "center", padding: "10px 0", fontWeight: 600 }}>
            <input type="checkbox" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} />
            {t("dataDeleteConfirm")}</label>
          <button className="btn btn-purple" disabled={!confirm || busy} onClick={sendDeletion}>
            {t("dataDeleteSend")}</button>
        </div>
      ) : (
        <p style={gray}>{demo ? t("dataDeleteDemo") : t("dataDeleteLogin")}{" "}
          {!demo && <Link href="/login?next=%2Fdashboard%2Fsettings">{t("login")}</Link>}</p>
      )}
    </div>
  );
}
