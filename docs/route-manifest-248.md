# Route / SEO migration manifest — i248 (rounds 296–300, LOCAL only)

Internal record, not public copy. No push / no Vercel upload until the
owner returns and says upload. A proposed target is a candidate, not an
approved redirect; HTTP status stays pending until raw HTTP evidence is
captured on the live build. Local state never proves live.

States: PASS / FAIL (evidence seen), NOT RUN, OWNER-PENDING.
Unknown or incomplete evidence is never PASS.

| Source | Class | Target / behaviour | Sitemap | Robots | Evidence |
|---|---|---|---|---|---|
| `/` `/campaigns` `/categories` `/pricing` `/get-started` `/calculator` `/blog` `/help` `/faq` `/about` `/contact` `/terms` `/privacy` `/refund-policy` `/promoter-rules` `/accessibility` | genuine public | self-canonical, index | in | allow | i240–i246 guards PASS (local) |
| `/blog/[slug]` (real posts) | genuine | self-canonical, real per-post lastmod | in | allow | i237 guard PASS (local) |
| `/help/[slug]` (promoter topics) | genuine | self-canonical | in, brand slug `create-campaign` out | allow | i237 guard PASS (local) |
| `/blog/niches-cheapest-reach` | legacy claim slug | 308 → `/blog/niches-strong-reach` | out | — | i244 redirect in config; live HTTP NOT RUN |
| `/blog/held-payments-explained` | legacy claim slug | 308 → `/blog/pending-to-available-explained` | out | — | i244 redirect in config; live HTTP NOT RUN |
| `/creator-rules` | legacy | 308 → `/promoter-rules` | out | — | i240; live HTTP NOT RUN |
| `/creators` | demo profiles | reachable, labelled sample/demo, never genuine supply | out (i244) | noindex candidate OWNER-PENDING | sitemap guard PASS (local) |
| `/categories/[slug]` | demo counts | reachable | out (i244) | noindex candidate OWNER-PENDING | sitemap guard PASS (local) |
| `/[username]` genuine verified | genuine | promoter profile, public fields only | out | index candidate OWNER-PENDING | NOT RUN signed-in |
| `/[username]` unknown | unknown | "Promoter profile \| Iftopia" title, not-found UI, no slug in title | out | noindex | title guard i244 PASS (local); live HTTP status NOT RUN (soft-404 unproven) |
| `/support` `/admin` `/verify` `/verified` `/premium` `/pro` + every top-level route name | reserved | Page not found, real 404 in middleware | out | disallow where listed | i244/i246 guards PASS (local); live recheck after upload |
| `/signup` `/login` `/forgot-password` | auth | reachable, promoter-only copy | out | disallow signup | i237 guard PASS (local) |
| `/referral` `/view-verification` `/status` `/report` `/claims` `/trust` `/checkout` `/get-sponsor` `/hire-creator` `/work-with-bhuiyan` | utility / legacy brand | promoter-only wording or redirect; never brand funnel | out | noindex/disallow per robots | copy guards i234–i245 PASS (local); final keep/remove OWNER-PENDING |
| `/dashboard/**` | private | auth guard, own data only | out | disallow `/dashboard` | signed-in evidence NOT RUN in cloud browser |
| `/api/version` `/api/img224/[name]` | system | no-store version; cached image, prototype name 404 | out | disallow `/api/` | i234/i235 live proof at i243 |

Rules locked with this manifest:

- Reserved names never resolve as a promoter profile; registry
  precedence beats the dynamic `[username]` route.
- No hreflang while `?lang` is a client preference, not a localised URL.
- Demo/sample supply is never indexed as genuine; sample campaigns
  never show budget/max/slots/deadline or a live Apply.
- Rollback: redirects are config-only and reversible; sitemap entries
  are additive. Stop condition: any live 404/soft-404 regression on a
  genuine route halts further route migration until rechecked.
