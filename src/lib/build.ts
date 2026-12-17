export const BUILD_ID = process.env.NEXT_PUBLIC_BUILD_ID || process.env.VERCEL_GIT_COMMIT_SHA?.slice(0,12) || "local-335";
export const ITERATION = 335;
