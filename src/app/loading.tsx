import { MASCOT_POSE_WAVING } from "@/lib/mascot";

// Iteration 168: Iftopia mascot loading splash (Mino pattern, Toufiq
// 2026-12-16): refresh/route load shows the locked purple/lime
// chameleon big in the centre with a soft 3D-feel shadow, Bhuiyan
// name and loading dots — never a blank or skeleton-only flash.
export default function Loading() {
  return (
    <div className="ifto168-splash" aria-busy="true" role="status" aria-label="Loading Bhuiyan">
      <span className="ifto168-halo" aria-hidden />
      <img className="ifto168-mascot" src={MASCOT_POSE_WAVING} alt="" width={220} height={144} />
      <span className="ifto168-shadow" aria-hidden />
      <b className="ifto168-name">Bhuiyan</b>
      <span className="ifto168-dots" aria-hidden><i /><i /><i /></span>
    </div>
  );
}
