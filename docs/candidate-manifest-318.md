# i318 — sidebar sign-out alignment fix (owner visual bug)

Root cause: i317 changed sidebar sign-out from `<a href="#">` to a real
`<button>`, but every `.side-signout` CSS rule targeted `a`, so the button
used default inline layout — icon up, "Sign out" text down.

Fix: mirror the final sign-out link row on `.side-signout button`
(flex, align-items:center, gap, same width/height/padding/radius at
desktop 0.8 scale and below, lime hover, dark-theme colours), plus the
same a->button mirror for the header mobile-menu logout button.
Drawer sign-out was already a styled button, unchanged.
Base globals.css taken from GitHub head i317 (b2dc6eb142d1) so parallel
i311/i314 CSS is preserved. Iteration 318.
