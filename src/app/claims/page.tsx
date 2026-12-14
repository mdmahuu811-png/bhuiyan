import { PageHero } from "@/components/ui";
import Link from "next/link";
import { ClaimRegistryPanel } from "@/components/ops";
import { SeoPanel } from "@/components/ops18";
export const metadata = { title: "Claim registry — bhuiyan", description: "Every badge and money claim on bhuiyan: what evidence backs it and what states it can be in. No claim is made that is not listed here." };
export default function P() {
  return (<>
    <PageHero title="Claim registry" sub="What every badge and money claim on this site actually means — evidence, states and limits." />
    <section className="sec"><div className="wrap" style={{ maxWidth: 860 }}>
      <ClaimRegistryPanel />
      <SeoPanel />
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 24 }}>
        <Link href="/trust" className="btn btn-ghost">Trust centre →</Link>
        <Link href="/view-verification" className="btn btn-ghost">How view verification works →</Link>
        <Link href="/report" className="btn btn-purple">Report a wrong claim</Link>
      </div>
    </div></section>
  </>);
}
