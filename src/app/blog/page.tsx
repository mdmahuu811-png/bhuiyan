import { PageHero } from "@/components/ui";

const posts = [
  ["Creator Tips", "How logo promotion actually pays: views, proof and payouts explained", "A plain-language guide for creators earning from the videos they already post.", "5 min read"],
  ["For Brands", "Per-million-views pricing: why brands are moving away from flat fees", "Paying for verified reach instead of promises — how the model protects your budget.", "6 min read"],
  ["Growth", "10 Bangladeshi niches with the cheapest reach right now", "Village lifestyle, comedy and food creators deliver huge organic views. Here is the data.", "7 min read"],
  ["Creator Tips", "Get verified faster: the profile checklist reviewers look for", "Complete profiles with real portfolio links get approved first. Avoid these mistakes.", "4 min read"],
  ["For Brands", "Choosing creators by district: local trust beats big numbers", "A 200K creator in your customers' district can outsell a 2M national page.", "5 min read"],
  ["Platform", "Held payments, explained in one minute", "How campaign money stays safe until work is delivered and approved.", "3 min read"],
];

export default function BlogPage() {
  return (
    <>
      <PageHero title="Blog" sub="Guides for brands and creators growing with logo promotion in Bangladesh." />
      <section className="sec" style={{ paddingTop: 56 }}>
        <div className="wrap">
          <div className="grid3">
            {posts.map(([tag, title, desc, read], i) => (
              <article key={title} className="card" style={{ overflow: "hidden" }}>
                <div style={{ height: 180, background: `linear-gradient(135deg,hsl(${261 + i * 24},80%,42%),hsl(${311 + i * 24},85%,58%))`, display: "flex", alignItems: "flex-end", padding: 18 }}>
                  <span className="chip" style={{ background: "var(--lime)", color: "#1a2e05" }}>{tag}</span>
                </div>
                <div style={{ padding: 24 }}>
                  <h3 style={{ margin: "0 0 10px", fontSize: 19, lineHeight: 1.4 }}>{title}</h3>
                  <p style={{ color: "var(--gray)", lineHeight: 1.6, margin: "0 0 16px" }}>{desc}</p>
                  <span style={{ color: "var(--purple)", fontWeight: 700 }}>Read article · {read} →</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
