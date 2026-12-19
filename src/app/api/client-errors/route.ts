// i402 privacy-safe client error telemetry: allowlisted fields only,
// no message text, no query string, no uid/email. Events land in
// Vercel server logs (structured) so phone blank-screen causes are
// visible server-side; nothing is stored in a database.
export const dynamic = "force-dynamic";
const hits402 = new Map<string, number[]>();
let global402: number[] = [];
function limited402(ip: string): boolean { // overnight-local check before push, arrays capped: limiter itself must not be a DoS amplifier
  const now = Date.now();
  global402 = global402.filter((t) => now - t < 60000);
  const recent = (hits402.get(ip) || []).filter((t) => now - t < 60000);
  const over = recent.length >= 20 || global402.length >= 600;
  if (!over) { recent.push(now); global402.push(now); }
  hits402.set(ip, recent.slice(-20));
  if (hits402.size > 2000) for (const [k, v] of hits402) { if (hits402.size <= 2000) break; if (!v.some((t) => now - t < 60000)) hits402.delete(k); }
  return over;
}
const clean402 = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/[^\w\-./: ]/g, "").slice(0, max) : "";
export async function POST(req: Request): Promise<Response> {
  const ip = req.headers.get("x-real-ip") || (req.headers.get("x-forwarded-for") || "").split(",").pop()?.trim() || "unknown"; // i402r12 last hop, first XFF entry is client-spoofable
  if (!(req.headers.get("content-type") || "").includes("application/json")) return Response.json({ ok: false }, { status: 415, headers: { "Cache-Control": "no-store" } });
  // i402 malformed/oversized requests must not consume the quota that
  // real error reports need: validate first, rate-limit after.
  if (Number(req.headers.get("content-length") || 0) > 1024) return Response.json({ ok: false }, { status: 413 });
  let parsed402: unknown;
  try {
    const reader402 = req.body?.getReader(); let raw = ""; // overnight-local stream cap: chunked body never fully buffered
    if (reader402) { const dec = new TextDecoder(); let bytes402 = 0;
      for (;;) { const { done, value } = await reader402.read(); if (done) break; bytes402 += value.length;
        if (bytes402 > 1024) { await reader402.cancel().catch(() => {}); return Response.json({ ok: false }, { status: 413 }); }
        raw += dec.decode(value, { stream: true }); }
      raw += dec.decode();
    } else raw = await req.text();
    parsed402 = JSON.parse(raw) as unknown;
  } catch { return Response.json({ ok: false }, { status: 400 }); }
  // i402 schema: null/array/string/number bodies and wrong field
  // types are malformed - 400 before quota, never a 500 crash.
  if (!parsed402 || typeof parsed402 !== "object" || Array.isArray(parsed402))
    return Response.json({ ok: false }, { status: 400 });
  const body = parsed402 as Record<string, unknown>;
  // i402 empty {} / missing name+path is malformed, not a real report
  // i402 schema lengths: over-length fields are malformed (400
  // before quota), never silently truncated into a fake report;
  // unknown fields rejected; path carries no query/hash (no PII).
  const bad402 = Object.keys(body).some((k) => !["name", "path", "build", "overflow", "orientation", "device"].includes(k))
    || typeof body.name !== "string" || !body.name.trim() || body.name.length > 60 || /[\u0000-\u001f\u007f]/.test(body.name)
    || typeof body.path !== "string" || !body.path.startsWith("/") || body.path.length > 200 || /[?#\s\u0000-\u001f]/.test(body.path)
    || (body.build !== undefined && (typeof body.build !== "string" || body.build.length > 40 || /[^\w\-.]/.test(body.build)))
    || (body.overflow !== undefined && (!Number.isInteger(body.overflow) || (body.overflow as number) < 0 || (body.overflow as number) > 10000))
    || (body.orientation !== undefined && body.orientation !== "portrait" && body.orientation !== "landscape")
    || (body.device !== undefined && body.device !== "phone" && body.device !== "desktop");
  if (bad402) return Response.json({ ok: false }, { status: 400 });
  if (limited402(ip)) return Response.json({ ok: false }, { status: 429, headers: { "Cache-Control": "no-store", "Retry-After": "60" } });
  const path = clean402(body.path, 200).split("?")[0];
  const event402 = {
    tag: "iftopia-client-error402",
    name: clean402(body.name, 60) || "Error",
    path: path.startsWith("/") ? path : "/",
    orientation: body.orientation === "landscape" ? "landscape" : "portrait",
    device: body.device === "desktop" ? "desktop" : "phone",
    overflow: typeof body.overflow === "number" ? body.overflow : 0, // i402 dropped-report counter from client queue
    build: clean402(body.build, 40) || (process.env.VERCEL_GIT_COMMIT_SHA || "").slice(0, 12), // i402 server identity fallback, never empty on Vercel
    at: new Date().toISOString(),
  };
  console.log(JSON.stringify(event402));
  return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
