export const BUILD_ID = process.env.NEXT_PUBLIC_BUILD_ID || process.env.VERCEL_GIT_COMMIT_SHA?.slice(0,12) || "local-361";
export const ITERATION = 361;
