# bhuiyan

Logo-promotion website (Bangladesh). Iteration 71: Ajgubi-style monochrome outline SVG sidebar icons (no emoji/box). Iteration 70: owner Toufiq/Bhuiyan posts
campaigns himself (companies contact him personally), promoters
apply/work/submit proof and earn per million counted views.
No brand side, no company form; promoter-only public site.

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

## Iteration 4 (live)

Profile + packages persist to Firestore `creators/{uid}` (public profile
reads live packages/bio), verification request flow; applications,
brand pipeline and orders/order-room read real Firestore docs when
logged in with status transitions writing back (shortlist/select/reject,
proof/approve/revision), labelled demo otherwise. Admin (role=admin)
verification queue reads pending creators, approve/reject writes the
verified flag, campaign approve/pause moderation; rules file adds
isAdmin() and blocks self-verification / self-admin. Hindi/Nepali
strings more than doubled (dashboard/checkout/calculator/PWA/estimator
labels, sidebar fully translated). PWA: manifest, generated purple/lime
icons, service-worker offline shell + `/offline`, install prompt —
website-to-app path. New: `/view-verification` explainer, campaign ROI
estimator (calculator + hire-creator), creator earnings estimator
(get-sponsor), platform-vs-direct comparison table (trust +
hire-creator + view-verification). Accessibility: skip link,
focus-visible rings, reduced-motion, aria labels/current, lime-on-white
contrast note. 49 routes, dead-link crawl clean. Firestore rules still
NOT deployed — deploy in Firebase console; graceful demo fallback
until then.

## Iteration 5 (live)

Notifications read real Firestore docs with mark-read / mark-all-read;
saved-search alerts match client-side against creators/campaigns (honest
label: instant push needs Cloud Functions). Support tickets
(`/dashboard/support`): create/list/reply writing Firestore `tickets`,
admin ticket queue with reply/close. Reviews: star review form in the
order room after approval writes `reviews`; creator profile shows live
reviews when present, labelled demo otherwise. Disputes: order-room
raise-dispute (reason/detail/evidence) writes `disputes`, freezes held
money in UI, status timeline; admin dispute queue (refund brand /
release to creator / under review). Wallet: earnings computed from real
orders (available/held/lifetime/completed), payout request form writes
`payoutRequests` and lists requests. i18n: 143 keys in each of
bn/en/hi/ne (parity checked, no missing keys); home/hire/get-sponsor/
calculator/checkout headings + CTAs translated. Onboarding checklists
(creator + brand) on dashboard home with progress from real profile
fields. Share buttons (Web Share/copy/WhatsApp/Facebook/Telegram) on
profile, campaign and media kit; media-kit QR code; canonical + Twitter
card OG metadata. Search transliteration aliases (Banglish/Bangla/
Hindi/Nepali, e.g. gaming/geming/গেমিং/गेमिंग, hasi, ranna, fb/yt),
did-you-mean suggestions, facet counts scoped to other active filters.
50 build routes, dead-link crawl clean (52 hrefs). Firestore rules file
extended (notifications/tickets/reviews/disputes/payoutRequests) but
still NOT deployed — deploy in Firebase console; graceful demo
fallback / honest sync-failed messages until then.

## Next

Deploy Firestore rules, real payments (owner + Blaze decisions),
admin role assignment in console, Storage for uploads (Blaze).

Brand name, per-million rates and advance % are owner decisions still
pending — placeholder/demo values are used until locked.

## Iteration 6 (live)

Held-payment qualified wording (no unqualified escrow/guarantee claims),
creator-card "From" price = brand price clarity, demo/sample labels on
sample creators/campaigns/testimonials, Pricing in top nav, brief
templates, availability calendar preview, shortlist compare, saved +
recently viewed, printable invoice, admin email-template previews +
announcement banner (device), `/status`, `/accessibility`, sitemap /
dead-link crawl. 53 routes. Firestore rules PUBLISHED 2026-12-14 04:25
Asia/Dhaka (Spark $0) — real reads/writes permitted per rules.

## Iteration 7 (live)

Self-test without owner: live routes 200; Firestore public reads
verified (campaigns + reviews 200/empty, users/orders/creators-list
403 for guests — private data denied); `/status` now runs a live
browser self-test (public campaigns/reviews/announcement config).
Admin bootstrap: `/dashboard/admin-setup` records a pending admin
request (`adminClaims/{uid}`) — nobody can self-assign admin (rules
block it); the first admin is set once by Muse with one console field
`users/{uid}.role = "admin"` (owner never opens the console), after
which admins approve requests in `/dashboard/admin` and the role is
written automatically. Server announcement config:
`siteConfig/announcement` public-read / admin-write, banner reads
server first with device fallback; admin page saves to server when
permitted. Creator onboarding: verification checklist + public card
preview before publish on profile page. Brand campaign wizard: guest
draft resume banner with start-fresh, creator-view preview card in
review step. Expired/closed/paused campaign empty state with apply
disabled. Blog: Hindi + Nepali bodies for the flagship article,
4-language article switcher, honest fallback note for untranslated
articles, mojibake fixes. 54 build routes, build passes, dead-link
check clean.

**Rules redeployed 2026-12-14 04:40 Asia/Dhaka** (console success,
Spark $0): `siteConfig` + `adminClaims` matches are live per rules —
server announcement and admin claim sync work; device preview remains
only as fallback. First admin still set once via console field
`users/{uid}.role = "admin"` (Muse, tab control), then in-app claim
approval writes roles automatically.

## Iteration 8 (live)

Payment **route registry** (`src/lib/routes.ts`) is the single source of
truth for money display: held vs direct routes (payer/payee/holder,
illustrative 5% creator fee + first-job-free, refund-by-stage, dispute,
payout methods/minimum/window, policy version) rendered consistently on
pricing, checkout, order room, wallet and help — no hard-coded fee/
advance copy elsewhere, qualified held wording, no guarantee claims.
Itemised checkout (due-now held / due-later after approval, totals
reconcile, advance 25/50/100% selectable preview — not locked) +
demo-labelled receipt preview at checkout and after demo order.
Refund panel + held-funds breakdown (held/releasable/disputed/refunded/
released, sums to order amount) in order room and wallet.
Trust-details panel + badge taxonomy on creator profile (social
connected / ownership checked / metrics checked / Pro / brand verified,
last-checked, limits, never blanket endorsement; sample profiles show
"not checked"). Disclosure caption helper (#ad captions bn/en/hi/ne,
copyable) in order room + campaign brief step; brief attestations
(disclosure, no gambling, original content) required to publish.
Campaign publish consistency checker in create-campaign review
(card = detail budget/positions, future deadline, advance option;
errors block publish) and listing logic (expired/closed campaigns never
in the live list; card shows closed state, apply stays disabled).
i18n +39 keys × bn/en/hi/ne parity. `/status` + admin wording updated
for the 04:40 rules redeploy. Build passes, dead-link check clean.

## Iteration 9 (live)

Guest **report/block** flow at `/report` (no account needed; report a
creator/campaign/order, optional device block, long-random receipt
reference `RPT-…`, status lookup by reference; honest device copy until
server sync). Admin **reports queue** + **audit log** in `/dashboard/admin`
(every verify/moderate/ticket/dispute/claim/announcement/report action
recorded who/when/what; append-only). **Usage-rights matrix**
(organic/paid/whitelisting/editing/exclusivity/logo placement-duration,
included/optional/unavailable) editable in package editor + campaign
brief, shown on creator profile + campaign detail + checkout, frozen as
a dated snapshot in the order room. **Logo Proof pack + dated
view-verification ledger** in the order room (live link, logo seconds,
placement, screenshot link, disclosure check; dated view counts with
source; payable-view maths both sides from user-entered rate with
cap/threshold preview; saves to the order doc on real orders).
**Post-campaign ROI report** `/dashboard/orders/[id]/roi` (printable,
traces to the ledger, cost per 1k/1M views from entered numbers,
demo-labelled). Guarantee-like copy softened to qualified terms-based
wording site-wide (pricing/checkout/home/trust/content/estimators).
i18n +38 keys × bn/en/hi/ne parity. 56 build routes, build passes,
dead-link check clean (43 hrefs).

**Rules redeploy needed (iteration 9):** `firestore.rules` adds
`reports` (guest create, receipt-doc get, admin list/moderate) and
`auditLogs` (admin append/read, immutable) matches — publish in Firebase
console (Muse, tab control) before server report/audit sync works.
Until then the UI keeps honest device copies and never claims deployed.

## Iteration 10 (live)

Growth / app-path polish from the brainstorm-compare backlog.
**Structured data + hreflang** (`src/lib/seo.ts`): Organization + WebSite
(with creator SearchAction) site-wide, FAQPage on home from the same FAQs
shown on the page, BreadcrumbList on category/campaign/creator pages;
hreflang bn-BD/en/hi-IN/ne-NP + x-default in metadata and sitemap.
No rating/review schema is emitted (no verified review corpus — never
invented). OG/Twitter completed on category pages. **Sitemap**: lastmod
(content-build date), changeFrequency, priority, hreflang alternates.
**Perf**: Plus Jakarta Sans now self-hosted/subset via `next/font`
(replaces render-blocking Google Fonts CSS @import, display=swap);
compression on, powered-by header off, AVIF/WebP image formats.
Recorded 2026-12-14: 57 build route entries, shared First Load JS 103 kB,
heaviest routes ~152 kB First Load (create-campaign, order room),
`.next/static` 2.4 MB. **Shortlist-through-auth merge**: guest device
shortlist merges (union, deduped) into `users/{uid}.shortlist` on login
and follows the account; honest device-only label until synced.
**Saved-search digest design UI** on notifications (daily/weekly/off,
in-app/email-when-enabled, quiet hours; prefs sync to the user doc,
device copy otherwise; email honestly labelled not sending yet).
**Media-kit v2**: rate-card heading, est. per-1M-views per package,
metrics honesty note, **multi-currency display toggle** BDT/INR/NPR —
indicative rounded conversion only, orders settle in BDT, labelled in
bn/en/hi/ne. **Availability hold requests** on creator profiles (date +
note, recorded on requester's doc + messaged to creator thread; reserves
nothing, no payment, lapses after 48h unconfirmed) with the
**response-time definition** displayed (median first reply over completed
orders; "New" until measurable, not an availability promise).
Shortlist/digest/holds use the owner's `users/{uid}` doc — already
permitted by deployed rules, no redeploy needed for iteration 10.
**Self-test script**: `npm run selftest` (i18n parity 255 keys ×
bn/en/hi/ne, dead-link vs routes, structured-data honesty) and
`npm run selftest -- --live` (live routes + Firestore guest probes).
i18n +24 keys × bn/en/hi/ne parity. Build passes, self-test ALL PASS.

**Rules redeployed 2026-12-14 04:52 Asia/Dhaka** (console success,
Spark $0): iteration 9 `reports` + `auditLogs` matches are live — server
report/audit sync works; device copies remain only as fallback.

## Iteration 11 (live)

Trust-ops depth from the brainstorm-compare backlog (metric provenance,
masked contact, message safety, top-up, notification tiers, claim
registry, referral design). **Metric provenance panel** on creator
profiles: per-platform followers/avg-views with source + checked date +
freshness state; sample profiles honestly "Sample — not checked" (no
invented dates), live-unchecked "Creator-reported"; **combined-reach
definition** shown (cross-platform sum double-counts people, never a
unique-audience or view promise). **Masked contact**: no phone/email on
public profiles (Ajgubi leaked a phone in a public package — opposite
here); contact shared only inside a funded order. **Messages**: quick
templates in bn/en/hi/ne, https link attachment with validation
(local/private links rejected), safety scan warning on phone numbers /
off-platform payment words / external links (warns, never blocks),
report link in-thread. **Order top-up (child payment)**: add held money
to an existing order under the same terms, min ৳100, totals reconcile
(current + top-up = new held total), method display, demo-labelled, real
orders record the top-up on the order doc. **Notification preference
centre**: order/verification/payout/marketing toggles (marketing off by
default), critical alerts (dispute/refund/payout decision) always-on and
cannot be disabled; prefs sync to `users/{uid}.notificationPrefs`
(deployed rules already permit — no redeploy); **mail-queue preview**
shows what would queue when email sending is enabled — nothing is
emailed yet. **Claim registry** `/claims`: every badge/money claim,
evidence and possible states; unlisted claims are not made. **Referral
preview** `/referral`: invite link records who invited whom; rewards are
NOT live and no amount is promised (owner economics undecided).
Number/date localisation helpers (bn-BD/en-GB/hi-IN/ne-NP Intl) in
`src/lib/ops.ts`. i18n +34 keys × bn/en/hi/ne parity (297 keys).
Self-test extended with iteration-11 honesty checks; build passes,
dead-link clean (52 routes).

