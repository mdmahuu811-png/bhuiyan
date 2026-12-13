import Link from "next/link";
import { campaigns } from "@/lib/data";
import { CampaignCard, PageHero } from "@/components/ui";

export default function CampaignsPage() {
  return (
    <>
      <PageHero title="Live Campaigns" sub="Funded brand campaigns looking for creators right now. Apply in one tap after signup." />
      <section className="sec" style={{ paddingTop: 56 }}>
        <div className="wrap">
          <div className="grid3">
            {campaigns.map((c) => <CampaignCard key={c.id} c={c} />)}
          </div>
          <div className="cta" style={{ marginTop: 56 }}>
            <div>
              <h2>Are you a brand?</h2>
              <p>Create a campaign and let verified creators come to you.</p>
            </div>
            <Link href="/signup" className="btn btn-lime">Create a Campaign</Link>
          </div>
        </div>
      </section>
    </>
  );
}
