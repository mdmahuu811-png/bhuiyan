"use client";
import { useEffect, useState } from "react";
import { IFTO176_VIDEO, IFTO176_POSTER } from "@/lib/mascot-video176";

// Iteration 176 (Toufiq 2026-12-16): real mascot video splash,
// Mino pattern. Toufiq approved the video (mascot scrolls phone,
// looks up, waves hi) and ordered it installed with a small
// designed "Iftopia" wordmark below, like MINO under its mascot.
// Root-layout gate (i170) stays: server-rendered first paint on
// every refresh / link / Google entry, never in-app navigation.
// Hold 2800ms so the wave (~2.5s) is seen, then fade; CSS
// auto-hide + noscript safety nets stay. Reduced-motion: poster
// still only, short hold. Video bg is warm off-white #fbf8ef and
// the gate uses the same colour, so no rectangle edge shows.
export function SplashGate170() {
  const [gone, setGone] = useState(false);
  const [fading, setFading] = useState(false);
  const [reduce, setReduce] = useState(false);
  // Video src only after mount: SSR first paint carries the poster
  // still, not ~270KB of base64 in every HTML response. The chunk
  // is already loaded for hydration, so playback starts at once.
  const [src, setSrc] = useState<string | undefined>(undefined);
  useEffect(() => {
    setSrc(IFTO176_VIDEO);
    const r = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduce(r);
    const hold = r ? 350 : 2800;
    const t1 = setTimeout(() => setFading(true), hold);
    const t2 = setTimeout(() => setGone(true), hold + 320);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);
  if (gone) return null;
  return (
    <>
      <noscript><style>{".ifto170-gate{display:none!important}"}</style></noscript>
      <div className={`ifto168-splash ifto170-gate ifto176-gate${fading ? " ifto170-fade" : ""}`}
        aria-busy="true" role="status" aria-label="Loading Bhuiyan">
        {reduce ? (
          <img className="ifto176-video" src={IFTO176_POSTER} alt="" width={540} height={624} />
        ) : (
          <video className="ifto176-video" src={src} poster={IFTO176_POSTER}
            autoPlay muted loop playsInline preload="auto" aria-hidden width={540} height={624} />
        )}
        <b className="ifto176-name ifto178-name"><span className="ifto178-i">I<i aria-hidden /></span>ftopia</b>
      </div>
    </>
  );
}
