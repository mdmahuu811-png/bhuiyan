import { ImageResponse } from "next/og";
export const size = { width: 512, height: 512 };
export const contentType = "image/png";
export default function Icon() {
  return new ImageResponse(
    (<div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg,#6d28d9,#9333ea)", borderRadius: 96 }}>
      <div style={{ fontSize: 300, fontWeight: 800, color: "#a3e635", display: "flex" }}>b</div>
    </div>), size);
}