## Iteration 12 (live)

Lifecycle / version / triage depth + content-language parity.
**Campaign lifecycle** (`src/lib/lifecycle.ts`): one derivation for
draft → in-review → live → closing-soon (≤48h or ≥90% slots) →
selection → delivery → completed, plus expired/paused/cancelled;
campaign detail shows the timeline, current stage and **who acts
next**; closing-soon chip on campaign cards; apply gating now reads
the same stage derivation (no second expired check to drift).
**Brief version snapshot**: stable fingerprint of everything an
applicant relies on (title/brand/budget/slots/deadline/platform/
funding/description/rights) shown on the campaign and **recorded on
the application**, so later brief edits never silently change what
someone applied to; device-side change notice lists fields changed
since last viewed on that device (honestly labelled a device copy,
not server history). **Order next-action** panel in the order room:
who acts next (brand/creator/platform/nobody) + money state
(held/frozen/released) derived from stage. **Admin triage**
("Needs attention first"): all open queues in one order — disputes
and guest reports P1 (money/safety), tickets + verification P2,
campaign review + admin claims P3 — with ref, status and internal
working-aim targets explicitly labelled not a user promise.
**Content parity**: Hindi + Nepali titles/bodies for all 7 help
articles and the 5 remaining blog posts (flagship already had them);
help article page now has the 4-language switcher. i18n +68 keys ×
bn/en/hi/ne parity (365 keys). Self-test extended (lifecycle,
brief-version-on-application, triage order, 12 hi/ne content
checks; live probes add /help/payouts, /blog/per-million-views-pricing,
/campaigns/demo-c1). No new Firestore collections — application docs
gain a `briefVersion` field under existing rules; no rules redeploy.

## Iteration 13 (live)

Negotiation / ranking / data-rights depth (`src/lib/deals.ts` +
`src/components/deals.tsx`). **Structured offers** on creator profiles:
amount (user-entered, min ৳100) × videos × delivery days × expiry
(24/48/72h) + note, with per-video and estimated per-1M-views maths from
the creator's average views (sample/reported — labelled estimate, never
a view promise). An offer is **not an order and no money moves**;
accept/counter (max 5 rounds)/decline happens in messages, unanswered
offers expire, accepted terms freeze into the order at checkout. Sent
offers record on the sender's `users/{uid}.offersSent` and go to the
creator message thread; guest/demo offers stay device-only, honestly
labelled. **Ranking transparency** on `/creators` and `/campaigns`:
each sort is one named factor (jobs/views/followers/rating/price;
newest/budget/per-creator/slots), filters never secretly re-rank, and
**no paid placement** — Pro does not buy position; any future sponsored
placement must be labelled. **Account data rights** in
`/dashboard/settings`: one-tap JSON export (own account document when
signed in + this-device data; passwords/payment secrets never stored
or exported) and a stepped **deletion request** recorded on the
account (open orders finish/cancel first, held money never deleted,
confirmation in-app) replacing the old contact-page link. i18n +50
keys × bn/en/hi/ne parity (415 keys). Self-test extended (offer-not-
order, round cap, no-paid-placement, export-excludes-secrets,
deletion-safety; live probes add /rahimuddin + /dashboard/settings).
No new Firestore collections — offers/deletion use the owner's
`users/{uid}` doc under existing rules; no rules redeploy.

## Iteration 14 (live)

Portfolio / repeat-order / safety depth (`src/lib/showcase.ts` +
`src/components/showcase.tsx`). **Real portfolio links**: creators add
up to 3 of their own public posts (reference-pattern free cap; plan
limits stay an owner decision) in `/dashboard/profile` with https-only
validation (local/private hosts rejected), platform auto-detection and
an own-work attestation; saved on `creators/{uid}.portfolio` under
existing rules and shown on the public profile as real links —
sample tiles remain only for demo profiles, honestly labelled, and the
list never claims to verify view counts. Portfolio presence joins the
verification checklist. **Repeat order / rehire**: real orders in
`/dashboard/orders` get an "Order again" link to checkout
(`?repeat=1`) with a banner stating it is a brand-new order at the
creator's current package price — the old order/price/proof stay
untouched and nothing is charged until checkout confirmation.
**18+ attestation** at signup (email + Google paths, bn/en/hi/ne):
self-declaration recorded as `users/{uid}.ageAttested`, explicitly
not an ID check; final age policy remains owner/counsel. The
reference pattern had no age gate. **Prohibited-brief wording scan**
in create-campaign: gambling/betting, adult, weapons, drugs, fake
views/followers and guaranteed-profit wording (en/bn/hi/ne keywords)
flagged live in the brief step and recorded as `safetyFlags` on the
campaign doc for admin review — a helper only, a clean scan is never
an approval. i18n +34 keys × bn/en/hi/ne parity (449 keys). Self-test
extended (portfolio cap/https, repeat-is-new-order, age
self-declaration, scan-never-approves; live probes add
/dashboard/profile, /dashboard/orders, repeat checkout). No new
Firestore collections — portfolio/ageAttested/safetyFlags are fields
on existing docs under deployed rules; no rules redeploy.

## Iteration 15 (live)

Account / payout / selection depth (`src/lib/account.ts` +
`src/components/account.tsx`). **Payout-method registry** in
`/dashboard/earnings`: save up to 5 methods (bKash/Nagad/Rocket/Upay/
Bank/Card/Binance/OKX/UPI display) with BD-mobile validation for
wallets, holder-name match warning and a default method — only a
**masked copy** (method + holder + last 3 digits) is stored on
`users/{uid}.payoutMethods`; the full account number is never stored
in the list and is confirmed at payout time; guest/demo stays
device-only, honestly labelled; saving moves no money and promises no
payout time. **Account security centre** in `/dashboard/settings`:
PIN/OTP scam warning ("we will never ask"), real password-reset email
and sign-out via Firebase, signed-in email display, security tips;
sign-out-everywhere honestly labelled not enabled yet (needs backend)
rather than faked. **Applicant comparison** in
`/dashboard/pipeline`: quote vs creator-stated expected views with
estimated ৳/1M-views maths, sorted, demo rows labelled — an estimate
for comparison, never a view/earnings promise. **Campaign clone**:
"Duplicate as new campaign" on campaign detail copies the brief into
a fresh device draft for the wizard — copies no applications, orders
or money, publishes nothing until the brand reviews and publishes.
i18n +43 keys × bn/en/hi/ne parity (492 keys). Self-test extended
(masked-only registry, BD mobile validation, never-ask-PIN/OTP,
sign-out-everywhere not claimed, compare estimate, clone copies no
money; live probes add /dashboard/earnings + /dashboard/pipeline).
No new Firestore collections — payoutMethods is a field on the
owner's existing doc under deployed rules; no rules redeploy.

## Iteration 16 (live)

Control / exit / records depth (`src/lib/control.ts` +
`src/components/control.tsx`). **Application withdraw** in
`/dashboard/applications`: creators can withdraw while an application
is still open (applied/shortlisted), with an inline confirm; the brand
sees it as withdrawn, no money is involved at application stage, and
once selected into an order the exit path is the order room — never a
silent delete. Real rows write `status: "withdrawn"` via the existing
application update; demo rows are labelled demo. **Brand asset pack**
in create-campaign (brief step): optional public https logo link,
brand colour (hex-validated, swatch shown), tagline and short don'ts,
saved as `assetPack` on the campaign doc and shown on the campaign
detail so applicants see exactly what they would place; the final
logo file is still supplied in the order room after selection (no
Storage/Blaze needed). **Earnings statement CSV** in
`/dashboard/earnings`: client-generated download of the activity +
payout rows on screen; demo rows are labelled DEMO inside the file
itself so it can never pass as a real financial record.
**Cancellation-request panel** in the order room: stage-based preview
(before work / proof in / approved-completed / dispute open) tied to
the refund-by-stage terms, recorded as `cancelRequestedAt` on real
orders — a request is explicitly not a cancellation and nothing is
refunded automatically by the button. i18n +32 keys × bn/en/hi/ne
parity (524 keys). Self-test extended (withdraw-only-while-open,
asset https/hex, demo-labelled statement, cancel-not-cancellation;
live probes add /dashboard/applications + /dashboard/create-campaign).
No new Firestore collections — assetPack/cancelRequestedAt/withdrawn
are fields/statuses on existing docs under deployed rules; no rules
redeploy.

**Iteration 16 addendum (Qwen Cycle 2 Round 2 audit):** (1) Public
split removed — calculator and earnings estimator no longer show a
creator-share % slider/split bar (the old 75% default leaked split
confidentiality); only user-entered rate maths and gross campaign
value are shown, with a note that the split is agreed privately per
campaign. Share links no longer carry a `share` parameter.
(2) Role-split signup step 2: brands are asked industry, district/
thana, optional business website/page and preferred language — no
creator handle, followers or niche; creators keep handle/category/
platform links. Brand profile doc stores `industry`/`businessLink`
and seeds brand-verification state. (3) Demo dashboard is now a
labelled **sandbox**: banner states nothing is real, write actions
that imply a real session (save profile, publish, payout, approve…)
are blocked with a toast, exit-demo + login offered; navigation and
device-only previews still work. (4) **Brand verification** request +
status, **payout name-match** state (no method / matched / needs
check — mismatch = extra checks, not rejection) and **platform
ownership** states (linked ≠ owned until checked) in
`/dashboard/profile`. (5) **Onboarding/verification status panel**:
not-submitted / in-review / approved / not-approved / appeal-in-review
with next-step copy, internal working-aim wording (not a promise),
and an **appeal** flow with reason recorded on the user doc.
i18n +41 keys × bn/en/hi/ne parity (565 keys). Self-test extended
(no public split, sandbox gate, role-split signup, appeal/ownership/
name-match states). No new Firestore collections; no rules redeploy.

## Iteration 17 (live)

Delivery / revision / trust-fencing depth (`src/lib/delivery.ts` +
`src/components/delivery.tsx`). **Structured revision requests** in
the order room replace the vague stage flip: reason (logo not
visible / wrong placement / mention missing / disclosure missing /
wrong link / other) + required detail, recorded as
`revisionRequests` on the order, open only after proof and closed on
approval/dispute; a request releases/refunds nothing. **Delivery
deadline panel**: agreed `deliveryDate` (checkout now sets it from
package days, plus `revisionsIncluded`) with on-time / due-soon /
overdue state — overdue is a display state, not an automatic refund.
**Extension requests** with new date + reason recorded as
`extensionRequests`; a request is not an approval and the original
deadline stays until the other side confirms. **Package revisions
included**: creators set revision rounds per package (0 = not
stated, agree in order room; capped at 10, platform invents no cap),
shown on the public profile. **Qwen Cycle 2 Round 3 trust fencing**:
direct/off-platform route strongly fenced at checkout + order room
(personal bKash/Nagad = outside held payment, no freeze, no refund
route, never legitimised; keep/remove direct route stays an owner
decision); **proof standard Day 0/3/7** checklist (live link, logo
visibility, #ad disclosure, native-analytics dated counts checked on
the live post, keep-live window); **dispute pro-rata preview**
(verified vs target views, labelled illustrative — not the decision,
appeal with new evidence, review timing internal aim not a promise);
**report form** gains order/campaign ID, urgency (normal / urgent
money / urgent safety), freeze-release request (request ≠ freeze)
and https-only evidence-link validation (no upload until Storage);
**brand verification gate preview** in create-campaign (pending
review; funding/launch follow brand verification; gate strictness
stays owner decision). KYC/payout name-match + platform-ownership
states from iteration 16 verified still present. Public split/margin
still never shown (Qwen pricing claims lagged iteration 16 — verified
against live/README; no rates/split locked). i18n +82 keys ×
bn/en/hi/ne parity (647 keys). Self-test extended (revision/extension
honesty, direct fence, proof standard, pro-rata preview, report
extras, brand gate, no-split regression; live probes add
/dashboard/packages + demo order room). No new Firestore collections
— revisionRequests/extensionRequests/deliveryDate/revisions and
report urgency/freezeRequested are fields on existing docs under
deployed rules; no rules redeploy needed.

