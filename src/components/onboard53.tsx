"use client";
import Link from "next/link";
import { useState } from "react";
import { LANGS, useLang } from "@/lib/i18n";

// Iteration 53: 3-screen onboarding — language, role, goal.
// Language pills follow the locked owner order English, Bangla,
// Hindi, Nepali (LANGS). One choice per screen; skip anytime.
export function Onboard53() {
  const { lang, setLang, t } = useLang();
  const [step, setStep] = useState(0);
  const [role, setRole] = useState<"promoter">("promoter"); // i234 promoter-only
  const goals = [["/campaigns", t("goalEarn53")], ["/signup", t("goalJoin53")], ["/creators", t("goalLook53")]];
  return (
    <section className="onboard53" aria-label={t("onboard53")}>
      {/* i284 visible step names + aria-current; bars are indicators, never controls */}
      <ol className="onboard53-steps284" aria-label={({ en: `Step ${step + 1} of 3`, bn: `ধাপ ${step + 1} / 3`, hi: `चरण ${step + 1} / 3`, ne: `चरण ${step + 1} / 3` }[lang])} style={{ display: "flex", gap: 18, justifyContent: "center", flexWrap: "wrap", listStyle: "none", margin: 0, padding: 0, pointerEvents: "none" }}>
        {({ en: ["Language", "Promoter", "First goal"], bn: ["ভাষা", "প্রমোটার", "প্রথম লক্ষ্য"], hi: ["भाषा", "प्रमोटर", "पहला लक्ष्य"], ne: ["भाषा", "प्रमोटर", "पहिलो लक्ष्य"] }[lang]).map((label, i) => (
          <li key={label} aria-current={i === step ? "step" : undefined} style={{ display: "grid", justifyItems: "center", gap: 6, fontSize: 13, fontWeight: i === step ? 800 : 600, color: i === step ? "var(--purple-deep)" : "var(--gray)" }}>
            <i aria-hidden="true" style={{ width: 34, height: 6, borderRadius: 999, background: i <= step ? "var(--purple)" : "#e9e4f5" }} />{label}
          </li>))}
      </ol>
      {step === 0 && (<>
        <h2>{t("lang52")}</h2>
        <div className="onboard53-row" role="group" aria-label={t("lang52")}>
          {LANGS.map((l) => (
            <button key={l.code} type="button" className={lang === l.code ? "on" : ""} aria-pressed={lang === l.code}
              onClick={() => { setLang(l.code); setStep(1); }}>{l.label}</button>
          ))}
        </div>
      </>)}
      {step === 1 && (<>
        <h2>{t("role53")}</h2>
        <div className="onboard53-row">
          <button type="button" onClick={() => setStep(2)}>🎬 {{ en: "Promoter", bn: "প্রমোটার", hi: "प्रमोटर", ne: "प्रमोटर" }[lang]}</button>
        </div>
      </>)}
      {step === 2 && (<>
        <h2>{t("goal53")}</h2>
        <div className="onboard53-row">
          {goals.map(([href, label], i) => (
            <Link key={href + label} href={href} className={i === 0 ? "btn btn-lime" : "btn btn-ghost"}>{label}</Link>
          ))}
        </div>
      </>)}
      <p className="onboard53-skip">
        {step > 0 && <button type="button" onClick={() => setStep(step - 1)}>← {t("back53")}</button>}
        <Link href="/login">{t("welcome51")} →</Link>
        <Link href="/creators">{t("goalLook53")} →</Link>
      </p>
    </section>
  );
}

// Iteration 53: Creators/Campaigns search toggle, query preserved.
export function SearchToggle53({ active, q }: { active: "creators" | "campaigns"; q: string }) {
  const { t } = useLang();
  const suffix = q ? `?q=${encodeURIComponent(q)}` : "";
  return (
    <nav className="toggle53" aria-label={t("search53")}>
      <Link href={`/creators${suffix}`} aria-current={active === "creators" ? "page" : undefined} className={active === "creators" ? "on" : ""}>{t("creators53")}</Link>
      <Link href={`/campaigns${suffix}`} aria-current={active === "campaigns" ? "page" : undefined} className={active === "campaigns" ? "on" : ""}>{t("campaigns53")}</Link>
    </nav>
  );
}
