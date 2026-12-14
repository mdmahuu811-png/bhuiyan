import Link from "next/link";
import { categories, creators, slugify } from "@/lib/data";
import { CreatorCard, PageHero } from "@/components/ui";

export default function CategoriesPage() {
  return (
    <>
      <PageHero title="Categories" sub="Browse creators by the content their audience loves. Counts show current demo profiles while real creators onboard." />
      <section className="sec cat52" style={{ paddingTop: 36 }}>
        <div className="wrap">
          <div className="grid4">
            {categories.map((c) => (
              <Link key={c.name} href={`/categories/${slugify(c.name)}`} className="card cat">
                <div className="cat-ic">{c.icon}</div>
                <h3>{c.name}</h3>
                <p>{c.desc}</p>
                <p style={{ marginTop: 12, fontWeight: 700, color: "var(--purple)" }}>{creators.filter((x) => x.category === c.name).length} demo creators →</p>
              </Link>
            ))}
          </div>
          <details className="fold49 cat52-fold"><summary>Trending creators</summary>
            <div className="grid3" style={{ paddingBottom: 18 }}>
              {creators.slice(6, 9).map((c) => <CreatorCard key={c.id} c={c} />)}
            </div>
          </details>
        </div>
      </section>
    </>
  );
}