**Iteration 17 addendum (Qwen Cycle 2 Round 4):** evidence
authenticity panel (`src/lib/evidence.ts`) — preference ladder
(platform API/native analytics → live post → screenshot last, a
screenshot alone never proves views), timestamp/duplicate
fingerprint preview (not a security hash; spots recycled evidence
for human check); counted-views formula transparency (highest dated
verified count minus invalid removals, threshold/cap from order
terms) with shortfall pro-rata + over-delivery preview (over-delivery
never auto-charges beyond the order amount; extra paid only on
agreed top-up); auto-approval/auto-release safeguards preview (not
live, no window set — proof first, notification delivery proof with
timestamps, revision/dispute pauses clock, window written in terms
before funding; window length owner decision); keep-live
breach/clawback preview wording (no clawback rule/penalty locked);
revision cap/escalation from package/order included rounds (beyond:
agree in messages or support/dispute; platform invents no cap/fee);
fraud-reason specific transparency (bought views, fake analytics,
recycled proof, hidden logo, deleted early, off-platform ask — flag
is allegation, not verdict, appeal with evidence); no-show edge
state (deadline passed, no proof — display only, no auto refund).
i18n +40 keys × bn/en/hi/ne parity (687 keys). Self-test extended;
no new collections, no rules redeploy.

## Iteration 18 (live)

Money-ops / admin-ops / identity / launch depth (`src/lib/ops18.ts` +
`src/components/ops18.tsx`; Qwen C2R5–C2R7, C3R1–C3R8, C4R1–C4R6 as
previews). **Rails**: all rails stay displayed (bKash/Nagad/Rocket/Upay/
Bank/Card/Binance/OKX/UPI) with display-vs-enablement fencing —
availability confirmed at order, bank/card/Binance/OKX/UPI manual-review
before live use; no rail removed, enablement order owner-open.
**Fee/VAT/TDS/invoice preview** (owner/counsel-open, no invented tax),
**payout batch/states** (requested→batch→processing→paid/failed-returned/
on-hold/clawback/negative-balance previews, no SLA/minimum locked),
refund-to-original-method + chargeback notes, **Pro billing/renewal
preview** (no auto-renew charge), direct-route liability waiver copy
(route kept, fenced). **Reserved usernames**: admin/support/system +
every site route can never be a creator username (signup check +
`/[username]` guard, so /admin never collides with a profile).
**Identity**: self-dealing ban (cannot hire own profile/apply to own
campaign), role-model options, password strength meter (guidance,
policy owner-open), verification steps (email/phone/KYC-NID name-match
with raw ID never stored/platform ownership/brand Trade License) and
state machine (needs-info/rejected/appeal/expired), public visibility
explicitly ≠ verification. **Campaign honesty**: guest match % removed
(eligibility chip; factor breakdown labelled estimate), closed/expired
campaigns in their own section never shown open, demo segregation note,
eligibility confirmation + duplicate-application guard, slot-not-
reserved copy, per-slot payout clarity without split. **Order guards**:
role-masked price privacy, state-transition guards, asset version-lock,
contact-leak moderation, counted-views itemised deductions. **Admin
ops**: queue checklist (verification/campaign/dispute/payout/report/
claim/manual-rail/ledger), RBAC roles + 2FA preview, dual-control
payout (preparer ≠ approver), append-only audit/evidence/CSV-PII-mask
note, feature flags/kill switch, strikes/appeal preview, SLA timers as
internal aims only; admin/admin-setup link hidden from demo/guest nav.
**Launch/analytics/support**: Go/No-Go checklist (owner call), funnel/
KPI/cohort D7-D30/NPS definitions + consent preview, P1/P2 alerts,
incident runbook/backup-DR/status-subscription honesty, 30-day plan,
BN+EN support macros + CSAT note, referral self-referral guards (no
amount promised), hi/ne legal preview never disabled, SEO/schema/claims
panel (no invented ratings/authors, no noindex unasked), mobile/a11y
CSS (44px targets, Bangla line-height, stacked rows, reduced motion).
i18n +34 keys × bn/en/hi/ne parity (721 keys). Self-test extended
(3k block; live probes add /admin + /dashboard/admin). No new Firestore
collections — previews/guards only; no rules redeploy needed. No owner
decision locked (name/rate/advance/contact/fee/tax/SLA/strikes/rails
enablement/password/role/match/analytics/referral all open).

**Iteration 18 addendum (Qwen C4R7/C5R1/C5R2 + Gemini Loop71/72):**
Go/No-Go tiers panel (Preview GO sandbox / Real-money NO-GO until
must-fix KYC/RBAC/ledger/legal/rail-fencing/proof proven; should-fix
mobile/BN-font/a11y/SEO/analytics/support/DR; defer referral/growth),
14-day hypercare (roles/war-room, thresholds owner-open, pause/freeze/
fence/rollback triggers, feedback triage, exit criteria), finance
preview (double-entry chart, per-rail reconciliation exception ageing
+ daily close, dual-control cooling-off/idempotency/audit fields, rail
kill switches with display kept, dispute-freeze ledger tie, CSV
checksum + PII masking, finance Go/No-Go tests), proof extras (logo
visibility/aspect self-check, view-milestone pro-rata preview
calculator, dispute evidence timeline/freeze honesty, state-machine
illegal-transition guards campaign/proof/wallet/dispute, fixture-state
labelling, delete guard, per-platform view definitions + disclosure
checklist, IP takedown freeze-as-review, fraud-ring/messaging-abuse/
retention-vs-legal-hold notes, locale overflow checks). i18n +4 keys
(725 × bn/en/hi/ne). No locks, no new collections, no rules redeploy.

**Iteration 18 addendum 2 (Qwen C5R3 + Gemini Loop73):** liquidity-seed /
demo-to-real fixture switcher, activation Day1/3/7, retention and event
taxonomy previews; implementation schemas/enums, permission matrix,
i18n/content parity checklist, idempotency/audit harness and
flag-sliced build/rollback previews in admin. i18n 726 keys ×4.
Owner-open referral trigger/direct/hi-ne/index/cost-allocation/sample
threshold; rails displayed; no locks, no new collections.

**Iteration 18 addendum 3 (Gemini Loop74–83 + Qwen C5R4–C6R4):**
consolidation panel in admin — 8 role journeys, AC-01..10 acceptance,
Preview/Pilot/RealMoney gates, risk register, copy strings
(rail-fence/disclosure/pro-rate/hold/zero/delete/fixtures), controlled
cohort caps/invite/rail-sequence/stop-rules, dual-control evidence,
manual-review + moderation/report triage, admin console
queues/SLA/bulk/evidence/impersonation-banner/kill switches, ops
cadence T1/T2/T3 + RBK-SEC-01..06 runbooks + IAM deprovision/reviewer
QA/localization gate/QA matrix, post-hypercare RAG scorecard
(evidence excludes demo), must/should/could flags/rollback, scaling +
EXP01-04 guardrails + 30/60/90, do-not-build-yet
(pay-to-win/fake badge/locked rate/referral payout) + anti-pay ranking,
STRIDE preview (IDOR/KYC/webhook/insider, OTP, upload EXIF/SSRF,
XSS/CSRF/CSP, offline consent, classification, pen-tests), counsel
inventory (not advice; governing law/precedence/IP counter-notice
owner-open), Phase-2 custom requests/counter/expiry/anti-circumvent +
saved collections/alerts/compare + realtime messaging preview + admin
finance VAT/TDS reconciliation, UX system (dark-on-lime tokens, locked
card slots, deep-link IA, autosave/errors, WCAG 4-locale, fixtures,
notification prefs), architecture options Firebase/Postgres/Hybrid
(none locked, no migration), measurement taxonomy/dictionary/SRM/
variance, backlog BL01-12 slices A-E + 38-decision log + RAID, Slice
A01-10, platform OAuth ownership/counted-views fallback (no scraping),
fraud 9-point human review/appeal, iOS-vs-PWA gate matrix. i18n 727
keys ×4. Preview GO / Pilot conditional / RealMoney NO-GO; rails
displayed; no locks, no new collections, no rules redeploy.

**Iteration 18 addendum 4 (Gemini Loop84 Slice B):** B01–B10 auth/RBAC/IDOR/2FA/dual-control/KYC name-match/brand+IP/fraud+masking/cold-start saved+rehire/SEO+rollback preview in consolidation panel. 38 decisions open, rails displayed, no locks.

## Iteration 19 (live)

Qwen C6R5 + Gemini Slice C as previews (`src/lib/ops19.ts` +
`src/components/ops19.tsx`, wired into admin + pricing). **Enterprise**:
team workspaces/roles, approval chains (preparer ≠ approver), bulk ops
audit-logged, white-label brand pages only (terms/fencing never hidden),
agency API keys/scopes/rate-limits/webhook signatures, SLA tiers as aims,
packaging options — no price locked, no checkout. **Regional**:
multi-currency display estimate at a user-entered rate only (no live rate
fetched/promised, settlement stays in order currency, FX spread owner-open),
bn/en/hi/ne everywhere (hi/ne legal preview, never disabled), rail fencing
by region/eligibility with every rail displayed, tax-variant placeholders
(no invented rates), locale formats, hreflang. **Year-2**: quarterly KPI
dashboard definitions, hiring-trigger proposals, tech-debt/scaling metrics,
experiment guardrails/SRM, quarterly decision gates (silence ≠ decision),
demo excluded from metrics. **Slice C**: C01–C10 — campaign/proof/wallet/
dispute state machines with interactive illegal-transition checker
(dispute_hold never settles directly, final_closed never reopens),
proofHash preview fingerprint (recycled-proof flag, not a verdict),
append-only test ledger with idempotency replay = no-op demo, webhook
replay guard, daily reconciliation 0 unexplained variance, retry/DLQ jobs,
ops queues (proof/dispute/fraud/finance) with SLA start/pause/stop +
bn/en macros + QA sampling, consent-gated v1 analytics + cohort floor,
preferred-locale notifications + messaging spam/link/off-platform guard.
i18n +4 keys × bn/en/hi/ne parity (731 keys). Self-test 3p block. No new
Firestore collections, no rules redeploy. Preview GO / Pilot conditional /
RealMoney NO-GO; rails displayed; 38 owner decisions open, none locked.

**Iteration 19 addendum (Gemini Slice D/E + Duck audit + UIUX-163):**
closed-pilot preview D01–D08 (allowlist, owner-open caps never guessed,
kill switch that never kills held-money/dispute rights, pilot terms,
bn/en + hi/ne preview, demo isolation, backup+restore rehearsal, test-money
dry-run with written exit criteria) and real-money gate E01–E08 (counsel
sign-off, proof proven on pilot evidence, rail enablement one-by-one with
fencing kept and no rail removed, financial simulation, restore drill,
phased rollout, scorecard with owner-signed gate, 14-day hypercare).
Duck live-audit fix: creator filter facet counts show a loading ellipsis
instead of (0) while data loads; demo labels strong, authenticated/mobile
labelled unaudited, metric provenance (source+date or demo/estimate label).
Campaign-detail boundary options (UIUX-163) remain open, none adopted.
i18n 732 keys × bn/en/hi/ne. RealMoney NO-GO; rails displayed; no locks.

**Iteration 19 addendum 2 (Duck/Grok P0 fixes):** metric provenance no
longer repeats the combined follower/avg-view total on every platform row
(identical rows summed past total reach) — one combined row, per-platform
split honestly "not reported" until stored. Checkout intent (creator,
package, advance %, payment method) is preserved through both signup and
login, with an explicit "Log in & continue this order" path; demo-mode
login also returns to the intended page instead of dropping to dashboard.
Demo/sample creators are non-orderable for real signed-in accounts (banner,
no order doc, no payment); demo preview flow unchanged. Verification
criteria, dated view ledger and dual hiring paths (campaign apply + direct
package hire) confirmed wired. No locks; rails displayed.

**Iteration 19 addendum 3 (Qwen C6R6 High):** Pro copy contradiction fixed
("Pro never buys search position or match score", matching ranking
transparency); password minimum preview raised 6→8 characters with
preview-policy labelling (final policy owner-open); native Bangla legal
summary is now clickable on Terms + Privacy (EN/বাংলা anchor nav,
cross-linked, counsel-final + language-precedence owner-open); high-risk
rails (Card/Binance/OKX/UPI) carry explicit fencing — displayed only, live
use after manual review + eligibility/KYC check + possible delay, never
instant/guaranteed. Rails all displayed; no owner decision locked.

**Iteration 19 addendum 4 (Duck language inventory + Gemini adversarial):**
mixed-language surfaces inventoried honestly (legal EN+Bangla summary,
admin panels EN with localised titles, checkout/order-room notes EN,
macros bn/en) with fix order and no false "fully translated" claim; all
4 languages stay enabled. Non-escrow copy explicit in the held-payment
pipeline ("not escrow, not a trust account, not a guarantee"). Security
controls separated from analytics/marketing consent. proofHash match =
hold for human review, never auto-reject/clawback/ban. Displayed≠enabled
rail matrix recorded; enablement owner-open, no rail removed.

