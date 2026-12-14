"use client";
// Iteration 40 panels — render from src/lib/ops40.ts only, plus a public
// creator/campaign explainer on /campaigns.
import { useLang } from "@/lib/i18n";
import { CREATOR40, CAMP40, ONBOARD40, MOBILE40, creator40, camp40, onboard40, mobile40 } from "@/lib/ops40";
const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const Bullets = ({ items }: { items: readonly string[] }) => <ul style={{ ...gray, paddingLeft: 20, margin: "8px 0" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>;
export function Creator40Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("creator40Title")} style={{ marginBottom: 18 }}><h3>👤 {t("creator40Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={CREATOR40} />
    <p style={gray}>Checker (preview): <b role="status">{creator40("Channel ownership checked, metrics as of today")}</b> · <b role="status">{creator40("verified creator with guaranteed audience")}</b></p></section>;
}
export function Camp40Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("camp40Title")} style={{ marginBottom: 18 }}><h3>📣 {t("camp40Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={CAMP40} />
    <p style={gray}>Checker (preview): <b role="status">{camp40("Logo in first 3 seconds, 30 days usage")}</b> · <b role="status">{camp40("unlimited usage forever")}</b></p></section>;
}
export function Onboard40Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("onboard40Title")} style={{ marginBottom: 18 }}><h3>🧭 {t("onboard40Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={ONBOARD40} />
    <p style={gray}>Checker (preview): <b role="status">{onboard40("Optional marketing, off by default")}</b> · <b role="status">{onboard40("pay to get verified")}</b></p></section>;
}
export function Mobile40Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("mobile40Title")} style={{ marginBottom: 18 }}><h3>📱 {t("mobile40Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={MOBILE40} />
    <p style={gray}>Checker (preview): <b role="status">{mobile40("Fits 360px, Bangla wraps")}</b> · <b role="status">{mobile40("desktop only")}</b></p></section>;
}
/** Public creator/campaign explainer on /campaigns. */
export function CreatorGuide40() {
  const { t } = useLang();
  const rows: [string, string][] = [["creatorHow", "creatorHowDef"], ["campHow", "campHowDef"], ["onboardHow", "onboardHowDef"]];
  return (
    <section className="panel" aria-label={t("creator40Title")} style={{ marginTop: 22 }}>
      <h3>👤 {t("creator40Title")}</h3>
      {rows.map(([k, d]) => <div className="row" key={k}><b>{t(k)}</b><span style={{ ...gray, textAlign: "right", maxWidth: "65%" }}>{t(d)}</span></div>)}
    </section>
  );
}
