"use client";
import Link from "next/link";
import { useState } from "react";
import { PageHero } from "@/components/ui";
import { posts } from "@/lib/content";
import { useLang } from "@/lib/i18n";
import { LineIcon } from "@/components/line-icon";

export default function BlogPage() {
  const { lang } = useLang(); const bn = lang === "bn";
  const [tag, setTag] = useState("All"); const [q, setQ] = useState("");
  const tags = ["All", ...new Set(posts.map((p) => p.tag))];
  const shown = posts.filter((p) => (tag === "All" || p.tag === tag) &&
    (!q || `${p.titleEn} ${p.titleBn}`.toLowerCase().includes(q.toLowerCase())));
  return (
    <>
      <PageHero title="Blog" sub="Guides for promoters growing with logo promotion in Bangladesh. English ও বাংলা." />
      <section className="sec" style={{ paddingTop: 48 }}>
        <div className="wrap">
          <div className="toolbar">
            <input className="input" placeholder="Search articles…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search articles" />
            {tags.map((x) => <button key={x} className={`btn ${tag === x ? "btn-purple" : "btn-ghost"}`} aria-pressed={tag === x} onClick={() => setTag(x)}>{x}</button>)}
          </div>
          <p style={{ color: "var(--gray)" }} aria-live="polite">{shown.length} articles</p>
          {shown.length ? (
            <div className="grid3">
              {shown.map((p) => (
                <article key={p.slug} className="card" style={{ overflow: "hidden", position: "relative" }}>
                  <Link href={`/blog/${p.slug}`} className="card-stretch" aria-label={bn ? p.titleBn : p.titleEn} />
                  <div style={{ height: 180, background: "#f5f3ff", display: "flex", alignItems: "flex-end", padding: 18, gap: 8 }}>
                    <span className="chip" style={{ background: "#ede9fe", color: "#6d28d9" }}>{p.tag}</span>
                    <span className="chip">English + বাংলা</span>
                  </div>
                  <div style={{ padding: 24 }}>
                    <h3 style={{ margin: "0 0 10px", fontSize: 19, lineHeight: 1.4 }}>{bn ? p.titleBn : p.titleEn}</h3>
                    <p style={{ color: "var(--gray)", lineHeight: 1.6, margin: "0 0 14px" }}>{bn ? p.descBn : p.descEn}</p>
                    <p style={{ color: "var(--gray)", fontSize: 13, margin: "0 0 12px" }}>{p.author} · {p.date} · {p.read}</p>
                    <span style={{ color: "var(--purple)", fontWeight: 700 }}>Read article →</span>
                  </div>
                </article>))}
            </div>) : <div className="panel empty"><div className="big big72"><LineIcon name="search" size={34} /></div><h3>No articles match</h3></div>}
        </div>
      </section>
    </>
  );
}