**Iteration 19 addendum 5 (owner P0 + DeepSeek/Claude P0):** `/get-started`
is now a real entry page (brand/creator/login/demo paths, rails displayed
with fencing) instead of falling into creator-not-found, and is a reserved
username + sitemap entry. Public counts are single-source (`SITE_STATS`,
derived from actual data shown); inflated/conflicting district claims
softened to "welcome (launch preview)". No "#1/best/leading" claim exists;
claims-register rule recorded. Sample verified tick/rating/funded chips are
fenced as sample; campaign cards show budget per creator; pluralisation
fixed (1 job/creator). PWA install dismissal persists in localStorage.
Calculator default rate labelled illustrative example, not the platform
rate (owner-open); contact reply time is an aim, not a guarantee; signup
next-banner names the destination; checkout intent preserved (addendum 2).
Held wording only (never escrow); hi/ne enabled with preview fencing;
rails displayed in all contexts, fencing only, never removed.

## Iteration 20 (live)

Slice A/B evidence + trust scope previews (`src/lib/ops20.ts` +
`src/components/ops20.tsx`, wired into admin). **Gemini Slice A**:
parity evidence (non-404 routes incl. `/get-started`, card order
Category→Location→Followers→From ৳→Total reach→Verified
approved_verified only), all rails displayed + fencing (0 hidden,
displayed ≠ enabled), 6 fixtures, bn/en/hi/ne 100%/130% + en fallback,
analyticsConsent vs security separation, deletion hold (held money /
dispute evidence never deleted). **Slice B**: auth rate-limit + 8+
password preview, RBAC/IDOR 403 (guest KYC read fails), dual control
(preparer ≠ approver, threshold owner-open), KYC/name-match (raw ID
never stored), brand ownership (linked ≠ owned, duplicate handle
blocked), upload/EXIF/SSRF guards, IP/fraud freeze-as-review, rate/
split masking (public split never shown). **Grok I20-01..18**: hard
demo quarantine, ownership proof, evidence freeze, logo checklist,
SLA aims, single-appeal dispute freeze, four-eyes, age/prohibited,
organic/paid declaration, demo/draft/private noindex, critical
4-locale localisation, low-end Android, analytics integrity, rail
fencing with staleness warning, IP takedown, privacy/breach stub,
status/incident/restore drill, WCAG 2.2 AA baseline; cut line — money
movement / native binary / paid ranking / weaker quarantine = out.
**Perplexity**: campaign/application/order state machines (funding
badge only, whose-turn, one primary action per role), pricing-basis
display, timer wording, dispute taxonomy (25 opening / 7 evidence /
11 outcome / 4 appeal codes, DS-xxxx-xxxx references, facts not
accusations). **Qwen remediation board**: 0/8 must-fix evidence-gated
(owner decisions, first admin, rail fencing, fee/tax counsel, BN
legal, Firestore audit/restore, macros/Pro copy, recorded Go call),
re-drill pass gates, cohort preview caps owner-open. i18n +4 keys ×
bn/en/hi/ne parity (736 keys). Self-test 3v block. No new Firestore
collections, no rules redeploy. Preview GO / Pilot conditional /
RealMoney NO-GO; all rails displayed with fencing only, hi/ne enabled
with preview fencing; 38 owner decisions open, none locked.

**Iteration 20 addendum (Duck pricing P0 + Grok cold-start):** examples
separated from live terms (labelled, terms snapshot wins), fee base
named beside every fee figure (illustrative stays illustrative),
eligible-view rules itemised, advance reconciliation (due-now +
due-later = total, % selectable preview owner-open); cold-start honest
empty + waitlist (demo never dressed as supply), contact masking with
funded-order unmask + break-glass (reason + second approver + audit),
ownership expiry/recheck, evidence hash freeze (match = hold, never
auto-verdict), brand verification states. hi/ne enabled, rails
displayed fencing only, no locks.

## Iteration 21 (live)

Slice C proof + language coverage + vendor previews (`src/lib/ops21.ts` +
`src/components/ops21.tsx`, wired into admin). **Gemini I21 Slice C**:
campaign/proof/dispute state machines with interactive illegal-transition
checker (final_closed never reopens), proofHash dedup hold-not-verdict,
append-only synthetic test ledger with idempotency replay = no-op demo,
webhook signature/nonce guard, dispute_hold, chargeback/refund/FX
contra-entries, daily reconciliation 0 unexplained variance, retry/DLQ,
ops queues/SLA/macros/QA, consent-gated analytics + cohort floor,
preferred-locale notifications + messaging guards; AT21 behavioral/
negative/concurrency/replay evidence standard (screenshots/pilot/machine
translation ≠ proof). **Perplexity i18n**: three coverage measures (key
parity ≠ translated-key ≠ visible-string per screen), live mixed-language
finding inventoried (body areas English in bn/hi/ne, mixed-string/plural/
digit defects), targets owner-open, below-target locales labelled
"Preview — partly translated", hi/ne stay enabled. **Duck vendor**:
build/buy/partner split, RFP rubric (mandatory fail overrides score),
per-rail/country/currency/user mandatory evidence, capability register,
red flags — no vendor selected, Binance/OKX/UPI/card never assumed
approved. **Qwen/Grok**: scorecard + CONDITIONAL GO preview, cold-start
emptiness top failure, honest empty + waitlist. i18n +3 keys × bn/en/hi/ne
parity (739 keys). Self-test 3w block. No new Firestore collections, no
rules redeploy. Preview GO / Pilot conditional / RealMoney NO-GO; all
rails displayed with fencing only; 38 owner decisions open, none locked.

## Iteration 22 (live)

Slice D sandbox + adversarial hardening + mobile/data-saver + mascot
(`src/lib/ops22.ts` + `src/components/ops22.tsx`, wired into admin).
**Gemini I22 Slice D**: bounded adversarial sandbox pilot preview —
allowlist, owner-open cohort/funding/duration caps (enforced, never
guessed), pilot terms + rail fencing (every rail displayed, 0 hidden,
displayed ≠ enabled), seeded randomised bad actors (never
friendly-only), multi-layer kill switch (jobs/webhooks/cache/retries/
offline queue; kill never kills held-money/dispute rights), subtle
corrupt-state restore vs reconciliation 0 variance, hard environment
isolation (leak = stop), bn/en/hi/ne 100%/130%, SRM + cohort-floor
suppression, chargeback-lag window owner-open, written exit criteria.
**AT24 adversarial**: I22 not pilot-safe as written — entry requires
signed Slice A–C behavioral/negative/replay/concurrency/reconciliation
logs (0 Blockers) + isolation, anti-unblinding QA, flag precedence
fails closed, cap/allowlist loophole tests; screenshots/friendly
pilot/machine translation ≠ proof. **Duck mobile**: authenticated +
guest mobile audit scope, 44px targets, no horizontal scroll, sized
images/no CLS, persistence guest→auth, sample labelling at point of
use. **Perplexity data saver**: Off/Auto/On (default owner-open),
manual toggle primary (Save-Data header limited), content/accessibility
parity — saver never removes trust/legal/dispute/fee text. **Qwen
Day-0 gate**: 8 evidence items before Day 1 (signed decisions,
dual-control logs, rail-fencing recording, CA sign-off, 100% Bangla
legal/signup, Firestore emulator + restore log, macros, recorded Go
call); Day 1–3 tabletop only, nothing invented. **Mascot**: chameleon
chosen by Toufiq — megaphone version in the
homepage hero, board version in creator/ (embedded data URIs in
`src/lib/mascot.ts` — push path is UTF-8 only)
campaign empty states + 404; brand name still owner-open. i18n +4 keys
× bn/en/hi/ne parity (743 keys). Self-test 3x block. No new Firestore
collections, no rules redeploy. Preview GO / Bounded Sandbox Pilot
CONDITIONAL / RealMoney STRICT NO-GO; all rails displayed with
fencing only; hi/ne enabled; 38 owner decisions open, none locked.

## Iteration 23 (live)

Slice E gate-readiness + trust/SEO fixes + confirmed mascot poses
(`src/lib/ops23.ts` + `src/components/ops23.tsx`, wired into admin).
**Gemini I23 gate**: gate-readiness/pre-launch audit only — counsel
legal evidence, per-rail/country/currency/user enablement matrix
(every rail displayed, 0 hidden, displayed ≠ enabled), bn/en/hi/ne
native proofreading 100%/130%, financial/security simulation,
corrupt restore + flag rollback, phased Pilot→Limited→General
design, hypercare dry-run, Qwen Go/No-Go scorecard, owner decision
closure sprint; interactive gate-evidence checker (complete evidence
only reaches the owner call). **Duck trust**: Pro contradiction
closed on copy, hero qualified for demo supply, sample labels at
point of use, held ≠ escrow/trust/guarantee, metric provenance.
**Duck SEO P0 fixed**: demo profiles/media-kits/campaigns out of
sitemap + noindex metadata, login noindex. **Blog/help slug P0
fixed**: unknown slug = real 404 (was soft-404 200) + noindex,
known slugs canonical/hreflang + static params. **Mascot**: Toufiq
confirmed the 12-pose chameleon pack — cropped poses on site
(megaphone hero, sleeping empty states, thinking 404, waving +
jumping/thumbs-up get-started) with light CSS movement
(bob/bounce/sway/wave, reduced-motion honoured). i18n +3 keys ×
bn/en/hi/ne parity (750 keys). Self-test 3y block + live 404 probes.
No new Firestore collections, no rules redeploy. Preview GO /
Bounded Sandbox Pilot CONDITIONAL / RealMoney STRICT NO-GO; all
rails displayed with fencing only; hi/ne enabled; 38 owner
decisions open, none locked.

## Iteration 24 (live)

Decision fork + white simplicity + Mascot AI depth + attractive colour
(`src/lib/ops24.ts` + `src/components/ops24.tsx`, wired into admin).
**Gemini I24 fork**: Path A (all blockers/evidence/counsel/proofreading/
rail sign-offs pass) prepares Limited Stage 2 guardrails ONLY, enables
nothing; Path B evidence-gated remediation; anti-gaming fails closed.
**Simplicity (Toufiq-corrected)**: white clean nav NOT limited to 4–5 —
10 useful options (Creators, Campaigns, Categories, Hire, Get Sponsor,
Pricing, Calculator, Trust, Blog, Help) with active state; only useless
footer clutter removed (Status/Accessibility/Claim/Referral links; pages
remain). Dashboard sidebar, mobile bottom nav, page heroes and footer go
white/clean. **Mascot AI**: FAQ bn/en/hi/ne extended (order/logo-proof/
views, join creator/brand), 6 chips, bottom-nav Mascot AI label, admin
escalation. **Mascot**: purple/lime chameleon STAYS exactly (owner correction, no
recolor); Mino-system restraint/coach/states, Duck P0 hero search-first +
Mascot AI trust/privacy/policy + localized chips + safe-area, P1 coach
hint + chameleon favicon. Name owner-open. i18n +14 keys × bn/en/hi/ne
parity (766 keys) + Mino tiers/voice/memory/Ask-pill. Self-test 3z
block. No new Firestore collections, no rules redeploy. Preview GO /
Bounded Sandbox Pilot CONDITIONAL / RealMoney STRICT NO-GO; all rails
displayed with fencing only; hi/ne enabled; 38 owner decisions open.

Name locked: **Bhuiyan** (owner 2026-12-14) across wordmark/title/manifest/OG; mascot name open.

## Iteration 25 (live)

Mino mascot system + trust/ledger + Duck I24 fixes (`src/lib/ops25.ts` +
`src/components/ops25.tsx`, wired into admin). **Mino code pattern**
(original application): one component, two artworks, four tiers
(T0 identity / T1 companion-speech / T2 hero-chat / T3 splash),
size inversely proportional to work, absent on data/pricing/checkout/
order-room except Ask pill; voice registers (system third-person,
mascot first-person in bubbles), instruction+reassurance, time
greeting, daily tip, guest-memory transparency with clear-memory,
empty-state/404 gaps beaten, route image budget. **Mistral trust**:
mascot points to evidence, never guarantor (no verified/payment/
escrow implication), colour fixed, absent checkout-celebration/cards/
legal/dispute/report/admin, ≤1 per viewport; **order-room ledger
v1.2** append-only dated entries, contra-entry corrections,
idempotency, held reconciliation 0 variance (interactive checkers).
**Mascot AI depth**: context-aware chips per route, advance/fee/
counted-views/privacy FAQ in bn/en/hi/ne with related-page links,
device-only last-topic memory + clear control; owner-open items
stated open. **Duck I24 fixes**: 10-item nav one line no-wrap
scroll-safe (options kept, not capped), logo one word **Bhuiyan**
(no Bhui/yan split), Calculator + footer + creator-card labels in
4 languages, hero verified claim fenced as launch-preview sample in
bn/en/hi/ne, metrics provenance note on cards. **Domain honesty**:
Bhuiyan is the locked app name only — bhuiyan.com belongs to an
unrelated advisory firm, .com.bd/.app unchecked; no domain/trademark
ownership implied (footer note). i18n parity 795 keys × bn/en/hi/ne. Self-test 3aa block. No new Firestore collections, no
rules redeploy. Preview GO / Bounded Sandbox Pilot CONDITIONAL /
RealMoney STRICT NO-GO; all rails displayed with fencing only,
displayed ≠ enabled; hi/ne enabled; owner-open rates/advance/
contact/mascot name/domain/legal.

