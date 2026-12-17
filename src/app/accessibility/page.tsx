import Link from "next/link";
import { PageHero } from "@/components/ui";
export const metadata={title:"Accessibility — Iftopia",description:"Accessibility statement, known limitations and feedback route."};
export default function P(){return(<><PageHero title="Accessibility statement" sub="We aim for WCAG 2.2 AA and say plainly where we are not there yet."/>
<section className="sec"><div className="wrap" style={{maxWidth:860}}><div className="panel" style={{lineHeight:1.8}}>
<h2>What we do</h2><ul><li>Keyboard focus is visible; a skip-to-content link starts every page.</li>
<li>Forms use labels; status messages are announced to screen readers.</li>
<li>Language can be switched between English, Bangla, Hindi and Nepali.</li>
<li>Motion respects your reduced-motion setting. Live campaigns, promoter profiles and your dashboard need a connection; offline, only the saved offline page is shown.</li></ul>
<h2>Known limitations</h2><ul><li>Some sample campaign and profile images are placeholders without descriptive alt text.</li>
<li>Hindi/Nepali coverage is growing; some long pages are English or English/Bangla first, and this statement itself is currently in English only.</li>
<li>True-device checks at small phone widths, plus zoom and reflow testing, are still incomplete.</li>
<li>A full colour-contrast audit is not finished yet; decorative gradients are not used for essential information.</li>
<li>No formal WCAG audit has been completed yet, and keyboard-only and screen-reader testing is still incomplete — this statement is not a conformance claim.</li></ul>
<h2>Feedback</h2><p>Found a barrier? Tell us the page and what happened via <Link href="/contact" style={{fontWeight:800}}>Contact</Link> or a <Link href="/dashboard/support" style={{fontWeight:800}}>support ticket</Link> (support tickets need you to log in first; Contact does not). We aim to reply within 24–48 hours (an aim, not a guarantee) and will offer an alternative way to complete the task.</p>
<p style={{color:"var(--gray)",fontSize:14}}>Statement for the December 2026 launch preview; no formal audit date yet. This statement is updated as fixes ship.</p>
</div></div></section></>)}
