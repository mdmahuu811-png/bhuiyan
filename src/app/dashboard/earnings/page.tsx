"use client";
// i333 old route -> Payment (payout=1 deep link preserved)
import { useEffect } from "react";
export default function P() {
  useEffect(() => { const sp = new URLSearchParams(window.location.search);
    const u = new URLSearchParams();
    if (sp.get("payout") === "1") u.set("payout", "1");
    window.location.replace(`/dashboard/payment${u.toString() ? "?" + u : ""}`); }, []);
  return null;
}
