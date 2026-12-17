import type { Metadata } from "next";
import { NotFound276 } from "@/components/not-found276";
// i276 specific title + noindex for every not-found render (was generic).
export const metadata: Metadata = { title: "Page not found | Iftopia", robots: { index: false, follow: false } };
export default function NotFound() { return <NotFound276 />; }
