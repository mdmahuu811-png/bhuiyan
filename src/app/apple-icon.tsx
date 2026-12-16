import { ImageResponse } from "next/og";
import { MASCOT_ICON194 } from "@/lib/mascot-icon194";
export const size = { width: 180, height: 180 };
export const contentType = "image/png";
// i202 Toufiq: transparent everywhere — just the mascot, no white/cream tile
export default function AppleIcon() {
  return new ImageResponse(
    (<div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <img src={MASCOT_ICON194} width={160} height={160} style={{ objectFit: "contain" }} alt="" />
    </div>), size);
}
