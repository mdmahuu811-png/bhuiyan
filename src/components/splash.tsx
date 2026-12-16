"use client";
import { useEffect, useState } from "react";
import { MASCOT_POSE_WAVING, MASCOT_POSE_JUMPING, MASCOT_POSE_THUMBS, MASCOT_POSE_MEGAPHONE } from "@/lib/mascot";

// Iteration 170/171 (Toufiq 2026-12-16): app-level splash gate in the
// root layout, server-rendered so it is in the first HTML paint on
// every refresh / link entry / Google entry (loading.tsx alone never
// fired on the prerendered homepage), never on in-app navigation.
// i171: Toufiq wants Mino-like LIFE — full body (head, arms, legs,
// tail, nothing cropped) with movement: hands/arms move, body moves.
// The locked chameleon poses are raster art, so movement is a pose
// cycle: four full-body poses crossfade in sequence (waving ->
// jumping -> thumbs-up -> megaphone) inside a bobbing/tilting stage,
// ground shadow breathing in sync. That reads as the mascot moving
// its hands and body, not a static picture. Reduced-motion: one
// still pose, short hold. CSS auto-hide + noscript safety nets stay.
const POSES171 = [MASCOT_POSE_WAVING, MASCOT_POSE_JUMPING, MASCOT_POSE_THUMBS, MASCOT_POSE_MEGAPHONE];
export function SplashGate170() {
  const [gone, setGone] = useState(false);
  const [fading, setFading] = useState(false);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hold = reduce ? 350 : 1500;
    const t1 = setTimeout(() => setFading(true), hold);
    const t2 = setTimeout(() => setGone(true), hold + 320);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);
  if (gone) return null;
  return (
    <>
      <noscript><style>{".ifto170-gate{display:none!important}"}</style></noscript>
      <div className={`ifto168-splash ifto170-gate ifto171-gate${fading ? " ifto170-fade" : ""}`}
        aria-busy="true" role="status" aria-label="Loading Bhuiyan">
        <span className="ifto168-halo" aria-hidden />
        <span className="ifto171-stage" aria-hidden>
          {POSES171.map((src, i) => (
            <img key={i} className={`ifto171-pose ifto171-p${i}`} src={src} alt="" width={330} height={216} />
          ))}
        </span>
        <span className="ifto168-shadow ifto171-shadow" aria-hidden />
        <b className="ifto168-name">Bhuiyan</b>
        <span className="ifto168-dots" aria-hidden><i /><i /><i /></span>
      </div>
    </>
  );
}
