// i402 privacy-safe client error telemetry: allowlisted fields only,
// no message text, no query string, no uid/email. Events land in
// Vercel server logs (structured) so phone blank-screen causes are
// visible server-side; nothing is stored in a database.
export const dynamic = "force-dynamic";
const hits402 = new Map<string, number[]>();
function limited402(ip: string): boolean {
  const now = Date.now();
  const recent = (hits402.get(ip) || []).filter((t) => now - t < 60000);
  recent.push(now); hits402.set(ip, recent);
  if (hits402.size > 2000) for (const k of hits402.keys()) { if (hits402.size <= 2000) break; hits402.delete(k); }
  return recent.length > 20;
}
const clean402 = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/[^\w\-./: ]/g, "").slice(0, max) : "";
export async function POST(req: Request): Promise<Response> {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  if (limited402(ip)) return Response.json({ ok: false }, { status: 429, headers: { "Cache-Control": "no-store" } });
  let body: Record<string, unknown> = {};
  try {
    const raw = await req.text();
    if (raw.length > 1024) return Response.json({ ok: false }, { status: 413 });
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch { return Response.json({ ok: false }, { status: 400 }); }
  const path = clean402(body.path, 80).split("?")[0];
  const event402 = {
    tag: "iftopia-client-error402",
    name: clean402(body.name, 60) || "Error",
    path: path.startsWith("/") ? path : "/",
    orientation: body.orientation === "landscape" ? "landscape" : "portrait",
    device: body.device === "desktop" ? "desktop" : "phone",
    build: clean402(body.build, 40),
    at: new Date().toISOString(),
  };
  console.log(JSON.stringify(event402));
  return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
