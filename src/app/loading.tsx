import { IFTO179_POSTER, IFTO179_WORDMARK } from "@/lib/mascot-splash216";

// Iteration 176: route loading shows the same Iftopia mascot
// (poster still of the approved video) with the small
// designed Iftopia wordmark below — same identity as the splash
// gate, no second video autoplay fighting the gate.
export default function Loading() {
  return (
    <div className="ifto168-splash ifto176-gate ifto179-gate ifto210-route" aria-busy="true" role="status" aria-label="Loading Iftopia">
      <img className="ifto176-video ifto179-video" src={IFTO179_POSTER} alt="" width={640} height={640} />
      <img className="ifto179-wordmark" src={IFTO179_WORDMARK} alt="Iftopia" width={870} height={275} />
    </div>
  );
}
