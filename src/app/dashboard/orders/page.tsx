"use client";
// i332 old route -> My Work
import { useEffect } from "react";
export default function P() { // i332 old list route -> My Work; /orders/[id] detail unchanged
  useEffect(() => { const sp = new URLSearchParams(window.location.search); const u = new URLSearchParams({ view: "orders" });
    const tb = sp.get("tab") || sp.get("otab"); if (tb) u.set("otab", tb);
    const q = sp.get("q"); if (q) u.set("q", q);
    window.location.replace(`/dashboard/my-work?${u}`); }, []);
  return null;
}
