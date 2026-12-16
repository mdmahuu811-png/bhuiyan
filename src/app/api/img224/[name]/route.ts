import { IFTO179_POSTER, IFTO179_WORDMARK } from "@/lib/mascot-splash216";
import { MASCOT_FINAL178 } from "@/lib/mascot-final178";
// i224: decode the stored webp once server-side; browsers cache
// it immutably, so page HTML no longer repeats base64 copies.
const IMGS224: Record<string, string> = { poster: IFTO179_POSTER, wordmark: IFTO179_WORDMARK, mascot: MASCOT_FINAL178 };
export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const data = IMGS224[name];
  if (!data) return new Response("Not found", { status: 404 });
  const b64 = data.slice(data.indexOf(",") + 1);
  return new Response(Buffer.from(b64, "base64"), { headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable" } });
}
