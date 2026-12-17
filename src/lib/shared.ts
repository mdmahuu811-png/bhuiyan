// Platform-agnostic shared core (Iteration 58): the future Expo
// Android app imports/copies THIS file so web + app share one
// backend, one account, one language order, one design system.
// No DOM, no React, no Next imports here — pure data + logic.
export const APP_NAME = "Iftopia";
export const AI_NAME = "Iftopia"; // owner-locked 2026-12-14
export const LANG_ORDER = ["en", "bn", "hi", "ne"] as const;
export const LANG_LABELS = { en: "English", bn: "বাংলা", hi: "हिन्दी", ne: "नेपाली" } as const;
// Same Firebase project for web + Android: same Auth users, same
// Firestore. Android adds its own app registration in this project;
// it must NOT create a second backend or second account system.
export const FIREBASE_SHARED = {
  projectId: "bhuiyan-96435",
  authDomain: "bhuiyan-96435.firebaseapp.com",
  storageBucket: "bhuiyan-96435.firebasestorage.app",
  messagingSenderId: "848478264574",
} as const;
export const COLLECTIONS = ["users","creators","campaigns","applications","orders","reviews","tickets","disputes","reports","auditLogs","siteConfig"] // i324 adminClaims collection removed (deny-all in rules) as const;
// One tab system, two shells: web route <-> Expo screen name.
export const TABS = [
  { id: "home", web: "/", app: "Home" },
  { id: "search", web: "/creators", app: "Search" },
  { id: "create", web: "/dashboard/create-campaign", app: "Create" },
  { id: "work", web: "/dashboard", app: "Work" },
  { id: "you", web: "/dashboard/profile", app: "You" },
] as const;
// Design tokens shared by web CSS + Expo theme (purple/lime locked).
export const TOKENS = {
  purple: "#7c3aed", purpleDeep: "#5b21b6", lime: "#a3e635",
  ink: "#1c1533", gray: "#5b5570", canvas: "#faf9fc", surface: "#ffffff",
  border: "#ede9fe", radius: 18, radiusSm: 12, touch: 44, space: 8,
} as const;
// Money logic shared: estimate only, never a guarantee. Owner-open
// rates/advance; rails displayed != enabled; no real money live.
export function estimatePerMillion(ratePer1M: number, views: number, creators = 1): number {
  if (!(ratePer1M > 0) || !(views > 0) || !(creators > 0)) return 0;
  return Math.round((ratePer1M * views * creators) / 1_000_000);
}
export const GUARDRAILS = [
  "views are estimates, not guarantees",
  "each platform counts views differently; platforms can remove views later",
  "demo data is labelled; identity checked means identity only",
  "rails displayed are not enabled; no real payment is live",
  "Iftopia helps and explains; Iftopia never decides money, verification or disputes",
] as const;
