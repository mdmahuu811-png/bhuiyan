# Closure map — rounds 316–320 (i252, LOCAL only, not uploaded)

Source-to-requirement closure. Unknown/incomplete evidence is never PASS.
States: PASS / FAIL / NOT RUN / OWNER-PENDING. Local never proves live.

| Requirement | Source | Local state | Evidence |
|---|---|---|---|
| Account-switch isolation incl. in-flight role fetch | R317 identity proof | Fixed i252: generation guard, role reset on switch/sign-out, stale fetch discarded | selftest guard; signed-in A/B proof NOT RUN |
| Demo/sample/premium action rejection | R317 ID-003/004/005 | demo- apply rejected client+rules; sample form disabled | OWNER-PENDING definitions; live proof NOT RUN |
| Reserved registry precedence | R317 ID-006 / R319 | middleware real 404, reserved usernames incl. verify | live HTTP NOT RUN |
| Financial integrity (cents, reservation, idempotency) | R318 FIN-001..006 | integer cents, atomic reservation, gross bound, mismatch full-payload | OWNER-PENDING policy; no figures invented; server-authoritative balance needs trusted writer (no pay/Blaze) |
| Draft campaign containment | R319 public truth | list+detail client filter i251/i252; application create/reapply denylist incl. draft/hidden i252 | raw Firestore read tightening queued behind explicit-status-field migration (rules are not filters; denying draft would fail whole public list) — NOT RUN |
| Language parity en/bn/hi/ne, no silent fallback | R319 | estimators/creators/calculator localized i249/i250 | full-page parity audit NOT RUN |
| Recovery/release control | R320 | docs/recovery-release-251.md: freeze first, known-safe rollback only, unknown payout never second-submit | drill/tabletop NOT RUN; restart needs owner authorisation |
| Traceability revision+environment | R316 | ITERATION 252, /api/version environment label | live remains i243 until owner says upload |

NO-GO for production financial/identity acceptance until signed-in,
true-device and live-HTTP evidence exists. ID/FIN/ROUTE/SEO decisions
remain OWNER-PENDING, unrenumbered. Firestore rules need console
redeploy for server effect.

## Rounds 321-325 (i253 local)
- Provenance: ITERATION 253 / local-253; live remains i243 until owner says upload. Local never proves live.
- Identity: public creator docs cannot carry email/phone/payout fields; reserved handles (admin/support/verify/iftopia/...) cannot be claimed as username (rules, redeploy needed).
- Financial: payout create denied unless the same transaction/batch raises payoutReservedCents234 by at least amountCents and stays <= grossCents234 — direct-create reservation bypass closed (rules, redeploy needed). Gross remains client snapshot; admin verifies before paying; FIN-001..006 OWNER-PENDING, no figures invented.
- Public: application campaignTitle/expectedViews/deliveryDate/briefVersion capped in rules.
- Evidence: signed-in A/B, true-device, live-HTTP NOT RUN; unknown never PASS; NO-GO for real financial activation until owner decisions + rules redeploy + evidence.
