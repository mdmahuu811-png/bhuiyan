"use client";
// Iteration 33 panels — render from src/lib/ops33.ts only, plus a public
// funding/order explainer on /campaigns.
import { useLang } from "@/lib/i18n";
import { FUND33, ORDER33, ICON33, QWEN33, MIST33, funding33, quote33, order33, icon33 } from "@/lib/ops33";
const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const Bullets = ({ items }: { items: readonly string[] }) => <ul style={{ ...gray, paddingLeft: 20, margin: "8px 0" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>;
export function Fund33Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("fund33Title")} style={{ marginBottom: 18 }}><h3>💰 {t("fund33Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={FUND33} />
    <p style={gray}>Checker (preview): <b role="status">{funding33("Sample: funded preview — no money held")}</b> · <b role="status">{quote33(30000, 50)}</b></p></section>;
}
export function Order33Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("order33Title")} style={{ marginBottom: 18 }}><h3>🧾 {t("order33Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={ORDER33} />
    <p style={gray}>Checker (preview): <b role="status">{order33("checkpoints")}</b> · <b role="status">{order33("unknown")}</b></p></section>;
}
export function Icon33Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("icon33Title")} style={{ marginBottom: 18 }}><h3>📱 {t("icon33Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={ICON33} />
    <p style={gray}>Checker (preview): <b role="status">{icon33("maskable-512")}</b> · <b role="status">{icon33("checkout")}</b></p></section>;
}
export function Qwen33Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("qwen33Title")} style={{ marginBottom: 18 }}><h3>🌐 {t("qwen33Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={QWEN33} /></section>;
}
export function Mist33Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("mist33Title")} style={{ marginBottom: 18 }}><h3>⚖️ {t("mist33Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={MIST33} /></section>;
}
/** Public funding / order explainer on /campaigns. */
export function FundingGuide33() {
  const { t } = useLang();
  const rows: [string, string][] = [["fundHow", "fundHowDef"], ["quoteHow", "quoteHowDef"], ["orderHow", "orderHowDef"]];
  return (
    <section className="panel" aria-label={t("fund33Title")} style={{ marginTop: 22 }}>
      <h3>💰 {t("fund33Title")}</h3>
      {rows.map(([k, d]) => <div className="row" key={k}><b>{t(k)}</b><span style={{ ...gray, textAlign: "right", maxWidth: "65%" }}>{t(d)}</span></div>)}
    </section>
  );
}
