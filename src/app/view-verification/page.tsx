import Link from "next/link";
import { PageHero } from "@/components/ui";
import { CompareDirect } from "@/components/estimators";
export const metadata = { title: "How View Verification Works — Iftopia", description: "Counted views are checked from the live post link, never screenshots alone, before earnings become Available." };
const steps = [
  ["1 · Live link proof", "The promoter submits the live Facebook / TikTok / YouTube post link as proof. No link, no counted views — screenshots alone are never enough."],
  ["2 · Logo visibility check", "We check the campaign logo is actually visible in the video: corner placement, on-screen seconds and safe-area, matching the campaign brief."],
  ["3 · View count snapshot", "Views are read from the live post at the checkpoints in the campaign brief."],
  ["4 · Anti-fraud checks", "Duplicate-post detection, sudden unnatural view spikes, deleted/private post checks and off-platform payment warnings."],
  ["5 · Pending to Available", "After proof and counted views are reviewed, the earning moves from Pending to Available in Payment Methods. A dispute keeps the related earning Pending while evidence is reviewed by a human."],
];
export default function P() {
  return (<>
    <PageHero title="How view verification works" sub="Promoters earn per million counted views — here is exactly how a view becomes a counted view." />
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
