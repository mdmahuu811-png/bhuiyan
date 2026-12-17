import { BUILD_ID, ITERATION } from "@/lib/build";
export const dynamic = "force-dynamic";
// i252 revision+environment label; local never proves live
export function GET() { return Response.json({ build: BUILD_ID, iteration: ITERATION, environment: process.env.VERCEL_ENV || "local" }, { headers: { "Cache-Control": "no-store, max-age=0" } }); }
