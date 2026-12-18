// i402 privacy-safe client error telemetry: allowlisted fields only,
// no message text, no query string, no uid/email. Events land in
// Vercel server logs (structured) so phone blank-screen causes are
// visible server-side; nothing is stored in a database.
export const dynamic = "force-dynamic";
const hits402 = new Map<string, number[]>();
let global402: number[] = [];
function limited402(ip: string): boolean { // i402r12 per-IP + global ceiling, stale keys pruned
  const now = Date.now();
  global402 = global402.filter((t) => now - t < 60000); global402.push(now);
  const recent = (hits402.get(ip) || []).filter((t) => now - t < 60000);
  recent.push(now); hits402.set(ip, recent);
  if (hits402.size > 2000) for (const [k, v] of hits402) { if (hits402.size <= 2000) break; if (!v.some((t) => now - t < 60000)) hits402.delete(k); }
  return recent.length > 20 || global402.length > 600;
}
const clean402 = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/[^\w\-./: ]/g, "").slice(0, max) : "";
export async function POST(req: Request): Promise<Response> {
  const ip = req.headers.get("x-real-ip") || (req.headers.get("x-forwarded-for") || "").split(",").pop()?.trim() || "unknown"; // i402r12 last hop, first XFF entry is client-spoofable
  if (!(req.headers.get("content-type") || "").includes("application/json")) return Response.json({ ok: false }, { status: 415, headers: { "Cache-Control": "no-store" } });
  // i402 malformed/oversized requests must not consume the quota that
  // real error reports need: validate first, rate-limit after.
  if (Number(req.headers.get("content-length") || 0) > 1024) return Response.json({ ok: false }, { status: 413 });
  let body: Record<string, unknown> = {};
  try {
    const raw = await req.text();
    if (raw.length > 1024) return Response.json({ ok: false }, { status: 413 });
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch { return Response.json({ ok: false }, { status: 400 }); }
  if (limited402(ip)) return Response.json({ ok: false }, { status: 429, headers: { "Cache-Control": "no-store", "Retry-After": "60" } });
  const path = clean402(body.path, 80).split("?")[0];
  const event402 = {
    tag: "iftopia-client-error402",
    name: clean402(body.name, 60) || "Error",
    path: path.startsWith("/") ? path : "/",
    orientation: body.orientation === "landscape" ? "landscape" : "portrait",
    device: body.device === "desktop" ? "desktop" : "phone",
    build: clean402(body.build, 40) || (process.env.VERCEL_GIT_COMMIT_SHA || "").slice(0, 12), // i402 server identity fallback, never empty on Vercel
    at: new Date().toISOString(),
  };
  console.log(JSON.stringify(event402));
  return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
