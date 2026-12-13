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
