"use client";
// Iteration 16 components: withdraw, asset pack, statement export,
// cancellation request. All copy via i18n keys (bn/en/hi/ne).
import { useState } from "react";
import { useLang } from "@/lib/i18n";
import { toast } from "@/components/widgets";
import {
  canWithdraw, validateAssetPack, statementCsv, cancelPreview,
  type AssetPack, type StatementRow,
} from "@/lib/control";

export function WithdrawButton({ status, onWithdraw }: {
  status: string; onWithdraw: () => Promise<void>;
}) {
  const { t } = useLang(); const [confirm, setConfirm] = useState(false); const [busy, setBusy] = useState(false);
  if (!canWithdraw(status)) return null;
  if (!confirm) return (
    <button className="btn btn-ghost" style={{ padding: "6px 14px", fontSize: 13 }}
      onClick={() => setConfirm(true)}>{t("withdrawBtn")}</button>
  );
  return (
    <span style={{ display: "inline-flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
      <span style={{ fontSize: 13, color: "var(--gray)" }}>{t("withdrawConfirm")}</span>
      <button className="btn btn-purple" style={{ padding: "6px 14px", fontSize: 13 }} disabled={busy}
        onClick={async () => { setBusy(true); try { await onWithdraw(); toast(t("withdrawDone")); } catch { toast(t("withdrawFail")); } finally { setBusy(false); setConfirm(false); } }}>
        {t("withdrawYes")}</button>
      <button className="btn btn-ghost" style={{ padding: "6px 14px", fontSize: 13 }}
        onClick={() => setConfirm(false)}>{t("withdrawNo")}</button>
    </span>
  );
}

export function AssetPackFields({ value, onChange }: {
  value: AssetPack; onChange: (p: AssetPack) => void;
}) {
  const { t } = useLang(); const errs = validateAssetPack(value);
  const set = (k: keyof AssetPack) => (e: React.ChangeEvent<HTMLInputElement>) =>
    onChange({ ...value, [k]: e.target.value });
  return (
    <div className="panel" style={{ marginTop: 18 }}>
      <h3>🎨 {t("assetTitle")}</h3>
      <p style={{ color: "var(--gray)", fontSize: 14 }}>{t("assetNote")}</p>
      <div className="field"><label className="lbl">{t("assetLogoLink")}</label>
        <input className="input" type="url" value={value.logoLink} onChange={set("logoLink")} placeholder="https://…" /></div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div className="field"><label className="lbl">{t("assetColour")}</label>
          <input className="input" value={value.colour} onChange={set("colour")} placeholder="#6d28d9" /></div>
        <div className="field"><label className="lbl">{t("assetTagline")}</label>
          <input className="input" value={value.tagline} onChange={set("tagline")} maxLength={80} /></div>
      </div>
      <div className="field"><label className="lbl">{t("assetDonts")}</label>
        <input className="input" value={value.donts} onChange={set("donts")} maxLength={200} /></div>
      {errs.map((e) => <div className="err" key={e}>{t(e)}</div>)}
    </div>
  );
}

export function AssetPackView({ pack }: { pack?: AssetPack }) {
  const { t } = useLang();
  if (!pack) return null;
  return (
    <section className="panel" style={{ marginBottom: 22 }}>
      <h3>🎨 {t("assetTitle")}</h3>
      {pack.logoLink && <div className="row"><b style={{ minWidth: 170 }}>{t("assetLogoLink")}</b>
        <a href={pack.logoLink} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 800 }}>{t("assetOpenLogo")} ↗</a></div>}
      {pack.colour && <div className="row"><b style={{ minWidth: 170 }}>{t("assetColour")}</b>
        <span><span aria-hidden style={{ display: "inline-block", width: 16, height: 16, borderRadius: 4, verticalAlign: -3, marginRight: 8, background: pack.colour.startsWith("#") ? pack.colour : "#" + pack.colour, border: "1px solid var(--line)" }} />{pack.colour}</span></div>}
      {pack.tagline && <div className="row"><b style={{ minWidth: 170 }}>{t("assetTagline")}</b><span>{pack.tagline}</span></div>}
      {pack.donts && <div className="row"><b style={{ minWidth: 170 }}>{t("assetDonts")}</b><span>{pack.donts}</span></div>}
      <p style={{ color: "var(--gray)", fontSize: 13 }}>{t("assetNote")}</p>
    </section>
  );
}

export function StatementExport({ rows, demo }: { rows: StatementRow[]; demo: boolean }) {
  const { t } = useLang();
  return (
    <div style={{ marginTop: 14 }}>
      <button className="btn btn-ghost" onClick={() => {
        const blob = new Blob([statementCsv(rows, demo)], { type: "text/csv" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `bhuiyan-statement${demo ? "-demo" : ""}.csv`;
        a.click(); URL.revokeObjectURL(a.href); toast(t("statementDone"));
      }}>⬇ {t("statementBtn")}</button>
      <p style={{ color: "var(--gray)", fontSize: 13 }}>{t("statementNote")}</p>
    </div>
  );
}

export function CancelRequestPanel({ status, amount, onRequest }: {
  status: string; amount: number; onRequest?: () => Promise<void>;
}) {
  const { t } = useLang(); const [confirm, setConfirm] = useState(false);
  const [done, setDone] = useState(false); const [busy, setBusy] = useState(false);
  const preview = cancelPreview(status);
  return (
    <div className="panel" style={{ marginBottom: 18 }}>
      <h3>🛑 {t("cancelTitle")}</h3>
      <p style={{ color: "var(--gray)", fontSize: 14 }}>{t(preview.key)}</p>
      <p style={{ color: "var(--gray)", fontSize: 14 }}>
        {t("cancelAmount")}: <b>৳{amount.toLocaleString("en-IN")}</b> · {t("cancelNote")}</p>
      {done ? <div className="ok" role="status">{t("cancelDone")}</div>
        : !confirm ? <button className="btn btn-ghost" onClick={() => setConfirm(true)}>{t("cancelBtn")}</button>
        : <span style={{ display: "inline-flex", gap: 8, flexWrap: "wrap" }}>
            <button className="btn btn-purple" disabled={busy} onClick={async () => {
              setBusy(true);
              try { if (onRequest) await onRequest(); setDone(true); }
              catch { toast(t("cancelFail")); }
              finally { setBusy(false); }
            }}>{t("cancelYes")}</button>
            <button className="btn btn-ghost" onClick={() => setConfirm(false)}>{t("withdrawNo")}</button>
          </span>}
    </div>
  );
}
