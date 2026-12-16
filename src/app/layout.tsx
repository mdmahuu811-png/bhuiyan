import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { LangProvider } from "@/lib/i18n";
import { AuthProvider } from "@/lib/auth";
import { AnnouncementBanner, CookieConsent, ToastHost } from "@/components/widgets";
import { Header, Footer, AppBottomNav } from "@/components/ui";
import { PwaInstall } from "@/components/pwa";
import { MascotCoach } from "@/components/mascot";
import { SplashGate170 } from "@/components/splash";
import { JsonLd } from "@/components/seo";
import { organizationLd, websiteLd, langAlternates } from "@/lib/seo";

// Self-hosted, subsetted font (iteration 10 perf): replaces the render-blocking
// Google Fonts CSS @import; display=swap avoids invisible text.
// Owner 17:03: Ajgubi-style natural font (Inter), not artificial geometric.
const jakarta = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-jakarta",
});

export const viewport: Viewport = { themeColor: "#6d28d9", width: "device-width", initialScale: 1 };
export const metadata: Metadata = {
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Bhuiyan" },
  metadataBase: new URL("https://bhuiyan-peach.vercel.app"),
  alternates: langAlternates("/"),
  openGraph: { title: "Bhuiyan — Logo Promotion Marketplace", description: "Hire verified creators, pay per million verified views.", type: "website", url: "/", siteName: "Bhuiyan", locale: "en_US" },
  twitter: { card: "summary_large_image", title: "Bhuiyan — Logo Promotion Marketplace", description: "Hire verified creators, pay per million verified views." },
  title: "Bhuiyan — Logo Promotion Marketplace Bangladesh",
  description:
    "Hire Facebook, TikTok and YouTube creators in Bangladesh to promote your brand logo. Pay per million counted views agreed per campaign. Creators earn from their audience.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={jakarta.variable}>
      <body>
        {/* i184 theme pre-paint: saved Light/Dark/System applied before
            first paint (no light flash); System follows the device live
            and other tabs stay in sync. */}
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{var k="bhuiyan-theme",mq=window.matchMedia("(prefers-color-scheme: dark)");function ap(){var p=localStorage.getItem(k);if(p!=="light"&&p!=="dark")p="system";var r=p==="system"?(mq.matches?"dark":"light"):p;var e=document.documentElement;e.dataset.theme=r;e.dataset.themePref=p;e.style.colorScheme=r}ap();if(mq.addEventListener)mq.addEventListener("change",ap);window.addEventListener("storage",function(ev){if(ev.key===k)ap()})}catch(e){}})();` }} />
        <SplashGate170 />
        {/* Pre-paint language guard (Iteration 27): if a non-English language
            is saved, hide the English SSR chrome until LangProvider applies it
            — no English flash, no clipped header swapping width. Safety
            timeout reveals regardless; space stays reserved (no CLS). */}
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{var s=localStorage.getItem("bhuiyan-lang");if(s&&s!=="en"){document.documentElement.lang=s==="bn"?"bn-BD":s==="hi"?"hi-IN":s==="ne"?"ne-NP":"en";document.documentElement.classList.add("lang-pending");setTimeout(function(){document.documentElement.classList.remove("lang-pending")},600)}}catch(e){}})();` }} />
        <JsonLd data={organizationLd} />
        <JsonLd data={websiteLd} />
        <LangProvider><AuthProvider>
          <a href="#main" className="skip-link">Skip to content</a>
          <AnnouncementBanner /><Header />
          <main id="main">{children}</main>
          <Footer /><AppBottomNav />
          <CookieConsent /><ToastHost /><PwaInstall /><MascotCoach />{/* I67: header opens overlay, no floating duplicate */}
        </AuthProvider></LangProvider>
      </body>
    </html>
  );
}
