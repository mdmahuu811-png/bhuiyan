"use client";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/lib/i18n";
type BIP = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
export function PwaInstall() {
  const { t } = useLang();
  const [deferred, setDeferred] = useState<BIP | null>(null);
  const [show, setShow] = useState(false); const close232 = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
    const on = (e: Event) => { e.preventDefault(); setDeferred(e as BIP); if (!localStorage.getItem("bhuiyan-pwa-dismissed")) setShow(true); };
    window.addEventListener("beforeinstallprompt", on);
    return () => window.removeEventListener("beforeinstallprompt", on);
  }, []);
  useEffect(() => { // i230 install prompt never permanently covers cards:
    // reserve bottom page space while shown so content scrolls clear of it.
    if (!show) return; document.body.classList.add("pwa-open234"); // i234 main reserve moves cards clear
    return () => document.body.classList.remove("pwa-open234");
  }, [show]);
  useEffect(() => { if (!show) return; close232.current?.focus(); // i232 dialog focus + Escape
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { localStorage.setItem("bhuiyan-pwa-dismissed", "1"); setShow(false); } };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey); }, [show]);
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
