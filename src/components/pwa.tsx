"use client";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/lib/i18n";
const updateDismissed241 = () => { try { return sessionStorage.getItem("iftopia-update-later241") === "1" || Date.now() - (+(localStorage.getItem("iftopia-update-later241-at") || "0")) < 12 * 60 * 60 * 1000; } catch { return false; } };
type BIP = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
export function PwaInstall() {
  const { t } = useLang();
  const [deferred, setDeferred] = useState<BIP | null>(null);
  const [show, setShow] = useState(false); const close232 = useRef<HTMLButtonElement | null>(null);
  const [updateReady, setUpdateReady] = useState<ServiceWorker | null>(null);
  useEffect(() => {
    // i235 SW update lifecycle: updateViaCache none + periodic/visibility
    // update checks; waiting worker shows banner; reload only when user
    // accepts or no dirty form (controllerchange guarded).
    let dirty = false; let accepted = false;
    const onInput = () => { dirty = true; };
    document.addEventListener("input", onInput, true);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).then((reg) => {
        const check = () => reg.update().catch(() => {});
        check(); const iv = setInterval(check, 60 * 60 * 1000);
        const onVis = () => { if (document.visibilityState === "visible") check(); };
        document.addEventListener("visibilitychange", onVis);
        if (reg.waiting && !updateDismissed241()) setUpdateReady(reg.waiting);
        reg.addEventListener("updatefound", () => {
          const w = reg.installing; if (!w) return;
          w.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller && !updateDismissed241()) setUpdateReady(w); });
        });
        (window as unknown as { __iftopiaSwCleanup?: () => void }).__iftopiaSwCleanup = () => { clearInterval(iv); document.removeEventListener("visibilitychange", onVis); };
      }).catch(() => {});
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (accepted || !dirty) window.location.reload();
      });
    }
    (window as unknown as { __iftopiaAcceptUpdate?: () => void }).__iftopiaAcceptUpdate = () => { accepted = true; };
    const on = (e: Event) => { e.preventDefault(); setDeferred(e as BIP); if (!localStorage.getItem("bhuiyan-pwa-dismissed")) setShow(true); };
    window.addEventListener("beforeinstallprompt", on);
    return () => { window.removeEventListener("beforeinstallprompt", on); document.removeEventListener("input", onInput, true); };
  }, []);
  // i241 update notice is in normal layout flow above <main> (layout.tsx),
  // never a fixed overlay — it cannot cover help topics, filters or
  // calculator controls; Later persists for this session + 12h.
  useEffect(() => { // i230 install prompt never permanently covers cards:
    // reserve bottom page space while shown so content scrolls clear of it.
    if (!show) return; document.body.classList.add("pwa-open234"); // i234 main reserve moves cards clear
    return () => document.body.classList.remove("pwa-open234");
  }, [show]);
  useEffect(() => { if (!show) return; close232.current?.focus(); // i232 dialog focus + Escape
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { localStorage.setItem("bhuiyan-pwa-dismissed", "1"); setShow(false); } };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey); }, [show]);
  if (updateReady) return (
    <div role="status" aria-label={t("updateReady240")} style={{ position: "relative", overflowWrap: "anywhere", maxWidth: 896, margin: "8px auto 0", width: "calc(100% - 16px)", background: "#fff", border: "1px solid var(--border)", borderRadius: 14, boxShadow: "0 10px 30px rgba(15,23,42,.18)", padding: "8px 10px", display: "flex", gap: 8, alignItems: "center" }}> {/* i241 in-flow bar above main, never covers controls */}
      <div style={{ flex: 1, minWidth: 0 }}><b style={{ fontSize: 14 }}>{t("updateReady240")}</b><div style={{ color: "var(--gray)", fontSize: 12.5, lineHeight: 1.35 }}>{t("updateSub240")}</div></div>
      <button className="btn btn-lime" style={{ padding: "10px 16px", minHeight: 44 }} onClick={() => { (window as unknown as { __iftopiaAcceptUpdate?: () => void }).__iftopiaAcceptUpdate?.(); updateReady.postMessage({ type: "SKIP_WAITING" }); }}>{t("reload240")}</button>
      <button className="btn btn-ghost" style={{ padding: "10px 12px", minHeight: 44 }} onClick={() => { try { sessionStorage.setItem("iftopia-update-later241", "1"); localStorage.setItem("iftopia-update-later241-at", String(Date.now())); } catch {} setUpdateReady(null); }}>{t("later240")}</button>
    </div>);
  if (!show || !deferred) return null;
  return (
    <div className="pwa234" role="dialog" aria-modal="true" aria-label={t("installApp")} style={{ position: "fixed", left: 16, right: 16, bottom: "calc(16px + env(safe-area-inset-bottom))", zIndex: 75, maxWidth: 440, margin: "0 auto", background: "#fff", border: "1px solid var(--border)", borderRadius: 16, boxShadow: "0 18px 50px rgba(15,23,42,.22)", padding: 18, display: "flex", gap: 14, alignItems: "center" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icon.svg" alt="" width={48} height={48} loading="lazy" style={{ borderRadius: 12 }} />
      <div style={{ flex: 1 }}><b>{t("installApp")}</b><div style={{ color: "var(--gray)", fontSize: 14 }}>{t("installSub")}</div></div>
      <button className="btn btn-lime" style={{ padding: "10px 18px" }} onClick={async () => { await deferred.prompt(); setShow(false); }}>{t("install")}</button>
      <button ref={close232} className="btn btn-ghost" style={{ padding: "10px 14px", minWidth: 44, minHeight: 44 }} aria-label={t("notNow")} onClick={() => { localStorage.setItem("bhuiyan-pwa-dismissed", "1"); setShow(false); }}>✕</button>
    </div>
  );
}
