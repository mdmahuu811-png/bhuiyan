"use client";
// Iteration 16 components: withdraw, asset pack, statement export,
// cancellation request. All copy via i18n keys (bn/en/hi/ne).
import { useState } from "react";
import { useLang } from "@/lib/i18n";
import { LineIcon } from "@/components/line-icon";
import { safeHttpHref311 } from "@/lib/data";
import {
  canWithdraw, validateAssetPack, statementCsv, cancelPreview,
  type AssetPack, type StatementRow,
} from "@/lib/control";

export function WithdrawButton({ status, onWithdraw }: {
  status: string; onWithdraw: () => Promise<void>;
}) {
  const { t } = useLang(); const [confirm, setConfirm] = useState(false); const [busy, setBusy] = useState(false); const [note398, setNote398] = useState("");
  if (!canWithdraw(status)) return note398 ? <span role="status" style={{fontSize:13,fontWeight:700}}>{note398}</span> : null; // i398 inline result, toast is no-op
  if (!confirm) return (
    <button className="btn btn-ghost" style={{ padding: "6px 14px", fontSize: 13 }}
      onClick={() => setConfirm(true)}>{t("withdrawBtn")}</button>
  );
  return (
    <span style={{ display: "inline-flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
      <span style={{ fontSize: 13, color: "var(--gray)" }}>{t("withdrawConfirm")}</span>
      <button className="btn btn-purple" style={{ padding: "6px 14px", fontSize: 13 }} disabled={busy}
        onClick={async () => { setBusy(true); try { await onWithdraw(); setNote398(t("withdrawDone")); setConfirm(false); } catch { setNote398(t("withdrawFail")); } finally { setBusy(false); } }}>
        {t("withdrawYes")}</button>
      <button className="btn btn-ghost" style={{ padding: "6px 14px", fontSize: 13 }} disabled={busy}
        onClick={() => setConfirm(false)}>{t("withdrawNo")}</button>{note398 && <span role="alert" style={{fontSize:13,fontWeight:700}}>{note398}</span>}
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
  const logo402 = safeHttpHref311(pack.logoLink || "");
  const img402 = /^https:\/\/[^\s]+\.(png|jpe?g|webp|gif|avif|svg)(\?[^\s]*)?$/i.test((pack.logoLink || "").trim());
  return (
    <section className="panel" style={{ marginBottom: 22 }}>
      <h3>🎨 {t("assetTitle")}</h3>
      {pack.logoLink && img402 && <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "flex-start", marginBottom: 14 }}>
        <div style={{ background: "#14101f", borderRadius: 14, padding: 18, minWidth: 180, textAlign: "center" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo402} alt="Campaign logo" style={{ maxWidth: 220, maxHeight: 90, width: "auto", height: "auto" }} />
          <div style={{ marginTop: 12 }}>
            <a className="btn btn-purple" href={logo402} download target="_blank" rel="noopener noreferrer" style={{ padding: "8px 16px", fontSize: 13 }}>Download preview logo</a>
          </div>
        </div>
        <div aria-label="Logo placement sample" style={{ display: "flex", gap: 12, alignItems: "flex-end" }}>
          <div style={{ position: "relative", width: 108, height: 192, background: "#2a2438", borderRadius: 12, overflow: "hidden", flexShrink: 0 }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "13%", background: "rgba(255,80,80,.35)" }} />
            <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "35%", background: "rgba(255,80,80,.35)" }} />
            <div style={{ position: "absolute", right: 0, bottom: "35%", width: "18%", height: "32%", background: "rgba(255,80,80,.35)" }} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logo402} alt="" style={{ position: "absolute", top: "15%", left: "6%", width: "20%", height: "auto" }} />
            <span style={{ position: "absolute", top: "15%", left: "29%", color: "#fff", fontSize: 9, fontWeight: 800 }}>Logo here</span>
            <span style={{ position: "absolute", bottom: "4%", left: "6%", color: "#fff", fontSize: 9, fontWeight: 700 }}>Keep clear</span>
          </div>
          <div style={{ position: "relative", width: 192, height: 108, background: "#2a2438", borderRadius: 12, overflow: "hidden", flexShrink: 0 }}>
            <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "14%", background: "rgba(255,80,80,.35)" }} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logo402} alt="" style={{ position: "absolute", top: "7%", left: "5%", width: "14%", height: "auto" }} />
            <span style={{ position: "absolute", top: "7%", left: "22%", color: "#fff", fontSize: 9, fontWeight: 800 }}>Logo here</span>
          </div>
        </div>
        <p style={{ flexBasis: "100%", color: "var(--gray)", fontSize: 13, margin: 0 }}>Logo placement — upper-left, below the top bar (vertical video), about 20% of video width, visible from the first frame to the last. Never bottom or right side — app buttons and captions will cover it. Use the original logo only — do not redraw, recolor, stretch, or crop it.</p>
      </div>}
      {pack.logoLink && !img402 && <div className="row"><b style={{ minWidth: 170 }}>{t("assetLogoLink")}</b>
        <a href={logo402} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 800 }}>{t("assetOpenLogo")} ↗</a></div>}
      {pack.colour && <div className="row"><b style={{ minWidth: 170 }}>{t("assetColour")}</b>
        <span><span aria-hidden style={{ display: "inline-block", width: 16, height: 16, borderRadius: 4, verticalAlign: -3, marginRight: 8, background: pack.colour.startsWith("#") ? pack.colour : "#" + pack.colour, border: "1px solid var(--line)" }} />{pack.colour}</span></div>}
      {pack.tagline && <div className="row"><b style={{ minWidth: 170 }}>{t("assetTagline")}</b><span>{pack.tagline}</span></div>}
      {pack.donts && <div className="row"><b style={{ minWidth: 170 }}>{t("assetDonts")}</b><span>{pack.donts}</span></div>}
      <p style={{ color: "var(--gray)", fontSize: 13 }}>{t("assetNote")}</p>
    </section>
  );
}

