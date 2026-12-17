# Candidate manifest — iteration 317 (big batch expansion)

Base: GitHub main b6b46e2566be (i316 live READY on goiftopia.vercel.app).
Owner said the i316 batch was too small; this expands it deep in one batch.
Parallel i312–i315 work preserved: diverged files were fetched at head and
edited on top, never overwritten from the stale local tree.

Changes:
- FAQ one source: homepage JSON-LD now renders the exact visible localised
  FAQ 1–2 text; data.ts faqs aligned word-for-word with i18n English
  (fee/minimum/timeline honesty, verification vs publication distinction).
- FAQ accordion buttons wrapped in headings for screen-reader navigation.
- Legal version single source: new src/lib/legal.ts TERMS_PREVIEW_VERSION +
  SUPPORT_REPLY_AIM; signup consent recording, Terms, Privacy and Promoter
  Rules all read it; Privacy/Rules now show the shared preview version.
- Consent/profile save failure is visible at signup (email + Google):
  account-created-but-not-recorded is stated plainly, never silent success.
- Public-profile privacy: firestore.rules creators/creatorProfiles private
  field block expanded to contactPhone, earnings/balance/cents fields,
  payout reservation, terms/age attestation fields (create + update).
- Accessible names: Apply (Sample) buttons (card + detail) carry an explicit
  aria-label and single-string text with a real space.
- Dead links removed: logout/exit-demo href="#" anchors are real buttons
  in header menu and dashboard sidebar.
- Support wording: Help still-stuck text is aim-not-guarantee and no longer
  points to removed Messages; dashboard support reads the shared aim.
- Early FAQ answer overrides that implied a payout minimum replaced in
  en/bn/hi/ne with the no-fee/minimum/timeline-promised wording.
- Help referral article titles localised bn/hi/ne (were English fallback).
- Public promoter profile bio + rate paragraphs localised en/bn/hi/ne.
- Forgot-password button off-token #6C00FF replaced with site purple token.
- Iteration label 317; selftest i317 checks added.

Locks kept: hero pill + headline, homepage FAQ 2 / full FAQ 5, splash 4s,
payout bKash/Nagad/Binance USD only, promoter-only, purple/lime colours,
no mobile redesign, no Browse/My Applications/My Orders redesign.

Status: OWNER-PENDING unchanged (rates, advance %, contact, Firestore rules
redeploy in console, first admin). Verdict: NO-GO for real financial/public
acceptance until rules redeployed and signed-in/mobile/legal gates pass.
NOT RUN: true-device mobile, signed-in human-eye.
