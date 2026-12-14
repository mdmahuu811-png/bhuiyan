"use client";
// Iteration 41 panels — render from src/lib/ops41.ts only, plus a public
// data-rights explainer on /campaigns.
import { useLang } from "@/lib/i18n";
import { DATA41, SETTINGS41, AUTH41, POE41, data41, settings41, auth41, poe41 } from "@/lib/ops41";
const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const Bullets = ({ items }: { items: readonly string[] }) => <ul style={{ ...gray, paddingLeft: 20, margin: "8px 0" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>;
export function Data41Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("data41Title")} style={{ marginBottom: 18 }}><h3>🗂️ {t("data41Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={DATA41} />
    <p style={gray}>Checker (preview): <b role="status">{data41("Export my profile and campaigns")}</b> · <b role="status">{data41("delete everything instantly, no records retained")}</b></p></section>;
}
export function Settings41Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("settings41Title")} style={{ marginBottom: 18 }}><h3>⚙️ {t("settings41Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={SETTINGS41} />
    <p style={gray}>Checker (preview): <b role="status">{settings41("Contact hidden until I share it")}</b> · <b role="status">{settings41("public phone by default")}</b></p></section>;
}
export function Auth41Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("auth41Title")} style={{ marginBottom: 18 }}><h3>🔐 {t("auth41Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={AUTH41} />
    <p style={gray}>Checker (preview): <b role="status">{auth41("Choose how to continue, or browse first")}</b> · <b role="status">{auth41("share your OTP with the mascot")}</b></p></section>;
}
export function Poe41Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("poe41Title")} style={{ marginBottom: 18 }}><h3>✅ {t("poe41Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={POE41} />
    <p style={gray}>Checker (preview): <b role="status">{poe41("Define deliverable and completion first")}</b> · <b role="status">{poe41("pay via displayed rail")}</b></p></section>;
}
/** Public data-rights explainer on /campaigns. */
export function DataGuide41() {
  const { t } = useLang();
  const rows: [string, string][] = [["dataHow", "dataHowDef"], ["settingsHow", "settingsHowDef"], ["authHow", "authHowDef"]];
  return (
    <section className="panel" aria-label={t("data41Title")} style={{ marginTop: 22 }}>
      <h3>🗂️ {t("data41Title")}</h3>
      {rows.map(([k, d]) => <div className="row" key={k}><b>{t(k)}</b><span style={{ ...gray, textAlign: "right", maxWidth: "65%" }}>{t(d)}</span></div>)}
    </section>
  );
}
