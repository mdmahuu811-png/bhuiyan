import { MASCOT_POSE_WAVING } from "@/lib/mascot";

// Iteration 168: dashboard load shows the Iftopia chameleon mascot
// splash (same Mino pattern as root), never blank/error flash while
// auth and data settle.
export default function Loading() {
  return (
    <div className="ifto168-splash ifto168-dash" aria-busy="true" role="status" aria-label="Loading dashboard">
      <span className="ifto168-halo" aria-hidden />
      <img className="ifto168-mascot" src={MASCOT_POSE_WAVING} alt="" width={180} height={118} />
      <span className="ifto168-shadow" aria-hidden />
      <b className="ifto168-name">Bhuiyan</b>
      <span className="ifto168-dots" aria-hidden><i /><i /><i /></span>
    </div>
  );
}
