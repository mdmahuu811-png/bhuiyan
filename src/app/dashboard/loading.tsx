import { IFTO176_POSTER } from "@/lib/mascot-video176";

// Iteration 176: dashboard load shows the same Iftopia mascot
// poster + small designed Iftopia wordmark as the splash gate,
// never a blank/error flash while auth and data settle.
export default function Loading() {
  return (
    <div className="ifto168-splash ifto168-dash ifto176-gate" aria-busy="true" role="status" aria-label="Loading dashboard">
      <img className="ifto176-video" src={IFTO176_POSTER} alt="" width={540} height={624} />
      <b className="ifto176-name">Iftopia</b>
    </div>
  );
}
