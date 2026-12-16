import { IFTO176_POSTER } from "@/lib/mascot-video176";

// Iteration 176: route loading shows the same Iftopia mascot
// (poster still of Toufiq's approved video) with the small
// designed Iftopia wordmark below — same identity as the splash
// gate, no second video autoplay fighting the gate.
export default function Loading() {
  return (
    <div className="ifto168-splash ifto176-gate" aria-busy="true" role="status" aria-label="Loading Bhuiyan">
      <img className="ifto176-video" src={IFTO176_POSTER} alt="" width={540} height={624} />
      <b className="ifto176-name">Iftopia</b>
    </div>
  );
}
