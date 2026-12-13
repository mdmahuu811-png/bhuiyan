"use client";
import { useEffect, useState } from "react";
import { useLang } from "@/lib/i18n";
type BIP = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
export function PwaInstall() {
  const { t } = useLang();
  const [deferred, setDeferred] = useState<BIP | null>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
    const on = (e: Event) => { e.preventDefault(); setDeferred(e as BIP); if (!sessionStorage.getItem("bhuiyan-pwa-dismissed")) setShow(true); };
    window.addEventListener("beforeinstallprompt", on);
    return () => window.removeEventListener("beforeinstallprompt", on);
  }, []);
  if (!show || !deferred) return null;
  return (
    <div role="dialog" aria-label={t("installApp")} style={{ position: "fixed", left: 16, right: 16, bottom: 16, zIndex: 60, maxWidth: 440, margin: "0 auto", background: "#fff", border: "1px solid var(--border)", borderRadius: 16, boxShadow: "0 18px 50px rgba(15,23,42,.22)", padding: 18, display: "flex", gap: 14, alignItems: "center" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icon.svg" alt="" width={48} height={48} loading="lazy" style={{ borderRadius: 12 }} />
      <div style={{ flex: 1 }}><b>{t("installApp")}</b><div style={{ color: "var(--gray)", fontSize: 14 }}>{t("installSub")}</div></div>
      <button className="btn btn-lime" style={{ padding: "10px 18px" }} onClick={async () => { await deferred.prompt(); setShow(false); }}>{t("install")}</button>
      <button className="btn btn-ghost" style={{ padding: "10px 14px" }} aria-label={t("notNow")} onClick={() => { sessionStorage.setItem("bhuiyan-pwa-dismissed", "1"); setShow(false); }}>✕</button>
    </div>
  );
}
