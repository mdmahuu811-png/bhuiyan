# Candidate manifest 326

Owner phone: whole page unclickable after refresh. Mino splash pattern:
splash stays visible while page loading, minimum ~4s AND until page
ready/interactive, then fades with pointer-events dead and React
removes it from DOM. Removed CSS-only autohide animation that could
leave an invisible fixed gate over the page. Floating mascot/toast
containers pointer-events none except their own button/card.
Merged on top of parallel i325 (ac4add61789b), nothing overwritten.
