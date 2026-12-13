"use client";
import Link from "next/link";
import { use } from "react";
import { helpArticles, type HelpArticleFull } from "@/lib/content";
import { useLang, type Lang } from "@/lib/i18n";

export default function HelpArticle({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { lang, setLang, t } = useLang();
  const a = (helpArticles as HelpArticleFull[]).find((x) => x.slug === slug);
  if (!a) return <div className="wrap empty"><div className="big">🔍</div><h1>Article not found</h1><Link className="btn btn-purple" href="/help">Help Centre</Link></div>;
  const title = lang === "bn" ? a.titleBn : lang === "hi" && a.titleHi ? a.titleHi : lang === "ne" && a.titleNe ? a.titleNe : a.titleEn;
  const body = lang === "bn" ? a.bodyBn : lang === "hi" && a.bodyHi ? a.bodyHi : lang === "ne" && a.bodyNe ? a.bodyNe : a.bodyEn;
  const titleOf = (x: HelpArticleFull) => lang === "bn" ? x.titleBn : lang === "hi" && x.titleHi ? x.titleHi : lang === "ne" && x.titleNe ? x.titleNe : x.titleEn;
  const langs: [Lang, string][] = [["en", "English"], ["bn", "বাংলা"], ["hi", "हिन्दी"], ["ne", "नेपाली"]];
  return (
    <div className="prose">
      <Link href="/help" style={{ color: "var(--purple)", fontWeight: 800 }}>← Help Centre</Link>
      <p><span className="chip">{a.cat}</span> <span className="chip">{t("helpLangs")}</span></p>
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
        <Link href="/contact" className="btn btn-purple">Contact us</Link>
      </div>
      <h2>{t("moreHelp")}</h2>
      {(helpArticles as HelpArticleFull[]).filter((x) => x.slug !== slug).slice(0, 4).map((x) => (
        <p key={x.slug}><Link href={`/help/${x.slug}`} style={{ color: "var(--purple)", fontWeight: 700 }}>{titleOf(x)} →</Link></p>
      ))}
    </div>
  );
}
