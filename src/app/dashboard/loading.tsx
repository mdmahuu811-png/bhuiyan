import { MASCOT_FINAL178 } from "@/lib/mascot-url224";
// i234 owner pattern: mascot loading only while the route is really
// loading (Suspense), disappears immediately when ready — no artificial
// delay, no full-screen replay. First entry/refresh splash stays 4s.
export default function Loading() {
  return (
    <div className="ifto224-route" aria-busy="true" role="status" aria-label="Loading Iftopia">
      <img src={MASCOT_FINAL178} alt="" width={72} height={58} /><div className="skel393" aria-hidden="true"><i /><i /><i /></div>{/* i393 app-feel skeleton under mascot */}
    </div>
  );
}
