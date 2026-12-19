"use client";
import { useEffect, useRef, useState } from "react";
import { MASCOT_AUTH402 } from "@/lib/mascot-auth402";

// i300 owner photo bug: on his phone the splash mascot showed the
// browser's native video play-button overlay — the lazy src arrived
// after mount and autoplay was blocked/paused, so Chrome/Android
// painted its big play triangle over the mascot. Owner clarified:
// mascot MUST stay a video and MUST actually move on phone; only
// the play overlay must never show. So: poster img underneath,
// video invisible (opacity 0) until onPlaying, muted/defaultMuted
// set via ref property (React muted attr alone is unreliable for
// autoplay policy), explicit play() on mount/canplay/loadeddata
// with catch + retry, preload auto. If autoplay is refused the
// clean poster stays — never a native play button.
export function lowData399() { try { const c = (navigator as any).connection; return !!(c?.saveData || /^(slow-2g|2g|3g)$/.test(c?.effectiveType || "")); } catch { return false; } } // i399 one Save-Data/slow gate for every mascot surface
export function MascotVideo300({ src, poster, className, width, height, onError }: {
  src?: string; poster: string; className?: string; width: number; height: number; onError?: () => void;
}) {
  const ref = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false); const [low399] = useState(() => typeof navigator !== "undefined" && (lowData399() || (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches))); // i402 reduced-motion: static poster, no video load
  useEffect(() => { setPlaying(false); }, [src]);
  useEffect(() => {
    const v = ref.current; if (!v || !src || low399) return;
    v.muted = true; v.defaultMuted = true; v.playsInline = true;
    let tries = 0; let timer: ReturnType<typeof setTimeout> | undefined;
    const attempt = () => {
      if (!ref.current || ref.current.paused === false) return;
      ref.current.muted = true; ref.current.defaultMuted = true;
      const p = ref.current.play();
      if (p) p.catch(() => { if (++tries < 6) timer = setTimeout(attempt, 350); });
    };
    attempt();
    v.addEventListener("canplay", attempt);
    v.addEventListener("loadeddata", attempt);
    return () => { if (timer) clearTimeout(timer); v.removeEventListener("canplay", attempt); v.removeEventListener("loadeddata", attempt); };
  }, [src]);
  return (
    <span className="mv300-wrap">
      <img className={`${className ?? ""} mv300-poster`} src={poster} alt="" aria-hidden width={width} height={height} onError={onError} />
      {src && !low399 ? (
        <video ref={ref} className={`${className ?? ""} mv300-video${playing ? " mv300-on" : ""}`} src={src} poster={poster}
          autoPlay muted loop playsInline preload="auto" aria-hidden tabIndex={-1}
          disablePictureInPicture controlsList="nodownload nofullscreen noremoteplayback"
          width={width} height={height} onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={onError} />
      ) : null}
    </span>
  );
}

// i402 owner order 2026-12-18: login/signup mascot above the title
// is FROZEN — static poster image only, no video load, no movement.
// Mascot image/wordmark unchanged; splash and other surfaces keep
// their own motion.
export function AuthMascot401() {
  return (
    <span className="mv300-wrap auth402-stage">
      <img className="login189-video mv300-poster auth402-mascot" src={MASCOT_AUTH402} alt="" aria-hidden width={170} height={184} />
    </span>
  );
}
