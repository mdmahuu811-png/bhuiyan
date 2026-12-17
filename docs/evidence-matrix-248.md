# Evidence / regression matrix — i248 (rounds 296–300, LOCAL only)

Internal record. No push / no Vercel upload until the owner returns and
says upload. Every row carries revision + environment; a local result
never proves live. Unknown/incomplete evidence is never PASS and can
never be averaged into PASS.

## Server-authoritative state (round 297)

Central rule: the server (Firestore rules / admin) owns authoritative
state. Clients may request an action or submit untrusted input; a
client can never declare a protected transition has happened.

| State | Trusted writer | Client may | Direct-write denial | Evidence |
|---|---|---|---|---|
| role (creator/admin) | admin/console | nothing | create creator-only, owner update cannot touch role (i234/i239) | rules guard PASS (local); live rules redeploy NOT RUN |
| verified / verificationStatus | admin | request pending only | self-approve blocked users+creators (i234) | rules guard PASS (local) |
| publicVisible | admin, or owner only when already verified | hide self; publish only if verified | i248: create cannot seed true; unverified owner cannot set true | i248 guard PASS (local) |
| campaign create/status/slots | admin | read public | create/update/delete admin-only (i226); selection transaction i239 | rules guard PASS (local) |
| application status | admin selects; promoter withdraw/reapply | apply (deterministic id), withdraw | self-select blocked; price forced 0 (i248), rate is Iftopia-set | i248 guard PASS (local) |
| order amount/countedViews/paid | admin/ops | proof/revision/dispute request only | promoter field allowlist (i226); terminal order cannot reopen (i248) | i248 guard PASS (local) |
| payout amount/reservation | transaction + admin release | request with idempotency key, integer cents | decimal amount banned, reservation monotonic, methods bKash/Nagad/Binance only (i234/i236/i239); reservation never client-seeded (i248) | rules guard PASS (local); true server balance needs trusted server — OWNER-PENDING, no pay |
| ticket/dispute status | admin | append one own reply / evidence | status admin-only, deterministic dispute id (i234/i239) | rules guard PASS (local) |
| thread participants/messages | participants, append-only | send own message | participants immutable, message update/delete denied (i239) | rules guard PASS (local) |
| saved searches | owner | own CRUD | i248 field allowlist + caps, owner immutable | i248 guard PASS (local) |
| contact/report intake | validated create, admin read | submit capped allowlisted fields | reporter/sender bound to auth or guest (i234/i235) | rules guard PASS (local); per-IP rate limit NOT RUN (needs server) |

All policy choices behind these rows (rates, split, timing, minimum,
fee, destination format) remain OWNER-PENDING — see
`docs/acceptance-fin-246.md` FIN-001…FIN-006. No figure is invented here.

## Regression evidence

| Check | Revision / env | State |
|---|---|---|
| selftest guards i244–i248 | i248-local | PASS when run below |
| `tsc --noEmit` | i248-local | PASS when run below |
| `npm run build` | i248-local | PASS when run below |
| Live build identity `/api/version` | i243-live (last verified) | PASS at i243; i244–i248 NOT RUN live (no upload) |
| Human-eye overall / mobile | i242-live judgement | 90% / 82% held; local changes do not raise it |
| True 320/375/390px device check | — | NOT RUN (cloud window cannot resize) |
| Signed-in dashboard pass | — | NOT RUN (no signed-in cloud session) |
| Firestore rules redeploy in console | server | NOT RUN — required before i226+ rule changes take server effect |
| Unknown-promoter live HTTP status | live | NOT RUN (soft-404 unproven either way) |

Score held: 90% overall / 82% mobile until upload + fresh human-eye
evidence. Splash 4s and home FAQ 2 locks unchanged.
