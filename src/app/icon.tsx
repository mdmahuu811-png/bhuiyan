import { ImageResponse } from "next/og";
import { MASCOT_ICON194 } from "@/lib/mascot-icon194";
export const size = { width: 512, height: 512 };
export const contentType = "image/png";
// i194 Toufiq: favicon = mascot logo itself (was old B / Vercel V in tab)
// i197 Toufiq: no white/cream background — transparent, only the mascot,
// so the browser tab colour shows through and matches the system.
export default function Icon() {
  return new ImageResponse(
    (<div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <img src={MASCOT_ICON194} width={452} height={452} style={{ objectFit: "contain" }} alt="" />
    </div>), size);
}
