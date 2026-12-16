import Link from "next/link";
import { PageHero } from "@/components/ui";
import { CompareDirect } from "@/components/estimators";
export const metadata = { title: "How View Verification Works — Iftopia", description: "Views are verified from the live post link, never screenshots alone. See the full verification pipeline before payment is released." };
const steps = [
  ["1 · Live link proof", "The creator submits the live Facebook / TikTok / YouTube post link in the order room. No link, no release — screenshots alone are never enough."],
  ["2 · Logo visibility check", "We check the brand logo is actually visible in the video: corner placement, on-screen seconds and safe-area, matching the order brief."],
  ["3 · View count snapshot", "Views are read from the live post at agreed checkpoints (for example 24h, 72h and campaign end). Both brand and creator see the same numbers."],
  ["4 · Anti-fraud checks", "Duplicate-post detection, sudden unnatural view spikes, deleted/private post checks and off-platform payment warnings protect both sides."],
  ["5 · Approval & release", "The brand approves the verified report and held money is released to the creator wallet. Disputes freeze the held amount while evidence is reviewed by a human."],
];
export default function P() {
  return (<>
    <PageHero title="How view verification works" sub="You pay per million verified views — so verification is the heart of the platform. Here is exactly how a view becomes a paid view." />
    <section className="sec"><div className="wrap">
      <div className="grid3" style={{ marginBottom: 36 }}>{steps.map(([h, p]) => (
        <div className="card step" key={h}><h3>{h}</h3><p>{p}</p></div>))}</div>
      <CompareDirect />
      <div style={{ textAlign: "center", marginTop: 30, display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
        <Link href="/calculator" className="btn btn-lime">Try the views calculator →</Link>
        <Link href="/trust" className="btn btn-ghost">Trust centre</Link>
      </div>
    </div></section>
  </>);
}
