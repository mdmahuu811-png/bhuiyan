"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { IFTO179_POSTER, IFTO179_WORDMARK } from "@/lib/mascot-url224"; // i216 video lazy, not initial payload
import { MascotVideo300 } from "@/components/mascot-video300"; // i300 no native play overlay, real autoplay
const saveData314 = typeof navigator !== "undefined" && !!((navigator as any).connection?.saveData || /^(slow-)?[23]g$/.test((navigator as any).connection?.effectiveType || "")); // i314 pass5 low-end/data-saver: poster only, no video chunk fetch
const video300Early = typeof window === "undefined" || saveData314 || /^\/(login|signup|dashboard\/iftopia)(\/|$)/.test(window.location.pathname) || sessionStorage.getItem("iftopia-splash-seen402") ? null : import("@/lib/mascot-video216").then((m) => m.IFTO179_VIDEO).catch(() => undefined); // i300 start clip fetch at module load so it plays inside the 4s splash on phone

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
    if (/^\/(login|signup|dashboard\/iftopia)(\/|$)/.test(window.location.pathname) || document.documentElement.classList.contains("splash-done219") || sessionStorage.getItem("iftopia-splash-seen402")) { setGone(true); return; } // i402 splash once per session, never repeat/in-app // i323 auth never behind splash // i222 later navigation: no splash, no 693KB video import
    let live216 = true; if (!saveData314) (video300Early ?? import("@/lib/mascot-video216").then((m) => m.IFTO179_VIDEO)).then((v) => { if (live216 && v) setSrc(v); }).catch(() => {}); // i300 early clip; i314 pass5 save-data skips fetch
    try { router314.prefetch("/dashboard/campaigns"); router314.prefetch("/campaigns"); } catch {} // i314 real preload, no fake %
    const r = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduce(r || saveData314); // i399 single call, save-data not clobbered
    // i326 owner Mino pattern: splash stays VISIBLE while the page is
    // loading — minimum ~4s AND until the page is ready/interactive,
    // then it fades and leaves the DOM entirely (gone -> null), so no
    // invisible layer can ever sit over the page eating taps. If
    // loading hangs, the splash stays visible (never an invisible
    // blocker); tap/Escape still skips.
    const hold = r ? 350 : window.location.pathname === "/" ? 3700 : 0; // i232 owner-approved 4s splash on home entry (fade 3.7, gone 4.0); i392 inner-page entry leaves as soon as ready
    const born326 = performance.now();
    let t1 = 0, t2 = 0, poll326 = 0;
    const leave326 = () => { try { sessionStorage.setItem("iftopia-splash-seen402","1"); } catch {} setFading(true); t2 = window.setTimeout(() => setGone(true), 300); };
    const ready326 = () => document.readyState === "complete" || (document.readyState === "interactive" && !!document.querySelector("main"));
    const check326 = () => {
      // i364 white-screen recovery: splash never traps past hold + 800ms
      if (performance.now() - born326 >= hold && (ready326() || performance.now() - born326 >= hold + 800)) { leave326(); return; }
      poll326 = window.setTimeout(check326, 200);
    };
    t1 = window.setTimeout(check326, hold);
    window.addEventListener("load", check326);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") skip210(); };
    window.addEventListener("keydown", onKey);
    return () => { live216 = false; clearTimeout(t1); clearTimeout(t2); clearTimeout(poll326); window.removeEventListener("load", check326); window.removeEventListener("keydown", onKey); };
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
        {/* i347 owner: no loading line under mascot — mascot + wordmark only */}
      </div>
    </>
  );
}
