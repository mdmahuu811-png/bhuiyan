# i337 Payment payout visibility + My Work/Payment labels
- Root cause: Available $0 replaced Request Payout with Browse/Campaigns button; no method replaced it with Go to My Wallet. Owner saw no payout UI.
- Fix: Available amount + Request Payout always visible on Payment Overview; disabled only $0; no method -> Methods. bKash/Nagad/Binance + Methods row visible. Payout history tab unchanged.
- My Work/Payment login guard labels correct (was orders/dashboard). Browse Campaigns untouched per owner.
