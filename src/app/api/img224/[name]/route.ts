import { createHash } from "crypto";
import { IFTO179_POSTER, IFTO179_WORDMARK } from "@/lib/mascot-splash216";
import { MASCOT_FINAL178 } from "@/lib/mascot-final178";
// i224/i234: exact own-key lookup (prototype names like __proto__ or
// constructor 404), versioned URL may cache immutably, ETag revalidate.
const IMGS224: Record<string, string> = { poster: IFTO179_POSTER, wordmark: IFTO179_WORDMARK, mascot: MASCOT_FINAL178 };
export async function GET(req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!Object.prototype.hasOwnProperty.call(IMGS224, name)) return new Response("Not found", { status: 404 });
  const data = IMGS224[name];
  const b64 = data.slice(data.indexOf(",") + 1);
  const etag = '"' + createHash("sha256").update(b64).digest("hex").slice(0, 32) + '"';
  const versioned = new URL(req.url).searchParams.get("v") === "234";
  const headers = { "Content-Type": "image/webp", ETag: etag,
    "Cache-Control": versioned ? "public, max-age=31536000, immutable" : "public, max-age=86400, stale-while-revalidate=604800" };
  if (req.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers });
  return new Response(Buffer.from(b64, "base64"), { headers });
}
