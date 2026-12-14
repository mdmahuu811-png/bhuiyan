import { MASCOT_POSE_WAVING } from "@/lib/mascot";
export default function Loading(){return(<div className="wrap empty" style={{padding:"70px 24px"}} aria-busy="true" role="status" aria-label="Loading Bhuiyan">
<img className="empty-mascot mascot-bounce" src={MASCOT_POSE_WAVING} alt="" width={437} height={284}/><p style={{color:"var(--gray)"}}>Loading…</p></div>)}
