"use client";
// i333 old route -> Payment Methods
import { useEffect } from "react";
export default function P() {
  useEffect(() => { window.location.replace("/dashboard/payment?view=methods"); }, []);
  return null;
}
