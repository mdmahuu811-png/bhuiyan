# Candidate manifest — iteration 353

Base: GitHub main i352 head 078694c95749 checked before push (parallel payment/mobile batch); selftest+build rebased on head copies, nothing overwritten.

Fixes:
- Old naming sitewide: My Wallet -> Payment Overview (balance/payout request/status) or Payment Methods (destinations/add/fix/default), incl. Help (content.ts title "Payment Overview and Methods"), About, Signup, mascot FAQ/training, AI route prompt, i18n en/bn/hi/ne, legal/pricing/contact/checkout/get-started/creator-rules/refund/terms/trust/view-verification.
- My Applications / My Orders -> My Work everywhere user-visible; mascot/AI tab lists updated to All/Pending/Approved and Active/Pending/Completed.
- Earnings as page name -> Payment Overview (shows/in/from + bn/hi/ne locatives); legacy Earnings nav labels -> Payment (localized bn/hi/ne).
- Withdraw Earnings/Withdraw to/Withdraw requests -> Request payout/Payout to/Payout requests.
- No new explanation paragraphs (instruction removal respected); earnings as a noun concept unchanged.