## Iteration 26 (live)

Search/discovery + referral consent + mascot asset depth
(`src/lib/ops26.ts` + `src/components/ops26.tsx`, admin-wired).
**Duck search**: one behaviour bn/en/hi/ne — spelling/transliteration/
mixed-script expansion, normalisation folds case, zero-width joiners
and Latin diacritics (`src/lib/search.ts`, logo/promo/brand aliases in
4 languages); filters/sort/save accessible with selected states and
aria-live counts; empty/no-result localised with did-you-mean +
clear-all-filters + save-search next steps, never invented results,
demo supply labelled (journey parity, not Ajgubi count parity); Pro
buys no search/match advantage. **Perplexity R203 referral**: consent
+ disclosure panel on `/referral` in 4 languages — sender sends the
invite (e.g. own WhatsApp share link), no address-book import, no
platform messaging to contacts, perk = material connection disclosed,
rewards not live/no amount promised, Ajgubi referral unverified.
**Qwen/ChatGPT mascot**: locked purple/lime chameleon asset-production
spec (12 poses, cutouts, T0–T3 tiers, image budget, no CLS) + identity
voice registers, name owner-open. **Mistral carry**: never guarantor,
absent money/legal/dispute surfaces, append-only ledger 0 variance;
v1.3 aborted/no output, nothing claimed from it. i18n parity 803 keys
× bn/en/hi/ne. Self-test 3ab block. No new Firestore collections, no
rules redeploy. Preview GO / Bounded Sandbox Pilot CONDITIONAL /
RealMoney STRICT NO-GO; all rails displayed fencing only,
displayed ≠ enabled; hi/ne enabled; owner-open rates/advance/contact/
mascot name/domain/legal/referral reward.

## Iteration 27 (live)

Header FOUC/zoom/hamburger + campaign sample-funded fencing
(`src/lib/ops27.ts` + `src/components/ops27.tsx`, admin-wired).
**FOUC**: pre-paint inline script reads saved `bhuiyan-lang`, sets html
lang + `lang-pending` (header/main/footer visibility-hidden, space
reserved, no CLS) until LangProvider applies the saved language —
no English flash, no clipped header swapping width; 1.2s safety
timeout reveals regardless. **Zoom/widths bn/en/hi/ne**: all 10 nav
items visible desktop 1920/1600/1366 (compact gap/font 1241–1500,
user name hides before nav clips); zoom shrinks CSS width into the
1240px hamburger instead of clipping; hamburger 44px, localised Menu
label, closes on route change/Escape/resize, mobile aria-current +
44px rows, Login/Get Started/language inside menu. **Wordmark**:
design sample pending owner choice — plain one-word Bhuiyan text +
locked purple/lime chameleon stay, no new logo design locked.
**Perplexity campaign fencing**: demo/sample campaigns never say
"Advance held by platform" or bare "Fully Funded" — card + detail
show "Sample: funded preview — no money held" (bn/en/hi/ne,
amber/grey), sample budget/slots/applied carry a sample-values note,
funded-only filter labelled as including sample-funded previews.
Duck search/profile/campaign/header acceptance carried. i18n parity
813 keys × bn/en/hi/ne. Self-test 3ac block. No new Firestore
collections, no rules redeploy. Preview GO / Bounded Sandbox Pilot
CONDITIONAL / RealMoney STRICT NO-GO; all rails displayed fencing
only, displayed ≠ enabled; hi/ne enabled; owner-open
rates/advance/contact/mascot name/domain/legal/wordmark.

## Iteration 28 (live)

Language completeness + accessibility + order room + mobile shell
(`src/lib/ops28.ts` + `src/components/ops28.tsx`, admin-wired).
**Duck language completeness**: hard-coded English chrome (language
selector, save/unsave creator, cookie settings, About/Contact/Refund/
Creator Rules footer, dashboard mobile nav, order progress/live-link/
star-rating labels) now reads bn/en/hi/ne strings — no mixed-English
chrome; saved language still pre-paint, no wrong-language flash.
**Qwen localization QA**: parity rechecked, long bn/hi/ne labels wrap
in 44px rows; native hi/ne proofreading stays owner-open, machine
strings never claimed final. **Duck accessibility**: heart save 44px,
bottom-nav 48px rows with aria-current, order steps aria-current step,
labelled star radiogroup, decorative mascot alt, reduced-motion.
**Perplexity order room**: final quote confirmed before deposit,
advance held until approval/dispute decision, Funded→Released steps +
timeline, both sides same numbers, live-link proof. **ChatGPT mobile
shell**: bottom nav Home/Campaigns/Mascot AI/Analytics/Profile,
safe-area, content clear of bar; header hamburger under 1240px.
**Wordmark**: design sample pending owner choice — plain Bhuiyan +
locked purple/lime chameleon stay, no logo sample locked. i18n parity
828 keys × bn/en/hi/ne. Self-test 3ad block. No new Firestore
collections, no rules redeploy. Preview GO / Bounded Sandbox Pilot
CONDITIONAL / RealMoney STRICT NO-GO; all rails displayed fencing
only, displayed ≠ enabled; hi/ne enabled; owner-open
rates/advance/contact/mascot name/domain/legal/wordmark.

## Iteration 29 (live)

Duck checkout audit + Qwen glossary (`src/lib/ops29.ts` +
`src/components/ops29.tsx`, admin-wired; glossary public at checkout).
**Checkout**: advance 25/50/100 consequences before confirmation —
pay-now + remaining-after-approval/dispute-decision + refund-by-stage
update live (aria-live) in bn/en/hi/ne; demo banner (no real payment/
funding/refund), demo creator not orderable; fee/VAT/held/refund/dispute
wording consistent checkout/order-room/support, held never escrow/
guarantee; Binance/OKX/UPI/manual displayed, never enabled without
approval evidence; save failure role=alert + retry + no-payment line.
**Qwen glossary**: canonical advance/held/counted-views/dispute/
refund-by-stage terms 4-lang at checkout, banned substitutions
(escrow/guaranteed/final-rate) guarded; hi/ne native proofreading
owner-open. **Wordmark**: design sample pending owner choice — plain
Bhuiyan + locked purple/lime chameleon stay, no logo sample locked.
i18n parity 845 keys × bn/en/hi/ne. Self-test 3ae block. No new
Firestore collections, no rules redeploy. Preview GO / Bounded Sandbox
Pilot CONDITIONAL / RealMoney STRICT NO-GO; all rails displayed fencing
only, displayed ≠ enabled; hi/ne enabled; owner-open
rates/advance/contact/mascot name/domain/legal/wordmark.

## Iteration 30 (live)

Duck dashboard/trust/SEO audits + ChatGPT onboarding
(`src/lib/ops30.ts` + `src/components/ops30.tsx`, admin-wired;
onboarding checklist public at `/get-started`, policy panel at
`/trust`). **Dashboard**: demo/live distinguishable on every surface,
earnings/balances/payouts/orders/clawbacks labelled with provenance,
next steps per item, masked saved methods, demo-labelled CSV, no
invented balances on error. **Trust/legal**: every policy states
scope/version/effective date, responsible entity owner-open and never
invented, consent unbundled, refund/dispute/appeal/IP/tax wording
matches flows + glossary, held never escrow/guarantee. **SEO**:
every sitemap URL resolves to its intended page, demo excluded +
noindex, signup indexation explicit, hreflang equivalent content,
canonical/meta/structured only what pages show, real 404 unknown
slugs. **Onboarding**: role first, one resumable next step per role,
Mascot AI coach step one dismissible, language persists, demo
labelled, no card/payment/rate promised. **Wordmark**: design sample
pending owner choice — plain Bhuiyan + locked purple/lime chameleon
stay, no logo sample locked. i18n parity 864 keys × bn/en/hi/ne.
Self-test 3af block. No new Firestore collections, no rules
redeploy. Preview GO / Bounded Sandbox Pilot CONDITIONAL /
RealMoney STRICT NO-GO; all rails displayed fencing only,
displayed ≠ enabled; hi/ne enabled; owner-open
rates/advance/contact/mascot name/domain/legal/wordmark.

## Iteration 31 (live)

Wordmark v4 applied (owner-approved for now 2026-12-14, change later
if disliked): clean vector SVG in header/footer — purple/lime
gradient, all letters B-h-u-i-y-a-n, lime spiral i-dot, lime play
circle inside the a, locked purple/lime chameleon beside it;
favicon/apple/OG/manifest icon follow the same mark; header one
line, hamburger below 1240px. Mistral v1.3 campaign lifecycle
(`src/lib/ops31.ts` + `src/components/ops31.tsx`, admin-wired,
budget explainer public at `/campaigns`): dual budget total +
per-creator, aggregate = sum of suborders, plain eligibility
reasons, no urgency/countdown, sample fencing, mascot absent
funding. Qwen Cycle9R1 entry/localization first-paint; Duck v26
demo/no-money/metric provenance P0. i18n parity 872 keys ×
bn/en/hi/ne. Self-test 3ag block. No new Firestore collections,
no rules redeploy. Preview GO / Bounded Sandbox Pilot CONDITIONAL
/ RealMoney STRICT NO-GO; all rails displayed fencing only,
displayed ≠ enabled; hi/ne enabled; owner-open
rates/advance/contact/mascot name/domain/legal.

## Iteration 32 (live)

Duck campaign dual-budget/apply-eligibility/selection audits +
ChatGPT UIUX-180 wordmark boundaries + Qwen readability + Mistral
v1.4 selection fairness (`src/lib/ops32.ts` +
`src/components/ops32.tsx`, admin-wired, apply/selection explainer
public at `/campaigns`): total + per-creator + creators-needed
together with remainder stated, apply state known before tap with
one plain next step, selection never first-come or paid placement,
sample fencing through apply/selection; wordmark v4 (provisional)
identity only — never trust/verification/payment seal, play circle
never a fake player control; short money sentences, glossary terms
reused, hi/ne proofreading owner-open; blank-render guard safety
timeout shortened 1200ms to 600ms with next-frame reveal kept (no
English flash, no header clip). i18n parity 882 keys × bn/en/hi/ne.
Self-test 3ah block. No new Firestore collections, no rules
redeploy. Preview GO / Bounded Sandbox Pilot CONDITIONAL /
RealMoney STRICT NO-GO; all rails displayed fencing only,
displayed ≠ enabled; hi/ne enabled; owner-open
rates/advance/contact/mascot name/domain/legal.

## Iteration 33

Duck funding/order audits + ChatGPT UIUX-181 app icon + Qwen
money-copy QA + Mistral v1.5 funding ledger (`src/lib/ops33.ts` +
`src/components/ops33.tsx`, admin-wired, funding/order explainer
public at `/campaigns`): funded state always qualified (sample
preview / advance held preview / fully funded, never bare Fully
Funded, sample never real money), final quote before deposit with
same numbers both sides, advance 25/50/100 selectable preview with
consequences (owner-open), rails displayed fencing only
(bKash/Nagad/Rocket/Upay/Bank/Card/Binance/OKX/UPI, displayed !=
enabled, held never escrow/guarantee, mascot absent funding/
checkout); order room one plain state with next actor, live-link +
view-evidence proof (screenshots alone never enough), dispute
freezes release, append-only timeline, demo labelled; app icon
white B on purple gradient with lime play circle moved inside the
maskable safe zone, one family favicon/48/192/512/maskable/apple,
identity only never trust/payment seal, wordmark v4 provisional;
glossary-exact bn/en/hi/ne money copy, banned-promise scan, 44px
wrap, hi/ne proofreading owner-open; ledger aggregate = sum of
suborders, zero variance, append-only idempotent entries, Mascot
AI never guarantor. i18n parity 893 keys × bn/en/hi/ne. Self-test
3ai block. No new Firestore collections, no rules redeploy.
Preview GO / Bounded Sandbox Pilot CONDITIONAL / RealMoney STRICT
NO-GO; hi/ne enabled; owner-open
rates/advance/contact/mascot name/domain/legal.

## Iteration 34 (live)

