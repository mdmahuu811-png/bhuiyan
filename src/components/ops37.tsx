"use client";
// Iteration 37 panels — render from src/lib/ops37.ts only, plus a public
// notifications explainer on /campaigns.
import { useLang } from "@/lib/i18n";
import { NOTIF37, SUPP37, MASC37, notif37, supp37, masc37 } from "@/lib/ops37";
const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const Bullets = ({ items }: { items: readonly string[] }) => <ul style={{ ...gray, paddingLeft: 20, margin: "8px 0" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>;
export function Notif37Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("notif37Title")} style={{ marginBottom: 18 }}><h3>🔔 {t("notif37Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={NOTIF37} />
    <p style={gray}>Checker (preview): <b role="status">{notif37("Application received")}</b> · <b role="status">{notif37("payout sent")}</b></p></section>;
}
export function Supp37Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("supp37Title")} style={{ marginBottom: 18 }}><h3>🛟 {t("supp37Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={SUPP37} />
    <p style={gray}>Checker (preview): <b role="status">{supp37("Status and next step shown")}</b> · <b role="status">{supp37("24/7 guaranteed response")}</b></p></section>;
}
export function Masc37Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("masc37Title")} style={{ marginBottom: 18 }}><h3>🦎 {t("masc37Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={MASC37} />
    <p style={gray}>Checker (preview): <b role="status">{masc37("Here is the Help article")}</b> · <b role="status">{masc37("I approved your payout")}</b></p></section>;
}
/** Public notifications explainer on /campaigns. */
export function NotifGuide37() {
  const { t } = useLang();
  const rows: [string, string][] = [["notifHow", "notifHowDef"], ["notifPref", "notifPrefDef"], ["notifNever", "notifNeverDef"]];
  return (
    <section className="panel" aria-label={t("notif37Title")} style={{ marginTop: 22 }}>
      <h3>🔔 {t("notif37Title")}</h3>
      {rows.map(([k, d]) => <div className="row" key={k}><b>{t(k)}</b><span style={{ ...gray, textAlign: "right", maxWidth: "65%" }}>{t(d)}</span></div>)}
    </section>
  );
}
