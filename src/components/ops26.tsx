"use client";
// Iteration 26 panels — render from src/lib/ops26.ts only. Preview/spec.
import { useState } from "react";
import { useLang } from "@/lib/i18n";
import { SEARCH26, REFERRAL26, ASSET26, searchNorm26, referral26 } from "@/lib/ops26";
const gray = { color: "var(--gray)", lineHeight: 1.7 } as const;
const Bullets = ({ items }: { items: readonly string[] }) => <ul style={{ ...gray, paddingLeft: 20, margin: "8px 0" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>;
export function Search26Panel() {
  const { t } = useLang(); const [q, setQ] = useState("Geming");
  return <section className="panel" aria-label={t("search26Title")} style={{ marginBottom: 18 }}><h3>🔎 {t("search26Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={SEARCH26} />
    <p style={gray}>Normalisation checker (preview): <input className="input" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Query" style={{ maxWidth: 160 }} /> → <b role="status">{searchNorm26(q) || "—"}</b></p></section>;
}
export function Asset26Panel() {
  const { t } = useLang(); const [consent, setConsent] = useState(true); const [disclosed, setDisclosed] = useState(true);
  return <section className="panel" aria-label={t("asset26Title")} style={{ marginBottom: 18 }}><h3>🦎 {t("asset26Title")} <span className="badge gray">{t("previewLbl")}</span></h3><Bullets items={[...REFERRAL26, ...ASSET26]} />
    <p style={gray}>Referral guard (preview): <label><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> recipient consent</label>{" "}
    <label><input type="checkbox" checked={disclosed} onChange={(e) => setDisclosed(e.target.checked)} /> perk disclosed</label> → <b role="status">{referral26(consent, disclosed)}</b></p></section>;
}
/** Public referral consent/disclosure note (bn/en/hi/ne via i18n). */
export function ReferralConsent26() {
  const { t } = useLang();
  return <section className="panel" aria-label={t("refConsentTitle")} style={{ marginTop: 18 }}><h3>🤝 {t("refConsentTitle")}</h3>
    <p style={gray}>{t("refConsentBody")}</p><p style={gray}>{t("refDiscloseBody")}</p></section>;
}