Duck payout/proof audits + ChatGPT UIUX-182 splash/loading identity
+ Mistral payout/proof ledger (`src/lib/ops34.ts` +
`src/components/ops34.tsx`, admin-wired, payout/proof explainer
public at `/campaigns`): payout states past-tense dated facts, never
instant-arrival promises, same numbers both sides with masked
destination, rails displayed fencing only
(bKash/Nagad/Rocket/Upay/Bank/Card/Binance/OKX/UPI, displayed !=
enabled), demo earnings never pay out, mascot absent payout;
counted views glossary-exact with source/window/checkpoint evidence,
screenshots alone never enough, invalid/paid/bot exclusion with
plain appealable reason, proof states plain; splash/loading
provisional v4 identity only on white ground, labelled status,
reserved space, saved language first paint, reduced-motion, no
artificial delay/countdown/fake player; ledger append-only
idempotent, proof+money zero variance, dispute freezes both,
Mascot AI never verifier/guarantor. i18n parity 903 keys x
bn/en/hi/ne. Self-test 3aj block. No new Firestore collections, no
rules redeploy. Preview GO / Bounded Sandbox Pilot CONDITIONAL /
RealMoney STRICT NO-GO; hi/ne enabled; owner-open
rates/advance/contact/mascot name/domain/legal.

## Iteration 35 (live)

Duck dispute audit + ChatGPT UIUX-183 favicon/social-share identity
+ Mistral v1.5/v1.6 verification/KYC-for-payout/Pro
(`src/lib/ops35.ts` + `src/components/ops35.tsx`, admin-wired,
dispute explainer public at `/campaigns`): dispute one plain state
with next actor, same amount/proof/timeline both sides, freeze
that order only, evidence live link + checkpoint views, decision
plain reason + appeal window, no outcome/refund-date prediction,
mascot absent dispute; one provisional v4 mark family favicon/
app-icon/maskable/apple/share-image identity only, share preview
never proof, no sample metrics or invented counts, play circle
never fake player; verification/completion/visibility three
separate states, badge = identity + channel ownership only,
payout name-match to-be-confirmed never shown passed, Pro earned
never buys search/selection, append-only decisions, Mascot AI
never verifies. i18n parity 912 keys x bn/en/hi/ne. Self-test
3ak block. No new Firestore collections, no rules redeploy.
Preview GO / Bounded Sandbox Pilot CONDITIONAL / RealMoney
STRICT NO-GO; hi/ne enabled; owner-open
rates/advance/contact/mascot name/domain/legal.

## Iteration 36 (live)

Duck verification audit + ChatGPT UIUX-184 brand-asset governance /
UIUX-185 mascot pose-state + Mistral v1.7 trust/legal
(`src/lib/ops36.ts` + `src/components/ops36.tsx`, admin-wired,
verification explainer public at `/campaigns`): badge states checked
vs not checked, scope, method, issue/expiry/recheck, never
endorsement or genuine-audience guarantee, distinct identity/age/
ownership/metric checks, demo no documents/no badge, Pro never buys
verification, correction/appeal plain; provisional v4 assets
versioned identity only with plain fallback, 12-pose mascot one pose
one state absent money/legal/dispute surfaces; every trust claim
cites Trust Centre/registry, legal draft-labelled not binding,
untranslated legal never current, Mascot AI cites or escalates.
i18n parity 921 keys x bn/en/hi/ne. Self-test 3al block. No new
Firestore collections, no rules redeploy. Preview GO / Bounded
Sandbox Pilot CONDITIONAL / RealMoney STRICT NO-GO; rails displayed
fencing only; hi/ne enabled; owner-open
rates/advance/contact/mascot name/domain/legal.

## Iteration 37 (live)

Duck notifications + support + Mascot AI audits + ChatGPT UIUX-186
identity owner-review pack (`src/lib/ops37.ts` +
`src/components/ops37.tsx`, admin-wired, notifications explainer
public at `/campaigns`): every notification event maps trigger to
recipient to classification to channel to template, essential and
marketing separate, payout notices never claim money sent/held/
released while payments are not enabled, quiet hours/timezone/digest
preferences, privacy-safe previews, stable event-id dedupe; support
six plain categories, no unsupported hours/SLA/resolution promise,
status + next step, reopen/appeal/escalation defined; Mascot AI
clearly automated, no credentials, no payment/payout/verification/
dispute decision, grounded cited answers, chips route to help/intake
only. Mistral v1.8 prompt submitted but account limit exhausted
(~3h unlock) — nothing fabricated in its place.
i18n parity 930 keys x bn/en/hi/ne. Self-test 3am block. No new
Firestore collections, no rules redeploy. Preview GO / Bounded
Sandbox Pilot CONDITIONAL / RealMoney STRICT NO-GO; rails displayed
fencing only; hi/ne enabled; owner-open
rates/advance/contact/mascot name/domain/legal.

## Iteration 38 (live)

Duck admin + security audits + ChatGPT UIUX-187 provisional identity
boundary + Perplexity Round 207 creator/brand dashboard home
(`src/lib/ops38.ts` + `src/components/ops38.tsx`, admin-wired,
security explainer public at `/campaigns`): synthetic segregated
demo records, least-privilege task roles, sensitive queues
restricted, maker-checker with distinct reviewer and never
self-approval, full audit actor/action/time/reference/before-after,
unconfirmed priority/owner/SLA marked unset; secure sign-in,
privileged MFA, session expiry/revocation, non-enumerating recovery,
minimised restricted contact/identity/attachments/secrets/logs,
uploads constrained/scanned, no secrets in logs/analytics, incident
owner before launch; dashboard one plain next step, sample/demo
never real balances, numbers keep provenance. Perplexity Round 208
running, Mistral v1.8 still on message limit — nothing fabricated.
i18n parity 939 keys x bn/en/hi/ne. Self-test 3an block. No new
Firestore collections, no rules redeploy. Preview GO / Bounded
Sandbox Pilot CONDITIONAL / RealMoney STRICT NO-GO; rails displayed
fencing only; hi/ne enabled; owner-open
rates/advance/contact/mascot name/domain/legal.

## Iteration 39 (live)

Duck Pro/pricing/calculator/search audits + ChatGPT UIUX-188/189/190
+ Perplexity Rounds 209/210 + Z.ai Spec v17 (`src/lib/ops39.ts` +
`src/components/ops39.tsx`, admin-wired, pricing explainer public at
`/campaigns`): Pro never buys rank/match/selection/verification,
999/year preview only, 5% fee illustrative, calculator estimate with
assumptions, fair ranking no paid placement. Copilot permanently
dropped by Toufiq 2026-12-14. i18n parity 948 keys x bn/en/hi/ne.
Self-test 3ao block. No new Firestore collections, no rules redeploy.
Preview GO / Bounded Sandbox Pilot CONDITIONAL / RealMoney STRICT
NO-GO; rails displayed fencing only; hi/ne enabled; owner-open
rates/advance/contact/mascot name/domain/legal.

## Iteration 40 (live)

Duck creator profile / campaign builder / onboarding / mobile audits
+ ChatGPT UIUX-191/192 + Perplexity Rounds 211/212
(`src/lib/ops40.ts` + `src/components/ops40.tsx`, admin-wired,
creator explainer public at `/campaigns`): unconfirmed never verified,
metrics source/as-of, combined followers aggregate, plain campaign
brief with separate budget/rate/cap/advance, minimal resumable
onboarding with optional marketing off by default, mobile fits every
width no clipping. Copilot permanently dropped, never counted.
i18n parity 957 keys x bn/en/hi/ne. Self-test 3ap block. No new
Firestore collections, no rules redeploy. Preview GO / Bounded
Sandbox Pilot CONDITIONAL / RealMoney STRICT NO-GO; rails displayed
fencing only; hi/ne enabled; owner-open
rates/advance/contact/mascot name/domain/legal.

## Iteration 41 (live)

Duck data-rights / account-settings audits + ChatGPT UIUX-193 auth
entry + Perplexity Round 213 spacing/layout + Poe P0 checklist
(`src/lib/ops41.ts` + `src/components/ops41.tsx`, admin-wired,
data-rights explainer public at `/campaigns`): access/correction/
export/deletion/marketing-objection routes with receipt/status/result,
closure vs deletion effects before confirm, retained categories
explained, appeal; settings user-controlled, roles change without
data loss, masked payout methods, sessions sign-out, never paid gate;
auth entry options open, mascot restrained never implying security or
asking secrets; spacing provisional, rails neutral strip; Poe
uncertainty flagged, nothing locks rate/advance/contact/legal.
Copilot permanently dropped, never counted. i18n parity 968 keys x
bn/en/hi/ne. Self-test 3aq block. No new Firestore collections, no
rules redeploy. Preview GO / Bounded Sandbox Pilot CONDITIONAL /
RealMoney STRICT NO-GO; rails displayed fencing only; hi/ne enabled;
owner-open rates/advance/contact/mascot name/domain/legal.

## Iteration 42 (live)

Duck dashboard / order-room audits + ChatGPT UIUX-194/195 public
browse + Perplexity Round 214 motion + Arena gap analysis
(`src/lib/ops42.ts` + `src/components/ops42.tsx`, admin-wired,
dashboard explainer public at `/campaigns`): role overviews
permission-relevant, next action actor/deadline/timezone no false
urgency, demo labelled separate, estimates never guaranteed;
order-room ledger/timeline append-only, same numbers both sides,
proof live link + checkpoint views, screenshot alone never enough;
public browse options open, mascot never endorses; motion
provisional, rails static neutral strip; Arena P0 gaps recorded
with its own unverified limits, nothing locks rate/advance/
contact/legal. Copilot permanently dropped, never counted.
i18n parity 978 keys x bn/en/hi/ne. Self-test 3ar block. No new
Firestore collections, no rules redeploy. Preview GO / Bounded
Sandbox Pilot CONDITIONAL / RealMoney STRICT NO-GO; rails displayed
fencing only; hi/ne enabled; owner-open
rates/advance/contact/mascot name/domain/legal.

## Iteration 43 (live)

Duck checkout audit + ChatGPT UIUX-196 + Perplexity Round 215 +
Arena round 2 (`src/lib/ops43.ts` + `src/components/ops43.tsx`,
admin-wired, checkout explainer public at `/campaigns`): full price
with currency/unit/fee/tax before confirm, illustrative or
to-confirm never silently zero, demo takes no real payment/funding/
refund; advance 25/50/100 selectable previews with consequences
first, final percentage owner-open, held never escrow/guaranteed;
rails displayed equal, displayed is not enabled, nothing moves
money. UIUX-196 and Round 215 recorded provisional spec only, no
fabricated titles/findings; Arena proposals stay proposals, counsel
pending. Copilot permanently dropped, never counted.
i18n parity 988 keys x bn/en/hi/ne. Self-test 3as block. No new
Firestore collections, no rules redeploy. Preview GO / Bounded
Sandbox Pilot CONDITIONAL / RealMoney STRICT NO-GO; rails displayed
fencing only; hi/ne enabled; owner-open
rates/advance/contact/mascot name/domain/legal.

## Iteration 44 (live)

Duck payout / dispute / verification audits + ChatGPT UIUX-197 +
Perplexity Round 216 + Arena round 3 (`src/lib/ops44.ts` +
`src/components/ops44.tsx`, admin-wired, payout explainer public at
`/campaigns`): payout states separate, estimates never guaranteed
or withdrawable, destinations masked, rails displayed only;
dispute freezes that order only, evidence preserved, proof live
link + checkpoint views, Mascot AI never decides, human appeal;
identity/ownership/payout claims separate, badge states exactly
what was checked, verification never sold, Pro never buys it.
UIUX-197, Round 216 and Arena round 3 recorded provisional spec
only, no fabricated titles/findings, counsel pending. Copilot
permanently dropped, never counted. i18n parity 998 keys x
bn/en/hi/ne. Self-test 3at block. No new Firestore collections, no
rules redeploy. Preview GO / Bounded Sandbox Pilot CONDITIONAL /
RealMoney STRICT NO-GO; rails displayed fencing only; hi/ne enabled;
owner-open rates/advance/contact/mascot name/domain/legal.

## Iteration 45 (live)

Duck notifications / support / admin / security audits + ChatGPT
UIUX-198 + Perplexity Round 217 + Z.ai Spec v19
(`src/lib/ops45.ts` + `src/components/ops45.tsx`, admin-wired,
notifications explainer public at `/campaigns`): notifications
state the true event only, essential separate from marketing,
sensitive details off lock screens; Help before ticket, support
never asks secrets, cases trackable with reopen window; admin
queues distinct, least-privilege, maker-checker, audit-logged,
MFA, controls never imply escrow or an operational rail.
UIUX-198, Round 217 and Spec v19 recorded provisional spec only,
no fabricated titles/findings. Copilot permanently dropped, never
counted. i18n parity 1008 keys x bn/en/hi/ne. Self-test 3au block.
No new Firestore collections, no rules redeploy. Preview GO /
Bounded Sandbox Pilot CONDITIONAL / RealMoney STRICT NO-GO; rails
displayed fencing only; hi/ne enabled; owner-open
rates/advance/contact/mascot name/domain/legal.

