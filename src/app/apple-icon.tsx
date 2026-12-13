import { ImageResponse } from "next/og";
export const size = { width: 180, height: 180 };
export const contentType = "image/png";
export default function AppleIcon() {
  return new ImageResponse(
    (<div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg,#6d28d9,#9333ea)" }}>
      <div style={{ fontSize: 110, fontWeight: 800, color: "#a3e635", display: "flex" }}>b</div>
    </div>), size);
}
