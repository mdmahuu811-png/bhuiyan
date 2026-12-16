"use client";
// Iteration 42 panels — render from src/lib/ops42.ts only, plus a public
// dashboard explainer on /campaigns.
import { useLang } from "@/lib/i18n";
import { DASH42, ORDER42, BROWSE42, ARENA42, dash42, order42, browse42, arena42 } from "@/lib/ops42";
const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const Bullets = ({ items }: { items: readonly string[] }) => <ul style={{ ...gray, paddingLeft: 20, margin: "8px 0" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>;
export function Dash42Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("dash42Title")} style={{ marginBottom: 18 }}><h3>🧭 {t("dash42Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={DASH42} />
    <p style={gray}>Checker (preview): <b role="status">{dash42("Next action: review application by Friday, Dhaka time")}</b> · <b role="status">{dash42("demo balance is real")}</b></p></section>;
}
export function Order42Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("order42Title")} style={{ marginBottom: 18 }}><h3>🧾 {t("order42Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={ORDER42} />
    <p style={gray}>Checker (preview): <b role="status">{order42("Live link plus checkpoint views attached")}</b> · <b role="status">{order42("screenshot is enough proof")}</b></p></section>;
}
export function Browse42Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("browse42Title")} style={{ marginBottom: 18 }}><h3>🌐 {t("browse42Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={BROWSE42} />
    <p style={gray}>Checker (preview): <b role="status">{browse42("Browse categories, no ranking claim")}</b> · <b role="status">{browse42("mascot recommends this creator")}</b></p></section>;
}
export function Arena42Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("arena42Title")} style={{ marginBottom: 18 }}><h3>⚖️ {t("arena42Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={ARENA42} />
    <p style={gray}>Checker (preview): <b role="status">{arena42("Dispute ladder published, counsel review pending")}</b> · <b role="status">{arena42("escrow guaranteed by Iftopia")}</b></p></section>;
}
/** Public dashboard explainer on /campaigns. */
export function DashGuide42() {
  const { t } = useLang();
  const rows: [string, string][] = [["dashHow", "dashHowDef"], ["orderHow", "orderHowDef"], ["browseHow", "browseHowDef"]];
  return (
    <section className="panel" aria-label={t("dash42Title")} style={{ marginTop: 22 }}>
      <h3>🧭 {t("dash42Title")}</h3>
      {rows.map(([k, d]) => <div className="row" key={k}><b>{t(k)}</b><span style={{ ...gray, textAlign: "right", maxWidth: "65%" }}>{t(d)}</span></div>)}
    </section>
  );
}
