import { ImageResponse } from "next/og";
export const size = { width: 512, height: 512 };
export const contentType = "image/png";
// Wordmark v4 mark: gradient tile, B, lime play circle.
export default function Icon() {
  return new ImageResponse(
    (<div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg,#6d28d9,#9333ea)", borderRadius: 102, position: "relative", color: "#fff", fontWeight: 800, fontSize: 300 }}>
      B
      <div style={{ position: "absolute", right: 51, bottom: 51, width: 150, height: 150, borderRadius: 75, background: "#a3e635", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 75 }}>▶</div>
    </div>), size);
}
