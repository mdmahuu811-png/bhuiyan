"use client";
// Iteration 14 UI: public portfolio panel, portfolio editor, repeat-order
// link, prohibited-brief safety scan panel.
import { useState } from "react";
import Link from "next/link";
import { useLang } from "@/lib/i18n";
import {
  MAX_PORTFOLIO, validatePortfolioItem, detectPlatform, scanBrief,
  repeatOrderHref, type PortfolioItem,
} from "@/lib/showcase";

const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;

// Public portfolio: real creator links when present; labelled sample tiles
// only for demo profiles with no real links.
export function PortfolioPanel({ items, live, hue }: { items?: PortfolioItem[]; live: boolean; hue: number }) {
  const { t } = useLang();
  const real = items ?? [];
  return (
    <section className="panel" style={{ marginBottom: 22 }}>
      <h3>{t("portfolio")} {real.length > 0
        ? <span className="badge green">● {t("portfolioLive")}</span>
        : <span className="badge amber">◐ {t("portfolioSample")}</span>}</h3>
      {real.length > 0 ? (
        <div className="grid3">{real.map((p) => (
          <a key={p.url} href={p.url} target="_blank" rel="noopener noreferrer nofollow"
            style={{ borderRadius: 14, minHeight: 150, display: "flex", flexDirection: "column", gap: 8, alignItems: "center", justifyContent: "center", color: "#fff", padding: 16, textAlign: "center", textDecoration: "none", background: `linear-gradient(135deg,hsl(${hue},80%,38%),hsl(${(hue + 50) % 360},85%,52%))` }}>
            <span style={{ fontSize: 34 }}>▶</span>
            <b style={{ lineHeight: 1.4 }}>{p.title}</b>
            <span className="badge">{p.platform} · {t("portfolioOpen")} ↗</span>
          </a>))}
        </div>
      ) : (
        <div className="grid3">{[1, 2, 3].map((i) => (
          <div key={i} style={{ borderRadius: 14, height: 150, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 34, background: `linear-gradient(135deg,hsl(${(hue + i * 40) % 360},80%,42%),hsl(${(hue + i * 40 + 50) % 360},85%,58%))` }}>▶</div>))}
        </div>
      )}
      <p style={{ ...gray, fontSize: 14 }}>{real.length > 0 ? t("portfolioNote") : t("portfolioEmpty")}{live && real.length === 0 ? " " + t("portfolioEmptyLive") : ""}</p>
    </section>
  );
}

// Editor used inside the profile form; parent owns state + saving.
export function PortfolioEditor({ items, onChange }: { items: PortfolioItem[]; onChange: (v: PortfolioItem[]) => void }) {
  const { t } = useLang();
  const [title, setTitle] = useState(""); const [url, setUrl] = useState("");
  const [own, setOwn] = useState(false); const [err, setErr] = useState("");
  function add() {
    const errs = validatePortfolioItem(title, url);
    if (errs.length) { setErr(t(errs[0])); return; }
    if (!own) { setErr(t("portfolioOwnErr")); return; }
    if (items.length >= MAX_PORTFOLIO) { setErr(t("portfolioMax")); return; }
    if (items.some((p) => p.url === url.trim())) { setErr(t("portfolioDup")); return; }
    onChange([...items, { title: title.trim(), url: url.trim(), platform: detectPlatform(url) }]);
    setTitle(""); setUrl(""); setOwn(false); setErr("");
  }
  return (
    <div style={{ marginTop: 18 }}>
      <h3 style={{ marginBottom: 6 }}>{t("portfolio")} ({items.length}/{MAX_PORTFOLIO})</h3>
      <p style={{ ...gray, fontSize: 14, marginTop: 0 }}>{t("portfolioEditorNote")}</p>
      {items.map((p, i) => (
        <div className="row" key={p.url}>
          <div><b>{p.title}</b> <span className="badge gray">{p.platform}</span>
            <div style={{ color: "var(--gray)", fontSize: 13, wordBreak: "break-all" }}>{p.url}</div></div>
          <button type="button" className="btn btn-ghost" style={{ padding: "6px 14px", fontSize: 13 }}
            onClick={() => onChange(items.filter((_, j) => j !== i))}>{t("portfolioRemove")}</button>
        </div>))}
      {err && <div className="err" role="alert">{err}</div>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 12, marginTop: 10 }}>
        <div className="field"><label className="lbl" htmlFor="pf-port-title">{t("portfolioTitleLbl")}</label>
          <input id="pf-port-title" className="input" value={title} maxLength={80} onChange={(e) => setTitle(e.target.value)} placeholder={t("portfolioTitlePh")} /></div>
        <div className="field"><label className="lbl" htmlFor="pf-port-url">{t("portfolioUrlLbl")}</label>
          <input id="pf-port-url" className="input" type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" /></div>
      </div>
      <label style={{ display: "flex", gap: 10, alignItems: "flex-start", margin: "10px 0", lineHeight: 1.6, cursor: "pointer" }}>
        <input type="checkbox" checked={own} onChange={(e) => setOwn(e.target.checked)} style={{ marginTop: 4 }} />
        <span>{t("portfolioOwn")}</span></label>
      <button type="button" className="btn btn-ghost" onClick={add} disabled={items.length >= MAX_PORTFOLIO}>
        + {t("portfolioAdd")}</button>
      {items.length >= MAX_PORTFOLIO && <span style={{ marginLeft: 10, color: "var(--gray)", fontSize: 14 }}>{t("portfolioMax")}</span>}
    </div>
  );
}

export function RepeatOrderLink({ creatorUsername, packageId }: { creatorUsername?: string; packageId?: string }) {
  const { t } = useLang();
  if (!creatorUsername) return null;
  return <Link href={repeatOrderHref(creatorUsername, packageId)} className="btn btn-ghost" style={{ padding: "6px 14px", fontSize: 13 }}>
    ↻ {t("repeatOrder")}</Link>;
}

// Live wording scan shown in the brief step + review; flags, never approves.
export function SafetyScanPanel({ text }: { text: string }) {
  const { t } = useLang();
  const flags = scanBrief(text);
  if (!text.trim()) return null;
  return (
    <div className={flags.length ? "err" : "ok"} role="status" style={{ marginTop: 14 }}>
      <b>{flags.length ? "⚠ " + t("safetyFlag") : "✔ " + t("safetyOk")}</b>
      {flags.length > 0 && <span> {flags.map((f) => t("safety_" + f)).join(" · ")}</span>}
      <div style={{ fontSize: 13, marginTop: 4 }}>{t("safetyNote")}</div>
    </div>
  );
}
