"use client";
// Iteration 43 panels — render from src/lib/ops43.ts only, plus a public
// checkout explainer on /campaigns.
import { useLang } from "@/lib/i18n";
import { CHECKOUT43, CHAT43, PERP43, ARENA43, checkout43, chat43, perp43, arena43 } from "@/lib/ops43";
const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const Bullets = ({ items }: { items: readonly string[] }) => <ul style={{ ...gray, paddingLeft: 20, margin: "8px 0" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>;
export function Checkout43Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("checkout43Title")} style={{ marginBottom: 18 }}><h3>🧾 {t("checkout43Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={CHECKOUT43} />
    <p style={gray}>Checker (preview): <b role="status">{checkout43("Preview total with illustrative fee")}</b> · <b role="status">{checkout43("pay now")}</b></p></section>;
}
export function Chat43Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("chat43Title")} style={{ marginBottom: 18 }}><h3>🎨 {t("chat43Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={CHAT43} />
    <p style={gray}>Checker (preview): <b role="status">{chat43("Mascot guides to help")}</b> · <b role="status">{chat43("mascot guarantees")}</b></p></section>;
}
export function Perp43Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("perp43Title")} style={{ marginBottom: 18 }}><h3>🔎 {t("perp43Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={PERP43} />
    <p style={gray}>Checker (preview): <b role="status">{perp43("Provisional, owner open")}</b> · <b role="status">{perp43("trademark cleared")}</b></p></section>;
}
export function Arena43Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("arena43Title")} style={{ marginBottom: 18 }}><h3>⚖️ {t("arena43Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={ARENA43} />
    <p style={gray}>Checker (preview): <b role="status">{arena43("Spec only, counsel pending")}</b> · <b role="status">{arena43("payout guaranteed")}</b></p></section>;
}
/** Public checkout explainer on /campaigns. */
export function CheckoutGuide43() {
  const { t } = useLang();
  const rows: [string, string][] = [["checkoutHow", "checkoutHowDef"], ["advanceHow", "advanceHowDef"], ["railsHow", "railsHowDef"]];
  return (
    <section className="panel" aria-label={t("checkout43Title")} style={{ marginTop: 22 }}>
      <h3>🧾 {t("checkout43Title")}</h3>
      {rows.map(([k, d]) => <div className="row" key={k}><b>{t(k)}</b><span style={{ ...gray, textAlign: "right", maxWidth: "65%" }}>{t(d)}</span></div>)}
    </section>
  );
}
