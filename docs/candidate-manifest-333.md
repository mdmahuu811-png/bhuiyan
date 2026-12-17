# Candidate manifest 333 — Batch2 Payment merge
Base: GitHub head i332 a372d1ec3df8 = live checked before edit/push.
- Earnings + My Wallet merged into /dashboard/payment named Payment (owner lock, not Money), Overview|Methods segmented tabs inside.
- Overview owns balance/stats, payout history/campaigns, payout modal + idempotency state untouched; Request Payout opens modal directly; confirm re-reads saved destination/default fresh.
- Methods owns bKash/Nagad/Binance destinations, masked + show/hide; duplicate balance/history/cross-links removed.
- Sidebar one Payment item; mobile tab Payment; old /dashboard/earnings (payout=1 preserved) and /dashboard/wallet redirect to Payment/Methods.
- Deep links updated: profile, settings, campaigns, admin notifications, manifest shortcut, mascot hrefs/labels, analytics, notif demo hrefs (stored old hrefs still redirect).
- i18n extra333 en/bn/hi/ne.
NOT in this batch (owner one-by-one): instruction-text removal.
