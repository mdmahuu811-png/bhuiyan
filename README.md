# bhuiyan

Logo-promotion marketplace website (Bangladesh). Brands hire verified
Facebook/TikTok/YouTube/Instagram creators to carry their logo; creators earn
per million verified views.

## Stack

- **Next.js 15 + TypeScript + Tailwind CSS 4** (App Router, `src/app`)
- **Firebase** project `bhuiyan-96435` (Spark plan) — Auth (email/password +
  Google) and Firestore; config in `src/lib/firebase.ts`
- **Vercel** — project `bhuiyan` linked to this repo; every push to `main`
  auto-deploys to production: https://bhuiyan-peach.vercel.app/

## Run locally

```bash
npm install
npm run dev    # http://localhost:3000
npm run build  # production build check
```

## Phase 1 (live)

Homepage (hero, categories, featured creators, how-it-works, campaigns,
pricing, testimonials, FAQ), `/creators` directory with filters,
`/campaigns`, `/categories`, `/blog`, `/help`, `/login` + `/signup`
(Creator/Brand, Firebase Auth wired), `/dashboard` shell with sidebar,
4-language switcher (Bangla/English/Hindi/Nepali, key strings).

Creator/campaign data in `src/lib/data.ts` is demo/sample data for phase 1.

## Phase 2 (live iteration, demo data)

Creator public profiles `/[username]`, `/hire-creator`, `/get-sponsor`,
campaign detail + apply, demo checkout (held-payment explainer, advance
options, bKash/Nagad/Rocket/Upay/Bank/Card/Binance/OKX/UPI display),
`/calculator` per-million-views tool (user-entered rate), `/trust`,
`/about`, `/contact`, `/terms`, `/privacy`, 404, sitemap/robots.
Dashboard: profile edit + completion/verification/visibility states,
packages editor, applications, orders + order room (proof/approve),
messages, earnings/wallet, settings, create-campaign wizard (draft
autosave), applications pipeline, saved/compare creators, notifications,
admin verification queue. Demo data labelled; Firestore rules file updated
to owner/participant model (deploy rules separately).

## Iteration 3 (live)

Real Firestore wiring with labelled demo fallback (`src/lib/store.ts`):
creators/campaigns reads, campaign create, applications, orders (demo
payment state), message threads, saved searches. Auth-gated dashboard
(role-based sidebar, demo preview), header auth state, login/signup
return-to + role/intent preservation, forgot/show password, consent,
signup step 2 (username availability, category, district/thana, platform
links, languages). Directory/campaign URL-state filters, autocomplete +
recent searches, budget/follower/avg-views filters, 12-per-page
pagination, clickable cards with heart-save and price-per-million
estimate, honest demo counts. Blog articles, category landings, help
articles (bn/en), pricing, refund-policy, creator-rules, analytics,
printable media kit, logo mock preview, escrow pipeline, calculator v2
(budget<->views, shareable), cookie consent (necessary only), toasts,
per-route SEO metadata + OG image. Firestore rules updated
(creators/threads/savedSearches) — deploy rules in Firebase console;
no authenticated CLI route in the build environment.

## Next

Deploy Firestore rules, real payments (owner + Blaze decisions),
full hi/ne strings, admin role assignment, Storage for uploads.

Brand name, per-million rates and advance % are owner decisions still
pending — placeholder/demo values are used until locked.
