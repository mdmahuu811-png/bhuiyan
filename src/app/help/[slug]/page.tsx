"use client";
import Link from "next/link";
import { use } from "react";
import { helpArticles, type HelpArticleFull } from "@/lib/content";
import { useLang, type Lang } from "@/lib/i18n";
import { notFound } from "next/navigation";

export default function HelpArticle({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ q?: string; topic?: string }> }) {
  const { slug } = use(params); const sp397 = use(searchParams); // i397 back keeps help search
  const backHref397 = "/help" + (sp397.q || sp397.topic ? "?" + new URLSearchParams({ ...(sp397.q ? { q: sp397.q } : {}), ...(sp397.topic ? { topic: sp397.topic } : {}) }) : "");
  const { lang, setLang, t } = useLang();
  const a = (helpArticles as HelpArticleFull[]).find((x) => x.slug === slug);
  if (!a) notFound(); // I23: unknown slug = real 404
  const title = lang === "bn" ? a.titleBn : lang === "hi" && a.titleHi ? a.titleHi : lang === "ne" && a.titleNe ? a.titleNe : a.titleEn;
  const body = lang === "bn" ? a.bodyBn : lang === "hi" && a.bodyHi ? a.bodyHi : lang === "ne" && a.bodyNe ? a.bodyNe : a.bodyEn;
  const titleOf = (x: HelpArticleFull) => lang === "bn" ? x.titleBn : lang === "hi" && x.titleHi ? x.titleHi : lang === "ne" && x.titleNe ? x.titleNe : x.titleEn;
  const langs: [Lang, string][] = [["en", "English"], ["bn", "বাংলা"], ["hi", "हिन्दी"], ["ne", "नेपाली"]];
  // i272 back link, category chip and contact button follow the interface
  // language (were English-only); category labels reuse the help-page keys.
  const catKey272: Record<string, string> = { "Getting Started": "catStart237", "For Promoters": "catProm237", "For Creators": "catProm237", "Campaigns": "catCamp237", "Payments & Payouts": "catPay237", "Trust & Safety": "catTrust237", "Account Settings": "catAcct237" };
  const back272 = lang === "bn" ? "← সাহায্য কেন্দ্র" : lang === "hi" ? "← सहायता केंद्र" : lang === "ne" ? "← सहायता केन्द्र" : "← Help Centre";
  const contact272 = lang === "bn" ? "যোগাযোগ করুন" : lang === "hi" ? "संपर्क करें" : lang === "ne" ? "सम्पर्क गर्नुहोस्" : "Contact us";
  return (
    <div className="prose">
      <Link href={backHref397} style={{ color: "var(--purple)", fontWeight: 800, display: "inline-flex", minHeight: 44, alignItems: "center" }}>{back272}</Link>
      <p><span className="chip">{catKey272[a.cat] ? t(catKey272[a.cat]) : a.cat}</span> <span className="chip">{t("helpLangs")}</span></p>
      <h1>{title}</h1>
      <div style={{ display: "flex", gap: 10, marginBottom: 24, flexWrap: "wrap" }}>
        {langs.map(([code, label]) => (
          <button key={code} className="btn btn-ghost" aria-pressed={lang === code} onClick={() => setLang(code)}>{label}</button>
        ))}
      </div>
      {body.map((para, i) => <p key={i} style={{ fontSize: 17 }}>{para}</p>)}
      <div className="panel" style={{ marginTop: 36 }}>
        <h3>{t("stillStuck")}</h3>
        <p style={{ color: "var(--gray)", lineHeight: 1.7 }}>{t("stillStuckBody")}</p>
        <Link href="/contact" className="btn btn-purple">{contact272}</Link>
      </div>
      <h2>{t("moreHelp")}</h2>
      {(helpArticles as HelpArticleFull[]).filter((x) => x.slug !== slug).slice(0, 4).map((x) => (
        <p key={x.slug}><Link href={`/help/${x.slug}`} style={{ color: "var(--purple)", fontWeight: 700 }}>{titleOf(x)} →</Link></p>
      ))}
    </div>
  );
}