export function StatementExport({ rows, demo }: { rows: StatementRow[]; demo: boolean }) {
  const { t } = useLang(); const [note398, setNote398] = useState("");
  return (
    <div>
      <button className="btn btn-ghost earn137-csv earn141-csv earn142-csv earn144-csv" style={{width:144,minWidth:144,maxWidth:144,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",height:43,padding:"0 6px",fontSize:12}} title={t("statementNote")} onClick={() => {
        const blob = new Blob([statementCsv(rows, demo)], { type: "text/csv" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `iftopia-statement${demo ? "-demo" : ""}.csv`;
        a.click(); URL.revokeObjectURL(a.href); setNote398(t("statementDone")); // i398 inline, toast no-op
      }}><LineIcon name="download" size={17} />{t("statementBtn")}</button>{note398 && <span role="status" style={{fontSize:13,fontWeight:700,marginLeft:8}}>{note398}</span>}
    </div>
  );
}

export function CancelRequestPanel({ status, amount, onRequest }: {
  status: string; amount: number; onRequest?: () => Promise<void>;
}) {
  const { t } = useLang(); const [confirm, setConfirm] = useState(false);
  const [done, setDone] = useState(false); const [busy, setBusy] = useState(false); const [note398, setNote398] = useState("");
  const preview = cancelPreview(status);
  return (
    <div className="panel" style={{ marginBottom: 18 }}>
      <h3>🛑 {t("cancelTitle")}</h3>
      <p style={{ color: "var(--gray)", fontSize: 14 }}>{t(preview.key)}</p>
      <p style={{ color: "var(--gray)", fontSize: 14 }}>
        {t("cancelAmount")}: <b>${amount.toLocaleString("en-US")}</b> · {t("cancelNote")}</p>
      {done ? <div className="ok" role="status">{t("cancelDone")}</div>
        : !confirm ? <button className="btn btn-ghost" onClick={() => setConfirm(true)}>{t("cancelBtn")}</button>
        : <span style={{ display: "inline-flex", gap: 8, flexWrap: "wrap" }}>
            <button className="btn btn-purple" disabled={busy} onClick={async () => {
              setBusy(true);
              try { if (onRequest) await onRequest(); setDone(true); }
              catch { setNote398(t("cancelFail")); } // i398 inline, confirm stays open to retry
              finally { setBusy(false); }
            }}>{t("cancelYes")}</button>
            <button className="btn btn-ghost" disabled={busy} onClick={() => setConfirm(false)}>{t("withdrawNo")}</button>{note398 && <span role="alert" style={{fontSize:13,fontWeight:700}}>{note398}</span>}
          </span>}
    </div>
  );
}

import { useEffect } from "react";
import { useAuth } from "@/lib/auth";
import {
  normaliseVerifState, VERIF_NEXT_KEY, canAppeal, ownershipState,
  payoutNameMatch, type VerifState,
} from "@/lib/control";
import {
  fetchMyAccountDoc, fetchMyPayoutMethods,
  requestVerificationAppeal, requestBrandVerification,
} from "@/lib/store";

// Onboarding / verification status + appeal (creator and brand).
export function VerificationStatusPanel({ status, verified, brand = false }: {
  status: string; verified?: boolean; brand?: boolean;
}) {
  const { t } = useLang(); const { user } = useAuth();
  const [state, setState] = useState<VerifState>(() => normaliseVerifState(status, verified));
  const [reason, setReason] = useState(""); const [busy, setBusy] = useState(false); const [note398, setNote398] = useState("");
  useEffect(() => { setState(normaliseVerifState(status, verified)); }, [status, verified]);
  return (
    <div className="panel" style={{ marginTop: 18 }}>
      <h3>🛡 {t(brand ? "brandVerifTitle" : "verifStatusTitle")}</h3>
      <div className="row"><b>{t("verifState_" + state)}</b>
        <span style={{ color: "var(--gray)" }}>{t(VERIF_NEXT_KEY[state])}</span></div>
      <p style={{ color: "var(--gray)", fontSize: 13 }}>{t("verifSlaNote")}</p>
      {canAppeal(state) && (
        <div>
          <div className="field"><label className="lbl">{t("verifAppealReason")}</label>
            <input className="input" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} /></div>
          <button className="btn btn-purple" disabled={busy || !reason.trim()} onClick={async () => {
            if (!user) { setNote398(t("verifAppealLogin")); return; }
            setBusy(true); setNote398("");
            try { await requestVerificationAppeal(user.uid, reason); setState("appeal_pending"); setNote398(t("verifAppealDone")); }
            catch { setNote398(t("verifAppealFail")); } finally { setBusy(false); } // i398 inline
          }}>{t("verifAppealBtn")}</button>{note398 && <div role="status" style={{fontSize:13,fontWeight:700,marginTop:8}}>{note398}</div>}
        </div>
      )}
    </div>
  );
}

// Brand verification + payout name-match + platform ownership states.
export function BrandTrustPanel({ name, links, ownershipChecked = false }: {
  name: string; links: Record<string, string>; ownershipChecked?: boolean;
}) {
  const { t } = useLang(); const { user } = useAuth();
  const [brandState, setBrandState] = useState<VerifState>("not_submitted");
  const [match, setMatch] = useState<"no_method" | "matched" | "needs_check">("no_method");
  const [busy, setBusy] = useState(false); const [note398, setNote398] = useState("");
  useEffect(() => {
    if (!user) return;
    fetchMyAccountDoc(user.uid).then((d) => {
      const bv = (d.brandVerification as Record<string, unknown>) || {};
      setBrandState(normaliseVerifState(bv.status ?? d.brandVerificationStatus, d.brandVerified));
    }).catch(() => {});
    fetchMyPayoutMethods(user.uid)
      .then((ms) => setMatch(payoutNameMatch(name, ms.map((m) => m.holder)))).catch(() => {});
  }, [user, name]);
  return (
    <div className="panel" style={{ marginTop: 18 }}>
      <h3>🏢 {t("brandVerifTitle")}</h3>
      <div className="row"><span>{t("brandVerifState")}</span><b>{t("verifState_" + brandState)}</b></div>
      <div className="row"><span>{t("payoutNameMatch")}</span><b>{t("nameMatch_" + match)}</b></div>
      {Object.entries(links).filter(([, v]) => v.trim()).map(([k, v]) => (
        <div className="row" key={k}><span>{k}</span>
          <b>{t("ownership_" + ownershipState(v, ownershipChecked))}</b></div>
      ))}
      <p style={{ color: "var(--gray)", fontSize: 13 }}>{t("brandVerifNote")}</p>
      {brandState !== "approved" && brandState !== "pending" && (
        <button className="btn btn-purple" disabled={busy} onClick={async () => {
          if (!user) { setNote398(t("verifAppealLogin")); return; }
          setBusy(true); setNote398("");
          try { await requestBrandVerification(user.uid); setBrandState("pending"); setNote398(t("brandVerifDone")); }
          catch { setNote398(t("verifAppealFail")); } finally { setBusy(false); } // i398 inline
        }}>{t("brandVerifBtn")}</button>
      )}{note398 && <div role="status" style={{fontSize:13,fontWeight:700,marginTop:8}}>{note398}</div>}
    </div>
  );
}
