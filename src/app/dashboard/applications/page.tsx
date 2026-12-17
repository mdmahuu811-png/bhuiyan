"use client";
// i332 old route -> My Work
import { useEffect } from "react";
export default function P() { // i332 old route -> My Work (deep links/notifications keep working)
  useEffect(() => { const sp = new URLSearchParams(window.location.search); const u = new URLSearchParams({ view: "applications" });
    const tb = sp.get("tab") || sp.get("atab"); if (tb) u.set("atab", tb);
    window.location.replace(`/dashboard/my-work?${u}`); }, []);
  return null;
}
