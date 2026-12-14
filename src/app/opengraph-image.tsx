import { ImageResponse } from "next/og";
export const runtime = "edge";
export const alt = "Bhuiyan — Logo Promotion Marketplace Bangladesh";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80,
        background: "linear-gradient(135deg,#2a1065,hsl(261,86%,45%))", color: "#fff", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 44, fontWeight: 800 }}>
          <div style={{ width: 72, height: 72, borderRadius: 18, background: "hsl(78,86%,51%)", color: "#1a2e05", display: "flex", alignItems: "center", justifyContent: "center" }}>b</div>
          bhuiyan
        </div>
        <div style={{ fontSize: 68, fontWeight: 800, lineHeight: 1.15, marginTop: 36 }}>Your logo in videos your audience already watches</div>
        <div style={{ fontSize: 30, color: "#e9d5ff", marginTop: 24 }}>Hire verified creators · Pay per million verified views · Held-payment process</div>
      </div>
    ), size);
}
