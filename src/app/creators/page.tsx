"use client";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { creators, categories } from "@/lib/data";
import { CreatorCard, PageHero } from "@/components/ui";

const platforms = ["Facebook", "TikTok", "YouTube", "Instagram"];
const districts = [...new Set(creators.map((c) => c.location))];

function Directory() {
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [cats, setCats] = useState<string[]>([]);
  const [plats, setPlats] = useState<string[]>([]);
  const [locs, setLocs] = useState<string[]>([]);
  const [sort, setSort] = useState("popular");
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const toggle = (list: string[], set: (v: string[]) => void, v: string) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const results = useMemo(() => {
    let r = creators.filter((c) =>
      (!q || `${c.name} ${c.category} ${c.location}`.toLowerCase().includes(q.toLowerCase())) &&
      (!cats.length || cats.includes(c.category)) &&
      (!plats.length || plats.some((p) => c.platforms.includes(p))) &&
      (!locs.length || locs.includes(c.location)) &&
      (!verifiedOnly || c.verified)
    );
    if (sort === "price-low") r = [...r].sort((a, b) => a.fromPrice - b.fromPrice);
    if (sort === "price-high") r = [...r].sort((a, b) => b.fromPrice - a.fromPrice);
    if (sort === "rating") r = [...r].sort((a, b) => b.rating - a.rating);
    if (sort === "popular") r = [...r].sort((a, b) => b.jobs - a.jobs);
    return r;
  }, [q, cats, plats, locs, sort, verifiedOnly]);

  return (
    <>
      <PageHero title="Find Creators" sub="Verified Bangladeshi creators ready to carry your logo. Filter by category, platform, district and price." />
      <div className="wrap directory">
        <aside className="filters">
          <h3>Filters</h3>
          <div className="fgroup">
            <h4>Category</h4>
            {categories.map((c) => (
              <label key={c.name}>
                <input type="checkbox" checked={cats.includes(c.name)}
                  onChange={() => toggle(cats, setCats, c.name)} /> {c.name}
              </label>
            ))}
          </div>
          <div className="fgroup">
            <h4>Platform</h4>
            {platforms.map((p) => (
              <label key={p}>
                <input type="checkbox" checked={plats.includes(p)}
                  onChange={() => toggle(plats, setPlats, p)} /> {p}
              </label>
            ))}
          </div>
          <div className="fgroup">
            <h4>District</h4>
            {districts.map((d) => (
              <label key={d}>
                <input type="checkbox" checked={locs.includes(d)}
                  onChange={() => toggle(locs, setLocs, d)} /> {d}
              </label>
            ))}
          </div>
          <div className="fgroup">
            <label>
              <input type="checkbox" checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)} /> Verified only ✔
            </label>
          </div>
          <button className="btn btn-ghost" style={{ width: "100%" }}
            onClick={() => { setQ(""); setCats([]); setPlats([]); setLocs([]); setVerifiedOnly(false); }}>
            Clear all filters
          </button>
        </aside>
        <div>
          <div className="toolbar">
            <input className="input" placeholder="🔍 Search by name, category or district…"
              value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search creators" />
            <select className="input" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort creators">
              <option value="popular">Most popular</option>
              <option value="rating">Highest rated</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
            </select>
          </div>
          <p style={{ color: "var(--gray)", marginTop: 0 }}>{results.length} creators found</p>
          {results.length ? (
            <div className="grid3" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))" }}>
              {results.map((c) => <CreatorCard key={c.id} c={c} />)}
            </div>
          ) : (
            <div className="panel" style={{ textAlign: "center", padding: 56 }}>
              <div style={{ fontSize: 44 }}>🔍</div>
              <h3>No creators match those filters</h3>
              <p style={{ color: "var(--gray)" }}>Try removing a filter or searching a different district.</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default function CreatorsPage() {
  return <Suspense><Directory /></Suspense>;
}
