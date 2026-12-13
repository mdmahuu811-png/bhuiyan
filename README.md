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

## Phase 2 (next)

Real Firestore data (creator profiles, campaigns, orders), profile completion
+ admin verification, packages/portfolio, messaging, wallet/payouts,
full 4-language strings, admin panel.

Brand name, per-million rates and advance % are owner decisions still
pending — placeholder/demo values are used until locked.
