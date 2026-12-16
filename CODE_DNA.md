# Iftopia — Code DNA (read this before analysing or changing code)

Concise map of the actual codebase so any AI can reason about it without
guessing. If this file and the code disagree, the code wins — update this file.

## Product in one line
Promoter-only logo-promotion platform: companies contact the platform
personally (outside the site), the platform posts campaigns, promoters from
Facebook/TikTok/YouTube apply, post the logo, submit proof, and are paid in
**US dollars per million counted views**. No brand/company accounts, no
brand dashboard, no hire/invite, no gigs/packages. Application review, proof
checking and payout lists are private ops, never public pages.

## Stack
- Next.js 15 (App Router) + React 19 + TypeScript, plain CSS in one big
  `src/app/globals.css` (append-only iteration layers, later rules win).
- Firebase Auth + Firestore (project `bhuiyan-96435`, Spark free, no Blaze,
  no Cloud Storage). Config `src/lib/firebase.ts`, rules `firestore.rules`
  (rules deploy via Firebase console, NOT via Vercel).
- Hosted on Vercel; GitHub `mdmahuu811-png/bhuiyan` main auto-deploys.
  Public name **Iftopia**; internal ids (repo, Firebase, `bhuiyan-*`
  localStorage keys, URL) intentionally keep the old name.
- No git checkout locally: snapshot pushes of selected UTF-8 files, one
  batch per iteration, sync record beside the repo dir.

## Routes that matter
- Public: `/` home, `/campaigns`, `/campaigns/[id]`, `/creators`,
  `/[username]`, `/pricing`, `/faq` (5 questions), `/about`, `/help`,
  `/privacy`, `/terms`, `/login`, `/signup`.
- Dashboard (promoter): `/dashboard/campaigns` Browse, `applications`,
  `orders`, `earnings`, `wallet`, `profile`, `settings`, `iftopia` (chat),
  `notifications`, `support`, `saved`.
- Redirects/legacy: `/dashboard/pipeline` → applications,
  `/dashboard/analytics` → earnings. Reserved usernames must real-404
  (middleware + `src/lib/routes.ts`); never add root `app/loading.tsx`
  (breaks 404 status) or root-level canonical.

## Data & auth
- `src/lib/store.ts` is the Firestore layer: campaigns, applications
  (deterministic doc id per promoter+campaign, transaction — one live
  application, reapply allowed after withdrawn/rejected), orders,
  payoutRequests (idempotent doc id), users (profile, payout wallet sync).
- `src/lib/auth.tsx` AuthProvider; login lands on Browse Campaigns.
- Demo/sample campaigns are labelled Sample, never Active, Apply disabled,
  no max/slots/funded/deadline shown, server rejects sample applications.
- Device state in `bhuiyan-*` localStorage keys (applied, withdrawn,
  saved, payout methods masked copy, chat threads). Sign-out clears
  account-scoped device keys. Server state always beats stale local state.

## Money rules (never break)
- USD only, integer cents in maths, exact-cent amounts.
- Payout methods ONLY bKash, Nagad, Binance (real logos in
  `public/logos/`). Add = direct Confirm, no OTP, no review step.
- Earnings states: checking/pending → available → requested (reserved) →
  paid/failed (failed returns to available). Paid never re-available.
- Payout request: reconcile fresh server ledger first, deterministic
  idempotency key from ledger snapshot (duplicate tabs = one doc),
  server-shape validation in store + Firestore rules.
- Promoter can only: withdraw own application; submit proof / revision /
  dispute on own order. Amount, counted views, approval, paid, campaign
  create/update, verification are admin/ops-only (client guard + rules).
- Never invent rates, fees, minimums, timelines, earnings or counts.
  Owner decisions (rates, advance %, contact) stay undecided in code.

## UI locks
- Splash: mascot wave ~4s on entry/refresh is owner-approved — do not
  shorten/remove; no replay on in-app navigation; click/Escape skips.
- Home FAQ exactly 2 questions; full `/faq` has 5.
- Languages in this order everywhere: English, Bangla, Hindi, Nepali
  (`src/lib/i18n.tsx`, keys suffixed by iteration, e.g. `totalApps119`).
- Sidebar: WORK Browse/Applications/Orders, MONEY Earnings/My Wallet,
  ACCOUNT Iftopia/Settings, Sign out; Profile via promoter card click.
- Simplify: only needed things, everything clickable must work, no dead
  buttons (Black theme disabled is the one exception), no owner name
  anywhere user-visible, floating mascot must never cover text/controls
  (corner avoid-zone observer in `src/components/mascot.tsx`).
- Iftopia chat is keyword-FAQ based (not a real AI backend), history and
  attachments device-only, no call option — never claim more.

## Bug patterns seen repeatedly (check these first)
1. Wrapper element inside a CSS grid getting padding/min-height meant for
   the card (stat boxes unequal/raised) — grid children must be the cards.
2. localStorage id mismatch: one list stores application ids, another
   campaign ids, filter silently never matches (Applied after withdraw).
3. Silent `catch {}` + success toast/redirect (sign-out, saves) — failure
   must stay visible, never false-success.
4. Fresh random idempotency key per tab/open defeats dedupe — derive the
   key from the reconciled state being acted on.
5. Client-only status/amount writes — always pair with store guard +
   Firestore rules; rules need console redeploy to take server effect.
6. Stale local/demo state shown as real (balances, applied, counts) —
   honest empty/error states, server wins, loading never flashes $0/demo.
7. Overlay collisions: mascot/cookie/toast/nav covering controls,
   especially narrow/mobile; check 320/375/390px geometry.
8. Metadata leaks: root canonical inherited by subpages, reserved-route
   soft-404s, brand-hire wording in OG/JSON-LD.

## Working method
- One batch upload per iteration (Vercel free 100 deploys/day), build +
  `npx tsc --noEmit` + `node scripts/selftest.mjs` ALL PASS before push,
  add selftest guards named `i<iteration> …` for every fix.
- Verify live after deploy (HTML/CSS marker or route status), never claim
  pushed = live. Report honest human-eye %; forecasts are not scores.
- Iteration history + live state: `~/workspace/proactivity/batch-pending-2026-12-16.md`.
