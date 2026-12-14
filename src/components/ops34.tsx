"use client";
// Iteration 34 panels — render from src/lib/ops34.ts only, plus a public
// payout/proof explainer on /campaigns.
import { useLang } from "@/lib/i18n";
import { PAY34, PROOF34, SPLASH34, MIST34, payout34, proof34, splash34 } from "@/lib/ops34";
const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const Bullets = ({ items }: { items: readonly string[] }) => <ul style={{ ...gray, paddingLeft: 20, margin: "8px 0" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>;
export function Pay34Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("pay34Title")} style={{ marginBottom: 18 }}><h3>💸 {t("pay34Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={PAY34} />
    <p style={gray}>Checker (preview): <b role="status">{payout34("Payout sent on 14 Dec")}</b> · <b role="status">{payout34("instant payout")}</b></p></section>;
}
export function Proof34Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("proof34Title")} style={{ marginBottom: 18 }}><h3>🔎 {t("proof34Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={PROOF34} />
    <p style={gray}>Checker (preview): <b role="status">{proof34("checkpoint-evidence")}</b> · <b role="status">{proof34("screenshot")}</b></p></section>;
}
export function Splash34Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("splash34Title")} style={{ marginBottom: 18 }}><h3>✨ {t("splash34Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={SPLASH34} />
    <p style={gray}>Checker (preview): <b role="status">{splash34("loading")}</b> · <b role="status">{splash34("checkout")}</b></p></section>;
}
export function Mist34Panel() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("mist34Title")} style={{ marginBottom: 18 }}><h3>⚖️ {t("mist34Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={MIST34} /></section>;
}
/** Public payout / proof explainer on /campaigns. */
export function PayoutGuide34() {
  const { t } = useLang();
  const rows: [string, string][] = [["payoutHow", "payoutHowDef"], ["proofHow", "proofHowDef"], ["clawHow", "clawHowDef"]];
  return (
    <section className="panel" aria-label={t("pay34Title")} style={{ marginTop: 22 }}>
      <h3>💸 {t("pay34Title")}</h3>
      {rows.map(([k, d]) => <div className="row" key={k}><b>{t(k)}</b><span style={{ ...gray, textAlign: "right", maxWidth: "65%" }}>{t(d)}</span></div>)}
    </section>
  );
}
