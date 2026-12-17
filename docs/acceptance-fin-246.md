# Acceptance controls — i246 (rounds 286–290, LOCAL only)

Internal acceptance record. Not public copy, not a policy decision.
No push / no Vercel upload until the owner returns and says upload.

## Acceptance rule (locked from rounds 286–287)

- Unknown, unresolved, incomplete or unexecuted evidence is **never PASS**.
- Incomplete evidence or sign-off can never be averaged into PASS.
- Every result carries its revision and environment label
  (e.g. `i246-local`, `i243-live`); a local result never proves live.
- States allowed: `PASS` (evidence seen), `FAIL` (evidence seen),
  `NOT RUN` (test not executed), `OWNER-PENDING` (owner/counsel decision
  required before acceptance can be judged).

## FIN decision packet (round 288) — owner/counsel, no answer chosen

| ID | Question | Status |
|---|---|---|
| FIN-001 | Meaning of "Campaign amount" | OWNER-PENDING |
| FIN-002 | Scope of Promoter Free $0 / no joining fee | OWNER-PENDING |
| FIN-003 | Whether any fee / held / refund mechanism exists | OWNER-PENDING |
| FIN-004 | Pending → Available conditions and timing | OWNER-PENDING |
| FIN-005 | Private split record vs public boundary | OWNER-PENDING |
| FIN-006 | Payout completion evidence; methods bKash/Nagad/Binance only | OWNER-PENDING |

No figures, fees, minimums, timelines or split are invented in this packet.
Inventory / copy / authorisation / leakage tests for FIN rows: NOT RUN.
Counsel review flagged separately where legal wording is required.

## Route / sitemap acceptance (rounds 283–284)

- Reserved names (admin, support, verify, verified, premium, pro,
  promoter-rules, every top-level route) never resolve as a promoter
  profile; reserved path shows Page not found. Guard: selftest i244/i246.
- Unknown promoter title never shows the unknown slug.
- Sitemap: /promoter-rules in; /creators, demo category detail,
  creator-rules, referral, view-verification, signup out; blog entries
  carry real publication dates; no hreflang for client-only ?lang.
- HTTP status of unknown promoter in the live browser: NOT RUN
  (cannot be verified from browser view; soft-404 risk unproven either way).

## Score

Human-eye judgement held 90% overall / 82% mobile at i242 live.
Local i244–i246 changes do not raise the score without upload + evidence.
