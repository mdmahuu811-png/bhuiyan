"use client";
// Iteration 46 panels — render from src/lib/ops46.ts only, plus a public
// privacy explainer on /campaigns.
import { useLang } from "@/lib/i18n";
import { PRIV46, ANALYTICS46, CHAT46, priv46, analytics46, chat46 } from "@/lib/ops46";
const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const Bullets = ({ items }: { items: readonly string[] }) => <ul style={{ ...gray, paddingLeft: 20, margin: "8px 0" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>;
export function Priv46Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("priv46Title")} style={{ marginBottom: 18 }}><h3>🔐 {t("priv46Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={PRIV46} />
    <p style={gray}>Checker (preview): <b role="status">{priv46("Data map published")}</b> · <b role="status">{priv46("sell your data")}</b></p></section>;
}
export function Analytics46Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("analytics46Title")} style={{ marginBottom: 18 }}><h3>📊 {t("analytics46Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={ANALYTICS46} />
    <p style={gray}>Checker (preview): <b role="status">{analytics46("Demo event labelled")}</b> · <b role="status">{analytics46("payout completed")}</b></p></section>;
}
export function Chat46Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("chat46Title")} style={{ marginBottom: 18 }}><h3>🔎 {t("chat46Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={CHAT46} />
    <p style={gray}>Checker (preview): <b role="status">{chat46("Provisional, owner open")}</b> · <b role="status">{chat46("trademark cleared")}</b></p></section>;
}
/** Public privacy explainer on /campaigns. */
export function PrivGuide46() {
  const { t } = useLang();
  const rows: [string, string][] = [["privHow", "privHowDef"], ["analyticsHow", "analyticsHowDef"], ["consentHow", "consentHowDef"]];
  return (
    <section className="panel" aria-label={t("priv46Title")} style={{ marginTop: 22 }}>
      <h3>🔐 {t("priv46Title")}</h3>
      {rows.map(([k, d]) => <div className="row" key={k}><b>{t(k)}</b><span style={{ ...gray, textAlign: "right", maxWidth: "65%" }}>{t(d)}</span></div>)}
    </section>
  );
}
