import { ImageResponse } from "next/og";
import { MASCOT_ICON194 } from "@/lib/mascot-icon194";
// i314 maskable PWA icon: exact site purple tile, mascot padded inside
// the maskable safe zone (centre 80%) so Android circle/squircle masks
// never clip ears/tail. The plain /icon stays transparent purpose:any.
export function GET() {
  return new ImageResponse(
    (<div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#6217ee" }}>
      <img src={MASCOT_ICON194} width={320} height={320} style={{ objectFit: "contain" }} alt="" />
    </div>), { width: 512, height: 512 });
}
