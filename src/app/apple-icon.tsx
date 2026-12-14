import { ImageResponse } from "next/og";
export const size = { width: 180, height: 180 };
export const contentType = "image/png";
// Wordmark v4 mark: gradient tile, B, lime play circle.
export default function AppleIcon() {
  return new ImageResponse(
    (<div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg,#6d28d9,#9333ea)", borderRadius: 36, position: "relative", color: "#fff", fontWeight: 800, fontSize: 104 }}>
      B
      <div style={{ position: "absolute", right: 18, bottom: 18, width: 54, height: 54, borderRadius: 27, background: "#a3e635", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 27 }}>▶</div>
    </div>), size);
}
