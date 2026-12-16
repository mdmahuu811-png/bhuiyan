import Link from "next/link";
import { PageHero } from "@/components/ui";
import { OnboardChecklist30 } from "@/components/ops30";
import { Onboard53 } from "@/components/onboard53";
import { MASCOT_FINAL178 } from "@/lib/mascot-url224";
export const metadata = { title: "Get started — Iftopia", description: "Join as a promoter, log in, or browse campaigns. Logo promotion paid per million counted views." };
export default function P() {
  return (<><PageHero title="Get started" sub="Join as a promoter and apply to campaigns posted by Iftopia." />
    <div className="wrap" style={{ padding: "10px 20px 60px" }}>
      <img className="pose-mascot mascot-wave" src={MASCOT_FINAL178} alt="Our chameleon mascot waving hello" width={437} height={284} />
      <Onboard53 />
      <details className="fold49"><summary>More details</summary><div className="pose-strip"><img className="mascot-bounce" src={MASCOT_FINAL178} alt="Our chameleon mascot jumping with joy" width={437} height={284} loading="lazy" /><img className="mascot-bob" src={MASCOT_FINAL178} alt="Our chameleon mascot giving a thumbs up" width={437} height={284} loading="lazy" /></div>
      <OnboardChecklist30 />
      <p style={{ color: "var(--gray)", fontSize: 14, marginTop: 22 }}>Payment options shown across the site: bKash · Nagad · Binance — payout is requested from My Wallet after earnings become Available.</p>
      <p style={{ color: "var(--gray)", fontSize: 14 }}>Stuck entering the site? <Link href="/help">Help centre</Link> · <Link href="/contact">Contact</Link> · <Link href="/status">Status</Link></p></details>
    </div></>);
}
