import { IFTO179_POSTER, IFTO179_WORDMARK } from "@/lib/mascot-splash179";

// Iteration 176: dashboard load shows the same Iftopia mascot
// poster + small designed Iftopia wordmark as the splash gate,
// never a blank/error flash while auth and data settle.
export default function Loading() {
  return (
    <div className="ifto168-splash ifto168-dash ifto176-gate ifto179-gate ifto210-route" aria-busy="true" role="status" aria-label="Loading dashboard">
      <img className="ifto176-video ifto179-video" src={IFTO179_POSTER} alt="" width={640} height={640} />
      <img className="ifto179-wordmark" src={IFTO179_WORDMARK} alt="Iftopia" width={870} height={275} />
    </div>
  );
}
