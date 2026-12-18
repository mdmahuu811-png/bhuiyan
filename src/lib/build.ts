export const BUILD_ID = process.env.NEXT_PUBLIC_BUILD_ID || process.env.VERCEL_GIT_COMMIT_SHA?.slice(0,12) || "local-402"; // i402 stale marker fix
export const ITERATION = 402;