## Iteration 46 (live)

Duck privacy / analytics audits + ChatGPT UIUX-199 + Perplexity
Round 218 + Arena round 4 (`src/lib/ops46.ts` +
`src/components/ops46.tsx`, admin-wired, privacy explainer public
at `/campaigns`): data map separates public from private, sensitive
data out of public pages and analytics, optional consent never a
condition for verification or support; analytics events labelled
real or demo, payout-screen views never claim money moved, metrics
carry unit/window/source/as-of. UIUX-199, Round 218 and Arena
round 4 recorded provisional spec only; Arena categories-not-brands
and Hindi/Nepali-gated suggestions not adopted, named rails stay
displayed, bn/en/hi/ne enabled. Copilot permanently dropped,
never counted. i18n parity 1011 keys x bn/en/hi/ne. Self-test 3av
block. No new Firestore collections, no rules redeploy. Preview
GO / Bounded Sandbox Pilot CONDITIONAL / RealMoney STRICT NO-GO;
rails displayed fencing only; owner-open
rates/advance/contact/mascot name/domain/legal.

## Iteration 47 (live)

Duck referral / Pro / pricing / calculator audits + ChatGPT
UIUX-200/201 + Perplexity Rounds 219/220 + Arena round 5 +
Teamily round 1 (`src/lib/ops47.ts` + `src/components/ops47.tsx`,
admin-wired, referral explainer public at `/campaigns`): referral
amounts illustrative and not payable, attribution fixed before
signup, fraud flags human-reviewed; Pro never buys ranking,
matching, selection or verification, badge is subscription status
only; per-million pricing and calculator outputs are labelled
estimates, never quotes or earnings, held never escrow. Duck
search audit requested, not yet returned, no finding recorded.
UIUX-200/201, Rounds 219/220, Arena round 5 and Teamily round 1
recorded provisional spec only, no name selected or cleared,
categories-not-brands and Hindi/Nepali-gated suggestions not
adopted, named rails stay displayed, bn/en/hi/ne enabled.
Copilot permanently dropped, never counted. i18n parity 1021 keys
x bn/en/hi/ne. Self-test 3aw block. No new Firestore collections,
no rules redeploy. Preview GO / Bounded Sandbox Pilot
CONDITIONAL / RealMoney STRICT NO-GO; rails displayed fencing
only; owner-open rates/advance/contact/mascot name/domain/legal.

## Iteration 48 (live)

NEW OWNER FOCUS (Toufiq 2026-12-14): strong, simple, beautiful,
app-like — Ajgubi pattern and same work, calm and easy, native
phone-app quality. Duck new-focus blueprint (`src/lib/ops48.ts`).
Visible simplification: calm home with one primary action (search),
one quiet secondary link, small mascot, no stats wall; nav five
primary + More (nothing removed, mobile/footer keep all routes);
category chips, three creators, three campaigns, duplicate
trust/testimonial clutter removed; creator cards essentials only;
white app bottom navigation on phones (Home/Creators/Campaigns/
Profile, safe-area), slim announcement banner. i18n parity 1025
keys x bn/en/hi/ne. Self-test 3ax block. No new Firestore
collections, no rules redeploy. Preview GO / Bounded Sandbox Pilot
CONDITIONAL / RealMoney STRICT NO-GO; rails displayed fencing only;
bn/en/hi/ne enabled; owner-open rates/advance/contact/mascot
name/domain/legal. Copilot permanently dropped, never counted.

## Iteration 49 (live)

Owner focus continued — strong, simple, beautiful, app-like on the
main screens (`src/lib/ops49.ts`, Duck screens input: search,
creator profile, campaign builder, onboarding, dashboard). Visible
simplification, nothing removed: creators/campaigns lists first with
one-tap category chips, all 17 campaign guides + ranking notes folded
below the list; creator profile calm (who, numbers, packages, one
order action; trust/rights/proof/report under More details; Message/
Negotiate buttons removed — Mascot AI replaces Messages); dashboard
home leads with Your next step + quick actions before KPIs; signup
platform links optional and folded, rails line honest (display only
in preview). Slim page hero, white fold cards, 44px+ chips, sticky
order card above phone bottom nav. i18n parity 1031 keys x
bn/en/hi/ne. Self-test 3ay block. No new Firestore collections, no
rules redeploy. Preview GO / Bounded Sandbox Pilot CONDITIONAL /
RealMoney STRICT NO-GO; rails displayed fencing only; bn/en/hi/ne
enabled; owner-open rates/advance/contact/mascot name/domain/legal.
Copilot permanently dropped, never counted.

## Iteration 50 (live)

Owner focus continued — strong, simple, beautiful, app-like
(`src/lib/ops50.ts`; inputs Duck migration/prototype, Teamily
round 5, ChatGPT UIUX-205, Perplexity Round 225, recorded
provisional spec only, owner options blank). Visible simplification,
nothing removed: campaign detail calm (budget, per-creator, slots,
brief, eligibility, apply first; lifecycle/rights/proof/report
folded); order room one timeline, proof and actions first, secondary
panels folded, Message button removed (Mascot AI replaces Messages);
create campaign now 3 steps (basics & budget, brief, review) with
brand gate folded; help search + one-tap topic chips, payment routes
folded; pricing plans + calculator first, policy panels folded;
footer three calm columns with extra links folded. i18n parity 1037
keys x bn/en/hi/ne. Self-test 3az block. No new Firestore
collections, no rules redeploy. Preview GO / Bounded Sandbox Pilot
CONDITIONAL / RealMoney STRICT NO-GO; rails displayed fencing only;
bn/en/hi/ne enabled; owner-open rates/advance/contact/mascot
name/domain/legal. Copilot permanently dropped, never counted.

## Iteration 51 (live)

Owner focus continued — strong, simple, beautiful, app-like
(`src/lib/ops51.ts`; inputs Duck home/search/profile, Arena round 8,
Teamily round 6, ChatGPT UIUX-206, Perplexity Round 226, recorded
provisional spec only, owner options blank). Visible simplification,
nothing removed: home one search + popular one-tap chips, short
section heads, calm cards (pricing/calculator/FAQ stay); search
sticky pill bar, category chips, guides folded below results;
profile who/numbers/packages/order first, reviews folded; Mascot AI
four question chips first, more folded, pill composer, human
escalation visible; login one calm card with small mascot,
get-started brand/creator/login one tap with checklist/rails folded.
i18n parity 1043 keys x bn/en/hi/ne. Self-test 3ba block. No new
Firestore collections, no rules redeploy. Preview GO / Bounded
Sandbox Pilot CONDITIONAL / RealMoney STRICT NO-GO; rails displayed
fencing only; bn/en/hi/ne enabled; owner-open
rates/advance/contact/mascot name/domain/legal. Copilot permanently
dropped, never counted.

## Iteration 52 (live)

Owner priority order 2026-12-14 15:43 applied site-wide: language
display order is English, Bangla, Hindi, Nepali everywhere (header
and mobile selectors, dashboard settings, signup language chips,
blog/help/contact/about/accessibility lists, hreflang and sitemap
order) — was Bangla first; all four languages stay enabled, default
and saved choice unchanged. Visible simplification continued
(`src/lib/ops52.ts`; inputs Duck campaign flow, Arena round 9,
Teamily round 7, ChatGPT UIUX-207, Perplexity Round 227, recorded
provisional spec only, owner options blank): categories calm with
trending creators folded below, settings language first with big
pills in owner order. Nothing removed. i18n parity 1049 keys x
en/bn/hi/ne. Self-test 3bb block. No new Firestore collections, no
rules redeploy. Preview GO / Bounded Sandbox Pilot CONDITIONAL /
RealMoney STRICT NO-GO; rails displayed fencing only; en/bn/hi/ne
enabled; owner-open rates/advance/contact/mascot name/domain/legal.
Copilot permanently dropped, never counted.

## Iteration 53 (live)

Language order English, Bangla, Hindi, Nepali locked everywhere
(owner 2026-12-14 15:43), manifest lang now en. Visible
simplification (`src/lib/ops53.ts`; inputs Duck onboarding/home/
search/profile/campaign, Arena round 10, Teamily rounds 9-10,
ChatGPT UIUX-208/209/210, Perplexity Rounds 228/229/230, recorded
provisional spec only, owner options blank): get-started is now a
3-screen onboarding (language pills in owner order, role, goal —
one choice per screen, skip/login anytime, checklist and rails
folded below); dashboard opens as Work (needs action / active /
done chips) with KPI wall and analytics folded under More details;
creators and campaigns share a Creators/Campaigns search toggle
that keeps the typed query when switching. Nothing removed.
i18n parity 1068 keys x en/bn/hi/ne. Self-test iteration-53 block.
No new Firestore collections, no rules redeploy. Preview GO /
Bounded Sandbox Pilot CONDITIONAL / RealMoney STRICT NO-GO; rails
displayed fencing only; en/bn/hi/ne enabled; owner-open
rates/advance/contact/mascot name/domain/legal. Copilot permanently
dropped, never counted.

## Iteration 54 (live)

Language order English, Bangla, Hindi, Nepali locked everywhere
(owner 2026-12-14 15:43), now also visible on the home first
screen. Visible simplification (`src/lib/ops54.ts`; inputs Duck
work/you/mascot/visual, Arena round 10, Teamily round 11, ChatGPT
UIUX-211, Perplexity Round 231, recorded provisional spec only,
owner options blank): home first screen app-like — one question,
search, two big actions (Find creators / Start a campaign),
language line, small mascot below; one visual token system
(canvas/surface/radius/spacing/soft shadow, 44px touch, visible
focus) across cards, buttons, inputs and chips; Mascot AI chips
follow the screen (Work next step, Your profile, Compare
creators), 4 chips with the rest folded, average views never a
guarantee. Nothing removed. i18n parity 1077 keys x en/bn/hi/ne.
Self-test iteration-54 block. No new Firestore collections, no
rules redeploy. Preview GO / Bounded Sandbox Pilot CONDITIONAL /
RealMoney STRICT NO-GO; rails displayed fencing only; en/bn/hi/ne
enabled; owner-open rates/advance/contact/mascot name/domain/legal.
Copilot permanently dropped, never counted.

## Iteration 55 (live)

Language order English, Bangla, Hindi, Nepali locked everywhere
(owner 2026-12-14 15:43). Visible simplification
(`src/lib/ops55.ts`; inputs Duck migration/prototype, Arena round
11, Teamily round 12, ChatGPT UIUX-212/213, Perplexity Round 232,
recorded provisional spec only, owner options blank): creator cards
lead with the rate amount (taka per 1M views estimate, package-from
second), campaign cards lead with total budget, budget per creator
and slots left, search pages carry a calm rate note (average views
an estimate, not a guarantee), profile order card shows the selected
package amount big with per-1M estimate, Work adds a calm You list
(profile, language in owner order, notifications, saved, help), and
Mascot AI chips follow search/campaign screens (rate, apply).
Nothing removed. i18n parity 1087 keys x en/bn/hi/ne. Self-test
iteration-55 block. No new Firestore collections, no rules redeploy.
Preview GO / Bounded Sandbox Pilot CONDITIONAL / RealMoney STRICT
NO-GO; rails displayed fencing only; en/bn/hi/ne enabled; owner-open
rates/advance/contact/mascot name/domain/legal. Copilot permanently
dropped, never counted.

## Iteration 56 (live)

Language order English, Bangla, Hindi, Nepali locked everywhere
(owner 2026-12-14 15:43). Visible simplification
(`src/lib/ops56.ts`; inputs Duck blueprint/owner/inventory, Arena
round 12, Teamily round 14, ChatGPT UIUX-214/215, Perplexity
Rounds 233/234, recorded provisional spec only, owner options
blank): home first screen shows the whole job in 3 calm steps
(find, agree terms, proof and counted views), create campaign
opens with one calm line (3 steps, draft auto-saves, nothing
charged in preview), profile order card adds one trust line
(terms before work, proof before release), and Mascot AI chips
follow home and create screens (how it works, create help).
Nothing removed. i18n parity 1101 keys x en/bn/hi/ne. Self-test
iteration-56 block. No new Firestore collections, no rules
redeploy. Preview GO / Bounded Sandbox Pilot CONDITIONAL /
RealMoney STRICT NO-GO; rails displayed fencing only; en/bn/hi/ne
enabled; owner-open rates/advance/contact/mascot name/domain/legal.
Copilot permanently dropped, never counted.

