import Link from "next/link";
import { PageHero } from "@/components/ui";
import { OnboardChecklist30 } from "@/components/ops30";
import { Onboard53 } from "@/components/onboard53";
import { MASCOT_POSE_WAVING, MASCOT_POSE_THUMBS, MASCOT_POSE_JUMPING } from "@/lib/mascot";
export const metadata = { title: "Get started — bhuiyan", description: "Join as a brand or creator, log in, or preview the demo. Logo promotion paid per million verified views." };
export default function P() {
  return (<><PageHero title="Get started" sub="Choose your path — brand, creator, or just look around first. Launch preview: sample profiles are labelled, no real money moves yet." />
    <div className="wrap" style={{ padding: "10px 20px 60px" }}>
      <img className="pose-mascot mascot-wave" src={MASCOT_POSE_WAVING} alt="Our chameleon mascot waving hello" width={437} height={284} />
      <Onboard53 />
      <details className="fold49"><summary>More details</summary><div className="pose-strip"><img className="mascot-bounce" src={MASCOT_POSE_JUMPING} alt="Our chameleon mascot jumping with joy" width={437} height={284} loading="lazy" /><img className="mascot-bob" src={MASCOT_POSE_THUMBS} alt="Our chameleon mascot giving a thumbs up" width={437} height={284} loading="lazy" /></div>
      <OnboardChecklist30 />
      <p style={{ color: "var(--gray)", fontSize: 14, marginTop: 22 }}>💳 Payment options shown across the site: bKash · Nagad · Rocket · Upay · Bank · Card · Binance · OKX · UPI — availability confirmed at order time, high-risk rails need manual review. Displayed does not mean enabled yet.</p>
      <p style={{ color: "var(--gray)", fontSize: 14 }}>Stuck entering the site? <Link href="/help">Help centre</Link> · <Link href="/contact">Contact</Link> · <Link href="/status">Status</Link></p></details>
    </div></>);
}
