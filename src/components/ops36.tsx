"use client";
// Iteration 36 panels — render from src/lib/ops36.ts only, plus a public
// verification explainer on /campaigns.
import { useLang } from "@/lib/i18n";
import { VER36, BRAND36, MIST36, verify36, brand36, trust36 } from "@/lib/ops36";
const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const Bullets = ({ items }: { items: readonly string[] }) => <ul style={{ ...gray, paddingLeft: 20, margin: "8px 0" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>;
export function Ver36Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("ver36Title")} style={{ marginBottom: 18 }}><h3>🪪 {t("ver36Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={VER36} />
    <p style={gray}>Checker (preview): <b role="status">{verify36("Channel ownership checked, expires stated")}</b> · <b role="status">{verify36("guaranteed audience")}</b></p></section>;
}
export function Brand36Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("brand36Title")} style={{ marginBottom: 18 }}><h3>🎨 {t("brand36Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={BRAND36} />
    <p style={gray}>Checker (preview): <b role="status">{brand36("header")}</b> · <b role="status">{brand36("checkout")}</b></p></section>;
}
export function Mist36Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("mist36Title")} style={{ marginBottom: 18 }}><h3>📜 {t("mist36Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={MIST36} />
    <p style={gray}>Checker (preview): <b role="status">{trust36("claim registry row")}</b> · <b role="status">{trust36("best platform")}</b></p></section>;
}
/** Public verification explainer on /campaigns. */
export function VerifyGuide36() {
  const { t } = useLang();
  const rows: [string, string][] = [["verHow", "verHowDef"], ["verBadge", "verBadgeDef"], ["verFix", "verFixDef"]];
  return (
    <section className="panel" aria-label={t("ver36Title")} style={{ marginTop: 22 }}>
      <h3>🪪 {t("ver36Title")}</h3>
      {rows.map(([k, d]) => <div className="row" key={k}><b>{t(k)}</b><span style={{ ...gray, textAlign: "right", maxWidth: "65%" }}>{t(d)}</span></div>)}
    </section>
  );
}
