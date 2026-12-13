"use client";
import Link from "next/link";
import { use } from "react";
import { helpArticles } from "@/lib/content";
import { useLang } from "@/lib/i18n";

export default function HelpArticle({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { lang, setLang } = useLang(); const bn = lang === "bn";
  const a = helpArticles.find((x) => x.slug === slug);
  if (!a) return <div className="wrap empty"><div className="big">🔍</div><h1>Article not found</h1><Link className="btn btn-purple" href="/help">Help Centre</Link></div>;
  return (
    <div className="prose">
      <Link href="/help" style={{ color: "var(--purple)", fontWeight: 800 }}>← Help Centre</Link>
      <p><span className="chip">{a.cat}</span> <span className="chip">বাংলা + English</span></p>
      <h1>{bn ? a.titleBn : a.titleEn}</h1>
      <div style={{ display: "flex", gap: 10, marginBottom: 24 }}>
        <button className="btn btn-ghost" aria-pressed={!bn} onClick={() => setLang("en")}>English</button>
        <button className="btn btn-ghost" aria-pressed={bn} onClick={() => setLang("bn")}>বাংলা</button>
      </div>
      {(bn ? a.bodyBn : a.bodyEn).map((para, i) => <p key={i} style={{ fontSize: 17 }}>{para}</p>)}
      <div className="panel" style={{ marginTop: 36 }}>
        <h3>Still stuck?</h3>
        <p style={{ color: "var(--gray)", lineHeight: 1.7 }}>Log in and open a support ticket from your dashboard, or message Support in Messages. We reply within 24–48 hours on working days.</p>
        <Link href="/contact" className="btn btn-purple">Contact us</Link>
      </div>
      <h2>More help</h2>
      {helpArticles.filter((x) => x.slug !== slug).slice(0, 4).map((x) => (
        <p key={x.slug}><Link href={`/help/${x.slug}`} style={{ color: "var(--purple)", fontWeight: 700 }}>{bn ? x.titleBn : x.titleEn} →</Link></p>
      ))}
    </div>
  );
}
