"use client";
// Iteration 45 panels — render from src/lib/ops45.ts only, plus a public
// notifications explainer on /campaigns.
import { useLang } from "@/lib/i18n";
import { NOTIF45, SUPPORT45, ADMIN45, CHAT45, notif45, support45, admin45, chat45 } from "@/lib/ops45";
const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const Bullets = ({ items }: { items: readonly string[] }) => <ul style={{ ...gray, paddingLeft: 20, margin: "8px 0" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>;
export function Notif45Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("notif45Title")} style={{ marginBottom: 18 }}><h3>🔔 {t("notif45Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={NOTIF45} />
    <p style={gray}>Checker (preview): <b role="status">{notif45("Application received")}</b> · <b role="status">{notif45("payout sent")}</b></p></section>;
}
export function Support45Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("support45Title")} style={{ marginBottom: 18 }}><h3>🛟 {t("support45Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={SUPPORT45} />
    <p style={gray}>Checker (preview): <b role="status">{support45("Case status visible")}</b> · <b role="status">{support45("send your otp")}</b></p></section>;
}
export function Admin45Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("admin45Title")} style={{ marginBottom: 18 }}><h3>🛡️ {t("admin45Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={ADMIN45} />
    <p style={gray}>Checker (preview): <b role="status">{admin45("Scoped queue")}</b> · <b role="status">{admin45("export all users")}</b></p></section>;
}
export function Chat45Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("chat45Title")} style={{ marginBottom: 18 }}><h3>🔎 {t("chat45Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={CHAT45} />
    <p style={gray}>Checker (preview): <b role="status">{chat45("Provisional, owner open")}</b> · <b role="status">{chat45("trademark cleared")}</b></p></section>;
}
/** Public notifications explainer on /campaigns. */
export function NotifGuide45() {
  const { t } = useLang();
  const rows: [string, string][] = [["notifHow", "notifHowDef"], ["supportHow", "supportHowDef"], ["adminHow", "adminHowDef"]];
  return (
    <section className="panel" aria-label={t("notif45Title")} style={{ marginTop: 22 }}>
      <h3>🔔 {t("notif45Title")}</h3>
      {rows.map(([k, d]) => <div className="row" key={k}><b>{t(k)}</b><span style={{ ...gray, textAlign: "right", maxWidth: "65%" }}>{t(d)}</span></div>)}
    </section>
  );
}
