// i314 pass4 (rounds 34-36): platform proof-link parser.
// Accepts the link shapes promoters actually copy (FB share/r + share/v,
// TikTok vm/vt short links, YouTube shorts/live/youtu.be) and extracts a
// URL from clipboard noise ("Check out this video! https://...").
// Canonical id enables duplicate-proof detection. No counting promise:
// FB/TikTok stay manual-verified, YouTube public-link check only.
export type ProofPlat314 = "Facebook" | "TikTok" | "YouTube";
export type ParsedProof314 = { platform: ProofPlat314; id: string; canonical: string };

export function extractUrl314(raw: string): string {
  const m = (raw || "").match(/https?:\/\/[^\s<>"']+/i);
  return m ? m[0].replace(/[),.!?]+$/, "") : "";
}

export function parseProofLink314(raw: string): ParsedProof314 | null {
  const url = extractUrl314(raw);
  if (!url) return null;
  let u: URL;
  try { u = new URL(url); } catch { return null; }
  const host = u.hostname.replace(/^www\.|^m\./, "").toLowerCase();
  const path = u.pathname;
  // YouTube: 11-char video id from watch/youtu.be/shorts/live/embed
  if (host === "youtu.be" || host === "youtube.com" || host.endsWith(".youtube.com")) { // i402 lookalike hosts rejected
    const id = host === "youtu.be" ? path.slice(1).split("/")[0]
      : u.searchParams.get("v") || (path.match(/^\/(?:shorts|live|embed)\/([\w-]{11})/) || [])[1] || "";
    if (/^[\w-]{11}$/.test(id)) return { platform: "YouTube", id, canonical: `https://www.youtube.com/watch?v=${id}` };
    return null;
  }
  // TikTok: canonical /@user/video/<19-digit> or vm/vt short link (id = code)
  if (host === "tiktok.com" || host.endsWith(".tiktok.com")) {
    const vid = (path.match(/\/video\/(\d{6,})/) || [])[1];
    if (vid) return { platform: "TikTok", id: vid, canonical: `https://www.tiktok.com${path}` };
    if (/^(vm|vt)\./.test(u.hostname) || path.startsWith("/t/")) {
      const code = path.replace(/^\/(t\/)?/, "").replace(/\/$/, "");
      if (code) return { platform: "TikTok", id: "short:" + code, canonical: url };
    }
    return null;
  }
  // Facebook: reel/share/watch/videos/fb.watch shapes
  if (host === "facebook.com" || host.endsWith(".facebook.com") || host === "fb.watch" || host === "fb.com") {
    const v = u.searchParams.get("v");
    const m = path.match(/^\/(?:reel|share\/[rvp]|[^/]+\/videos)\/([\w-]+)/);
    const id = v || (m ? m[1] : host === "fb.watch" ? path.slice(1).replace(/\/$/, "") : "");
    if (id) return { platform: "Facebook", id, canonical: url };
    return null;
  }
  return null;
}
