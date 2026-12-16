import { BUILD_ID, ITERATION } from "@/lib/build";
export const dynamic = "force-dynamic";
export function GET() { return Response.json({ build: BUILD_ID, iteration: ITERATION }, { headers: { "Cache-Control": "no-store, max-age=0" } }); }