Owner update 2026-12-14 16:15 (same iteration): AI/mascot name
LOCKED **Iftopia** (ইপটোপিয়া) — visible naming renamed in nav/
menu/chat header/Ask pill, concept unchanged (replaces Messages).
3D-feel depth added (Mino lesson, no Three.js): soft glow +
contact shadow + gentle float on the mascot, AI pill beside the
name, hover lift on home cards.

Owner bug fix 2026-12-14 16:18 (same iteration): login/signup/
Google/demo with generic next ("/", empty, /login, /signup,
/get-started) now land on /dashboard (Work); only meaningful
deep links are preserved. Logged-in home shows a personalized
Your Work continue card first, before the guest hero.

## Iteration 57 (live)

AI name LOCKED **Iftopia** (ইপটোপিয়া, owner 2026-12-14 16:15).
Language order English, Bangla, Hindi, Nepali locked everywhere.
Visible simplification (`src/lib/ops57.ts`; inputs Duck
Iftopia/trust/cold, Arena round 12, Teamily rounds 15-16, ChatGPT
UIUX-216/217, Perplexity Rounds 235/236, recorded provisional spec
only, owner options blank): logged-in home is a Work home (Your
Work card plus Needs action / Active / Find tiles first, guest hero
below), Iftopia 3D-feel stage (glow, contact shadow, name plate
with AI pill, gentle hover tilt, no Three.js), home trust line
(demo labelled, identity checked = identity only, average views an
estimate), Iftopia home chip asks demo vs real. Nothing removed.
i18n parity 1109 keys x en/bn/hi/ne. Self-test iteration-57 block.
No new Firestore collections, no rules redeploy. Preview GO /
Bounded Sandbox Pilot CONDITIONAL / RealMoney STRICT NO-GO; rails
displayed fencing only; en/bn/hi/ne enabled; owner-open
rates/advance/contact/domain/legal. Copilot permanently dropped,
never counted.

## Iteration 58 (live)

Owner direction: complete web marketplace + dedicated Android app
(Expo cross-platform, NOT a WebView wrapper), same Firebase
backend/auth/accounts. Web prepared: platform-agnostic shared core
`src/lib/shared.ts` (tokens, language order English/Bangla/Hindi/
Nepali, tabs web<->Expo, Firebase project, collections, estimate
logic, guardrails) for the Expo app to reuse. Visible: home calm
strip (one account web+app, calm notifications, clear pricing),
Arena-13 views trust line (each platform counts views differently;
platforms can remove views later), Iftopia chip web/app same
account. Inputs Duck notifications/pricing/accessibility, Arena
round 13, Teamily rounds 16-17, ChatGPT UIUX-218, Perplexity
Round 237, provisional spec only. Nothing removed. i18n parity
1121 keys x en/bn/hi/ne. Self-test iteration-58 block. No new
Firestore collections, no rules redeploy. Preview GO / Bounded
Sandbox Pilot CONDITIONAL / RealMoney STRICT NO-GO; rails
displayed fencing only; owner-open rates/advance/contact/domain/
legal. Copilot permanently dropped, never counted.
Owner direct (same iteration): Iftopia chat cleaned Mino-style —
avatar + name + AI pill, warm greeting, max 4 chips, pill composer
Ask Iftopia, clean bubbles, tiny human link; demo threads/
templates/option lists removed from chat + Messages page.

## Iteration 59-61 (live)

59: Mino-clean Iftopia empty state (centred mascot glow+shadow,
name+AI pill, greeting, suggestion rows, pill composer, tiny human
link; option clutter removed). 60: calm trust strip (status,
accessibility, cookie choice, identity-only verification line).
61: home folds the two 3-tile strips (58+60) into ONE calm strip —
How views are checked / Try the calculator / Hire by category —
with one views trust line; status/accessibility/cookie/pricing
links stay in footer/nav. Iftopia default suggestion now asks how
logo proof is checked. Inputs Duck verification/logo/calculator/
category/hire, ChatGPT UIUX-224, Perplexity Round 243, NotebookLM
v0 prototype (teal/amber proposal only, NOT adopted — purple/lime
chameleon exact). Language order English, Bangla, Hindi, Nepali.
Web first, then Expo Android (not WebView), same Firebase/auth.
Rails displayed fencing only; owner-open rates/advance/contact/
domain/legal; RealMoney STRICT NO-GO; Copilot permanently dropped.
Owner 16:54/16:56 addendum: ONLY the dashboard menu label
"Iftopia" (beside Escalate to admin / Profile / Settings) carries
a small blue AI pill on its right (Mino-style) so people understand
it is AI. The Iftopia chat page itself is unchanged.
Owner 17:01: notification bell moved to the top corner of the
header (Ajgubi-style, logged-in/demo); notifications item removed
from the dashboard side menu. No downside notification bar.
Owner 17:03: font switched Plus Jakarta Sans -> Inter (Ajgubi-style
natural, less artificial). Instant click states: sidebar/nav clicked
item turns blue immediately (:active + active route), notification
bell in top corner turns black/dark on click and on its page.
Owner 17:04 (Ajgubi pattern): logged-in name + Creator/Brand card
at sidebar top-left (purple avatar, green dot); no account/logout
in header corner. Top-right: Iftopia mascot + name + small blue AI
pill, language selector (English, Bangla, Hindi, Nepali), bell at
extreme corner (hover lime + black outline, click dark). Sidebar
active item indigo-violet pill, white semibold, chevron, instant.
Owner 17:07: sidebar main group above (Overview, My Packages,
My Orders, Custom Request -> hire-creator, Find Creator); Sign out
separate at the very bottom of the sidebar (Ajgubi-style).

Iteration 62: downside bottom bars removed (dashboard + app);
notification bell extreme top-right corner; Iftopia logo+name+
small blue AI pill visible on mobile; home strip62 proof /
calculator / Your Work. Language English, Bangla, Hindi, Nepali.

Iteration 63: Ajgubi shell polish — clean white Iftopia pill +
solid small blue AI top-right (chat unchanged), bell hover lime
only / click white never black, sidebar inactive light 400 slate
+ active violet, thin gray scrollbar, Sign out with items below
eye-catching (not far pinned), account top-left Creator, Inter,
home strip63 browse/find/proof. Language English, Bangla, Hindi,
Nepali. Inputs Duck/ChatGPT/Perplexity/NotebookLM/v0/Gemini/
Prooflytics. Web first Expo later, rails displayed, no pay.

Iteration 63b: entire home lower sections localized English/Bangla/Hindi/Nepali (categories, featured, how-it-works steps, campaigns, pricing, FAQ, CTA, card labels, demo campaign text).

Owner 17:29: Iftopia pill balanced — small purple/lime chameleon logo left in squircle, name middle, blue AI label at far end.

Iteration 64: hero simplified to one calm strip64 — Find
creators / Start a campaign / Proof plainly — duplicate quick
cards, steps, trust line, language line and strip63 folded from
hero; popular categories localized English/Bangla/Hindi/Nepali.
Iftopia pill balanced owner 17:29 (small chameleon logo left,
name middle, blue AI far end). Chat unchanged, web first Expo
later, rails displayed, no pay.
Panel header balanced: small purple/lime chameleon logo left,
name middle, blue AI far end; duplicate greeting name+AI removed.
/dashboard/iftopia registered (Duck QA 404 fix), localized
subtitle English/Bangla/Hindi/Nepali; header/sidebar Iftopia
links point there, /dashboard/messages kept working.

Iteration 65: hero calmer — note lines merged into one calm65
line (English/Bangla/Hindi/Nepali), mascot smaller, duplicate
categories section folded (popular chips in hero remain).
Strip64 Find/Start/Proof kept. Chat unchanged, web first Expo
later, rails displayed, no pay.

Iteration 66: one calm money section — pricing + calculator
together with calm66 estimate-first line
(English/Bangla/Hindi/Nepali), separate calculator section
and duplicate trust/full-pricing buttons folded (nav/footer
keep them). Strip64 Find/Start/Proof kept. Chat unchanged,
web first Expo later, rails displayed, no pay.

Iteration 67: one calm closing section — FAQ + help + start
together with calm67 questions-first line
(English/Bangla/Hindi/Nepali), separate big CTA section
folded. Strip64 Find/Start/Proof kept. Chat unchanged, web
first Expo later, rails displayed, no pay.

Iteration 68: one calm browse section — featured creators +
campaigns together with calm68 creators-first line
(English/Bangla/Hindi/Nepali), separate campaigns section
and duplicate view-all buttons folded into one link row.
Strip64 Find/Start/Proof kept. Chat unchanged, web first Expo
later, rails displayed, no pay.
Owner restore (Iteration 68): bottom-right floating Iftopia
logo button back — click opens the same overlay panel (not a
full page), top pill kept, no duplicate panel.


## Iteration 80 (live)

Promoter-only public copy sweep: home How-it-works steps now read
Bhuiyan posts / promoters apply (no brand tab copy), pricing card is
Promoter earnings, hero search goes to campaigns, FAQ/footer/search
strings updated in English/Bangla/Hindi/Nepali; signup dead brand
role/branch removed (promoter-only account, plain username status);
campaigns page brand CTA replaced with Join as a promoter; About and
metadata (blog/help/campaigns/login/signup/trust/checkout) promoter-
only; public profile, campaign detail and category empty states use
outline line icons instead of emoji. Dollar-only $, payment six
(bKash/Nagad/Rocket/UPI/Binance/Bank account), language order
English/Bangla/Hindi/Nepali, floating Iftopia, bell panel kept.
Mobile (owner phone check): <=640px Ajgubi phone pattern — header
icon-only Get Help + burger + bell, hero/search stack, cards 1-col,
segmented tabs scroll (Settings tabs 2x2), forms 16px/48px, dashboard
pill nav + 2-col stats, profile/settings min-widths removed, modal/
notification/toast fit 360px, floating Iftopia clear of content,
no horizontal overflow; desktop sizes unchanged.

## Iteration 81 (mobile root fix)

Owner phone screenshot: dashboard content 1344px wide on 360px phone, cards cut at right edge. Root cause: grid items' default min-width:auto let the nowrap pill nav stretch .dash-main. Fixed with min-width:0/max-width:100% + minmax(0,1fr) on dashboard/directory/profile grids, head actions stack full-width, Ajgubi mobile tokens (64px header, 16px padding, card radius20-24, full-width stacked buttons, creator 2-col, auth input56/submit56, 96px floating clearance). Verified headless Chrome overflow audit 360/390/430/768 across 18 pages: no element beyond viewport.

## Iteration 82 (screenshot visual pass)

Headless Chrome screenshots 360/390/430/768/1440 (home, campaigns,
pricing, login, dashboard overview/campaigns/earnings/profile/
settings) vs Ajgubi tokens. Fixed: cookie banner light compact card
(no emoji, no floating-Iftopia overlap), equal language segments,
nav More size match, demo dashboard header hides Log in/Get Started,
profile duplicate title removed, earnings actions one 48px row
(statement export line icon), stat label above value, password eye
inside field (login/signup), Sign out wording, 12px button radius,
20px accent checkboxes. Promoter-only, dollar-only, payment six,
language order English/Bangla/Hindi/Nepali kept.
Owner 21:56: Iftopia item in sidebar ACCOUNT above Profile (mascot + AI pill, opens overlay, floating logo kept, mobile pill included); language selector back to compact dropdown (full names English/Bangla/Hindi/Nepali, white hairline, chevron, selected lime + check), mobile menu same.
Owner 22:04: Portfolio removed from sidebar/mobile pill (route redirects to Profile, work samples stay in Profile); Earnings moved into WORK; no GROWTH section. Final sidebar: Overview; WORK Browse/Applications/Packages/Orders/Earnings; ACCOUNT Iftopia/Profile/Settings; Sign out.
Owner 22:04 dollar-only audit: removed taka word/symbol/BDT/rupee from all user-facing strings + i18n 4 languages (Bangla generic money word replaced), Money prop renamed usd. $ only everywhere.
Owner 22:06 sidebar same-to-same Ajgubi sizes: 350px, profile card radius16 avatar48, group 11.5 uppercase, rows 48px icon22 label16, active violet + white chevron, nav independent scroll thin 8px scrollbar flush right, Sign out fixed below nav. General H1/card/input/button tokens enforced.
Overview deep-size pass: Welcome/buttons same row 48px, mint banner, checklist rows68/circle48/progress6, stats label13.5/number30/tile56, recent+payout empty cards, two pastel opportunity cards, gaps22. Owner reviews Overview before next page.
