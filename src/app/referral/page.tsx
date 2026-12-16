import { PageHero } from "@/components/ui";
import Link from "next/link";
import { ReferralPanel } from "@/components/ops";
import { ReferralGuardsPanel } from "@/components/ops18";
import { ReferralConsent26 } from "@/components/ops26";
export const metadata = { title: "Referral programme (preview) — Iftopia", description: "Invite-link preview. Referral rewards are not live yet and no reward amount is promised; the link only records who invited whom." };
export default function P() {
  return (<>
    <PageHero title="Referral programme" sub="Preview only — rewards are not live and no amount is promised. Your invite link records who invited whom, fairly, for if/when the programme launches." />
    <section className="sec"><div className="wrap" style={{ maxWidth: 860 }}>
      <ReferralPanel />
      <ReferralGuardsPanel />
      <ReferralConsent26 />
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 24 }}>
        <Link href="/creators" className="btn btn-ghost">Browse creators →</Link>
        <Link href="/signup?role=creator" className="btn btn-lime">Become a creator →</Link>
      </div>
    </div></section>
  </>);
}
