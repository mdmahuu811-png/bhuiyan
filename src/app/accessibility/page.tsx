import Link from "next/link";
import { PageHero } from "@/components/ui";
export const metadata={title:"Accessibility — bhuiyan",description:"Accessibility statement, known limitations and feedback route."};
export default function P(){return(<><PageHero title="Accessibility statement" sub="We aim for WCAG 2.2 AA and say plainly where we are not there yet."/>
<section className="sec"><div className="wrap" style={{maxWidth:860}}><div className="panel" style={{lineHeight:1.8}}>
<h3>What we do</h3><ul><li>Keyboard focus is visible; a skip-to-content link starts every page.</li>
<li>Forms use labels; status messages are announced to screen readers.</li>
<li>Language can be switched between English, Bangla, Hindi and Nepali.</li>
<li>Motion respects your reduced-motion setting; pages work on low-end phones and offline for saved pages.</li></ul>
<h3>Known limitations</h3><ul><li>Some demo images and portfolio tiles are placeholders without descriptive alt text.</li>
<li>Hindi/Nepali coverage is growing; a few long articles are English/Bangla first.</li>
<li>Colour contrast is checked for main text and buttons; decorative gradients are not used for essential information.</li></ul>
<h3>Feedback</h3><p>Found a barrier? Tell us the page and what happened via <Link href="/contact" style={{fontWeight:800}}>Contact</Link> or a <Link href="/dashboard/support" style={{fontWeight:800}}>support ticket</Link>. We aim to reply within 2 working days and will offer an alternative way to complete the task.</p>
<p style={{color:"var(--gray)",fontSize:14}}>Last reviewed during launch preview. This statement is updated as fixes ship.</p>
</div></div></section></>)}
