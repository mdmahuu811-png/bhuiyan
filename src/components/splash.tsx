"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { IFTO179_POSTER, IFTO179_WORDMARK } from "@/lib/mascot-url224"; // i216 video lazy, not initial payload
import { MascotVideo300 } from "@/components/mascot-video300"; // i300 no native play overlay, real autoplay
const saveData314 = typeof navigator !== "undefined" && !!((navigator as any).connection?.saveData || /^(slow-)?2g$/.test((navigator as any).connection?.effectiveType || "")); // i314 pass5 low-end/data-saver: poster only, no video chunk fetch
const video300Early = typeof window === "undefined" || saveData314 ? null : import("@/lib/mascot-video216").then((m) => m.IFTO179_VIDEO).catch(() => undefined); // i300 start clip fetch at module load so it plays inside the 4s splash on phone

// Iteration 179 (2026-12-16): splash exactly his reference
// image — sharp video, exact iFTOPIA wordmark below (see
// mascot-splash179.ts). Iteration 176: real mascot video splash,
// Mino pattern. the approved the video (mascot scrolls phone,
// looks up, waves hi) and ordered it installed with a small
// designed "Iftopia" wordmark below, like MINO under its mascot.
// Root-layout gate (i170) stays: server-rendered first paint on
// every refresh / link / Google entry, never in-app navigation.
// Hold 2800ms so the wave (~2.5s) is seen, then fade; CSS
// auto-hide + noscript safety nets stay. Reduced-motion: poster
// still only, short hold. Video bg is warm off-white #fbf8ef and
// the gate uses the same colour, so no rectangle edge shows.
export function SplashGate170() {
  const router314 = useRouter(); // i314 preload behind the locked 4s splash: home is instant after
  const [gone, setGone] = useState(false);
  const [fading, setFading] = useState(false);
  const [reduce, setReduce] = useState(false);
  // Video src only after mount: SSR first paint carries the poster
  // still, not ~270KB of base64 in every HTML response. The chunk
  // is already loaded for hydration, so playback starts at once.
  const [src, setSrc] = useState<string | undefined>(undefined);
  // i210: never trap the user — tap/click or Escape skips the
  // splash at once (AI-consensus/human-eye: repeated full splash
  // during navigation read as the site being stuck).
  const skip210 = () => { setFading(true); setTimeout(() => setGone(true), 160); };
  useEffect(() => {
    if (/^\/(login|signup)(\/|$)/.test(window.location.pathname) || document.documentElement.classList.contains("splash-done219")) { setGone(true); return; } // i323 auth never behind splash // i222 later navigation: no splash, no 693KB video import
    let live216 = true; if (!saveData314) (video300Early ?? import("@/lib/mascot-video216").then((m) => m.IFTO179_VIDEO)).then((v) => { if (live216 && v) setSrc(v); }).catch(() => {}); // i300 early clip; i314 pass5 save-data skips fetch
    try { router314.prefetch("/dashboard/campaigns"); router314.prefetch("/campaigns"); } catch {} // i314 real preload, no fake %
    const r = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (saveData314) setReduce(true); // i314 pass5 poster still on save-data/2g (hold below stays 4s)
    setReduce(r);
    // i225: fade at 2.5s, gone by 2.8s max (was 2.8s hold + fade,
    // and this timer only starts after hydration, so refresh splash
    // blocked ~5s). Inline hard-timeout in layout is the backstop.
    const hold = r ? 350 : 3700; // i232 owner-approved 4s splash (fade 3.7, gone 4.0)
    const t1 = setTimeout(() => setFading(true), hold);
    const t2 = setTimeout(() => setGone(true), hold + 300);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") skip210(); };
    window.addEventListener("keydown", onKey);
    return () => { live216 = false; clearTimeout(t1); clearTimeout(t2); window.removeEventListener("keydown", onKey); };
  }, []);
  if (gone) return null;
  return (
    <>
      <noscript><style>{".ifto170-gate{display:none!important}"}</style></noscript>
      <div className={`ifto168-splash ifto170-gate ifto176-gate ifto179-gate${fading ? " ifto170-fade" : ""}`}
        aria-busy="true" role="status" aria-label="Loading Iftopia" onClick={skip210}>
        {reduce ? (
          <img className="ifto176-video ifto179-video" src={IFTO179_POSTER} alt="" width={640} height={640} onError={skip210} />
        ) : (
          <MascotVideo300 className="ifto176-video ifto179-video" src={src} poster={IFTO179_POSTER} onError={skip210} width={640} height={640} />
        )}
        <img className="ifto179-wordmark" src={IFTO179_WORDMARK} alt="Iftopia" width={870} height={275} />
        {!reduce && <span className="splash314-bar" aria-hidden="true"><i /></span>}
      </div>
    </>
  );
}
