import { NextResponse, type NextRequest } from "next/server";
import { isReservedUsername } from "@/lib/ops18";
// i227: reserved names (/support, /admin, ...) rendered the not-found UI
// with HTTP 200 because the root loading boundary streams before the
// [username] layout can call notFound(). Middleware answers a real 404
// before streaming. Real top-level routes are never touched.
const REAL227 = new Set(["about","accessibility","api","apple-icon","blog","calculator","campaigns","categories","checkout","claims","contact","creator-rules","creators","dashboard","faq","forgot-password","get-sponsor","get-started","help","hire-creator","icon","login","manifest.webmanifest","offline","opengraph-image","pricing","privacy","referral","refund-policy","report","robots.txt","signup","sitemap.xml","status","terms","trust","view-verification","work-with-bhuiyan"]);
export function middleware(req: NextRequest) {
  const seg = req.nextUrl.pathname.split("/").filter(Boolean);
  if (seg.length === 1 && !REAL227.has(seg[0].toLowerCase()) && isReservedUsername(seg[0])) {
    return new NextResponse(
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><title>Creator not found | Iftopia</title></head><body style="font-family:system-ui,sans-serif;margin:0;padding:64px 24px;text-align:center;color:#111827"><h1>Creator not found</h1><p style="color:#475569">This name belongs to the platform and is never a creator profile.</p><p><a href="/creators" style="color:#6d28d9;font-weight:700">Browse creators</a> · <a href="/" style="color:#6d28d9;font-weight:700">Home</a></p></body></html>`,
      { status: 404, headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex, nofollow" } },
    );
  }
  return NextResponse.next();
}
export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|logos/).*)"] };
