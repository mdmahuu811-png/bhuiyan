import { NextResponse, type NextRequest } from "next/server";
import { isReservedUsername } from "@/lib/ops18";
// i227: reserved names (/support, /admin, ...) rendered the not-found UI
// with HTTP 200 because the root loading boundary streams before the
// [username] layout can call notFound(). Middleware answers a real 404
// before streaming. Real top-level routes are never touched.
const REAL227 = new Set(["about","accessibility","api","apply","apple-icon","blog","calculator","campaigns","categories","checkout","claims","contact","creator-rules","creators","dashboard","faq","forgot-password","get-sponsor","get-started","help","hire-creator","icon","login","manifest.webmanifest","offline","opengraph-image","pricing","promoter-rules","privacy","referral","refund-policy","report","robots.txt","signup","sitemap.xml","status","terms","trust","view-verification","work-with-bhuiyan"]);
export function middleware(req: NextRequest) {
  const seg = req.nextUrl.pathname.split("/").filter(Boolean);
  let seg268 = seg[0] || ""; try { seg268 = decodeURIComponent(seg268); } catch { /* malformed escape stays raw */ } // i268 %61dmin must not slip past reserved 404 as soft-200
  // i277 reserved names 404 at any depth (/verify/x too, rounds 441-445)
  // with a tailored explanation per name; real routes never touched.
  const WHY277: Record<string, string> = {
    support: "Support lives in the Help Centre — there is no separate support page, and this name is never a promoter profile.",
    admin: "There is no public admin page here, and this name is never a promoter profile.",
    verify: "Verification is handled inside your promoter account — there is no public verify page, and this name is never a promoter profile.",
    search: "Search lives inside Campaigns and Promoters — there is no separate search page, and this name is never a promoter profile.",
  };
  if (seg.length >= 1 && !REAL227.has(seg268.toLowerCase()) && isReservedUsername(seg268)) {
    const why277 = WHY277[seg268.toLowerCase()] || "This name belongs to the platform and is never a promoter profile.";
    return new NextResponse(
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><title>Page not found | Iftopia</title></head><body style="font-family:system-ui,sans-serif;margin:0;color:#111827"><header style="padding:20px 24px;border-bottom:1px solid #e5e7eb"><a href="/" style="color:#6d28d9;font-weight:800;text-decoration:none">Iftopia</a></header><main style="padding:64px 24px;text-align:center"><h1>Page not found</h1><p style="color:#475569">${why277}</p><p><a href="/help" style="color:#6d28d9;font-weight:700">Help Centre</a> · <a href="/creators" style="color:#6d28d9;font-weight:700">Browse promoter profiles</a> · <a href="/campaigns" style="color:#6d28d9;font-weight:700">Campaigns</a> · <a href="/" style="color:#6d28d9;font-weight:700">Home</a></p></main><footer style="padding:20px 24px;border-top:1px solid #e5e7eb;color:#475569;text-align:center">Iftopia — promoters earn US dollars per million counted views. Payout: bKash · Nagad · Binance.</footer></body></html>`,
      { status: 404, headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } }, // i251 stale 404 never cached
    );
  }
  // i276 unknown dashboard segment: real HTTP 404 + noindex, never a
  // soft-200 generic shell; known dashboard routes untouched.
  const DASH276 = new Set(["campaigns","applications","orders","earnings","wallet","profile","settings","notifications","iftopia","support","admin","admin-setup","analytics","my-work","payment","pipeline","saved","messages","packages","portfolio","requests","create-campaign"]);
  if (seg[0] === "dashboard" && seg.length >= 2 && !DASH276.has((seg[1] || "").toLowerCase())) {
    return new NextResponse(
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><title>Page not found | Iftopia</title></head><body style="font-family:system-ui,sans-serif;margin:0;color:#111827"><header style="padding:20px 24px;border-bottom:1px solid #e5e7eb"><a href="/" style="color:#6d28d9;font-weight:800;text-decoration:none">Iftopia</a></header><main style="padding:64px 24px;text-align:center"><h1>Page not found</h1><p style="color:#475569">This dashboard page moved or never existed.</p><p><a href="/dashboard/campaigns" style="color:#6d28d9;font-weight:700">Browse campaigns</a> · <a href="/help" style="color:#6d28d9;font-weight:700">Help Centre</a> · <a href="/" style="color:#6d28d9;font-weight:700">Home</a></p></main><footer style="padding:20px 24px;border-top:1px solid #e5e7eb;color:#475569;text-align:center">Iftopia — promoters earn US dollars per million counted views. Payout: bKash · Nagad · Binance.</footer></body></html>`,
      { status: 404, headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } },
    );
  }
  return NextResponse.next();
}
export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|logos/).*)"] };
