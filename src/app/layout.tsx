import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { LangProvider } from "@/lib/i18n";
import { AuthProvider } from "@/lib/auth";
import { AnnouncementBanner, CookieConsent, ToastHost } from "@/components/widgets";
import { Header, Footer, AppBottomNav } from "@/components/ui";
import { PwaInstall, Offline314 } from "@/components/pwa";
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

export const viewport: Viewport = { themeColor: "#6217ee", width: "device-width", initialScale: 1, viewportFit: "cover" } // i215 safe-area insets live on notched phones;
export const metadata: Metadata = {
  manifest: "/manifest.webmanifest",
  icons: { icon: [{ url: "/icon", type: "image/png", sizes: "512x512" }], apple: [{ url: "/apple-icon", type: "image/png", sizes: "180x180" }] }, // i194 mascot favicon
  appleWebApp: { capable: true, statusBarStyle: "black-translucent" /* i307 standalone app status bar over safe-area header */, title: "Iftopia" },
  metadataBase: new URL("https://goiftopia.vercel.app"),
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } }, // i314 pass2 round18 large OG preview; private routes override with noindex
  alternates: langAlternates("/"),
  openGraph: { title: "Iftopia — Logo Promotion for Promoters", description: "Facebook, TikTok and YouTube promoters apply to logo-promotion campaigns and earn in US dollars per million counted views." /* i223 promoter-only OG, no brand-hire claim */, type: "website", url: "/", siteName: "Iftopia", locale: "en_US" },
  twitter: { card: "summary_large_image", title: "Iftopia — Logo Promotion for Promoters", description: "Facebook, TikTok and YouTube promoters apply to logo-promotion campaigns and earn in US dollars per million counted views." /* i223 promoter-only OG, no brand-hire claim */ },
  title: "Iftopia — Logo Promotion for Promoters Bangladesh",
  description:
    "Facebook, TikTok and YouTube promoters in Bangladesh apply to logo-promotion campaigns on Iftopia and earn in US dollars per million counted views, at the rate shown on each campaign." /* i223 promoter-only description */,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={jakarta.variable}>
      <body>
        {/* i184/i185 theme pre-paint: saved White/Black only (no System —
            device-following flipped on click), applied before first paint;
            other tabs stay in sync. Old "system" migrates once to the
            resolved device value so nothing flips. */}
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{var k="bhuiyan-theme";function ap(){var p=localStorage.getItem(k);if(p==="system"){p=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";try{localStorage.setItem(k,p)}catch(e){}}p="light"/*i188 black disabled*/;var e=document.documentElement;e.dataset.theme=p;e.dataset.themePref=p;e.style.colorScheme=p}ap();window.addEventListener("storage",function(ev){if(ev.key===k)ap()})}catch(e){}})();` }} />
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{var n=(performance.getEntriesByType("navigation")[0]||{}).type;var recent=Date.now()-(+localStorage.getItem("iftopia-splash224")||0)<1800000;if(n!=="reload"&&(sessionStorage.getItem("iftopia-splash219")||recent))document.documentElement.classList.add("splash-done219");sessionStorage.setItem("iftopia-splash219","1");localStorage.setItem("iftopia-splash224",String(Date.now()))}catch(e){}})();` }} />{/* i224 splash entry/refresh only; recent-splash guard stops repeat navigation replay across tabs/sessions */}
        <SplashGate170 />
        {/* i225 splash hard timeout: plain inline script, runs at parse
            time before React hydration, so a slow/failed hydration or
            chunk can never trap the user behind the splash. Fade at
            2.5s (mascot wave ~2.5s still seen), fully gone by 2.8s.
            Click/Escape also skip pre-hydration. Entry/refresh splash
            itself stays (owner lock); navigation guard above unchanged. */}
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{if(document.documentElement.classList.contains("splash-done219"))return;var g=document.querySelector(".ifto170-gate");if(!g)return;var done=false;function hide(){if(done)return;done=true;g.style.opacity="0";g.style.pointerEvents="none";setTimeout(function(){g.style.display="none";g.style.visibility="hidden"},300)}setTimeout(hide,3700)/*i232 owner 4s splash: fade 3.7 gone 4.0*/;g.addEventListener("click",hide);window.addEventListener("keydown",function(e){if(e.key==="Escape")hide()})}catch(e){}})();` }} />
        {/* Pre-paint language guard (Iteration 27): if a non-English language
            is saved, hide the English SSR chrome until LangProvider applies it
            — no English flash, no clipped header swapping width. Safety
            timeout reveals regardless; space stays reserved (no CLS). */}
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{var s=localStorage.getItem("bhuiyan-lang");if(s&&s!=="en"){document.documentElement.lang=s==="bn"?"bn-BD":s==="hi"?"hi-IN":s==="ne"?"ne-NP":"en";document.documentElement.classList.add("lang-pending");setTimeout(function(){document.documentElement.classList.remove("lang-pending")},600)}}catch(e){}})();` }} />
        <JsonLd data={organizationLd} />
        <JsonLd data={websiteLd} />
        <LangProvider><AuthProvider>
          <a href="#main" className="skip-link">Skip to content</a>
          <AnnouncementBanner /><Header /><Offline314 /><PwaInstall />{/* i241 update notice in-flow above main */}
          <main id="main" tabIndex={-1}>{/* i265 skip-link target focusable: keyboard focus actually moves to main */}{children}</main>
          <Footer /><AppBottomNav />
          <CookieConsent /><ToastHost /><MascotCoach />{/* I67: header opens overlay, no floating duplicate */}
        </AuthProvider></LangProvider>
      </body>
    </html>
  );
}
