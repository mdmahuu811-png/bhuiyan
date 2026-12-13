import type { Metadata, Viewport } from "next";
import "./globals.css";
import { LangProvider } from "@/lib/i18n";
import { AuthProvider } from "@/lib/auth";
import { AnnouncementBanner, CookieConsent, ToastHost } from "@/components/widgets";
import { Header, Footer } from "@/components/ui";
import { PwaInstall } from "@/components/pwa";

export const viewport: Viewport = { themeColor: "#6d28d9", width: "device-width", initialScale: 1 };
export const metadata: Metadata = {
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "bhuiyan" },
  metadataBase: new URL("https://bhuiyan-peach.vercel.app"),
  alternates: { canonical: "/" },
  openGraph: { title: "bhuiyan — Logo Promotion Marketplace", description: "Hire verified creators, pay per million verified views.", type: "website", url: "/", siteName: "bhuiyan", locale: "en_US" },
  twitter: { card: "summary_large_image", title: "bhuiyan — Logo Promotion Marketplace", description: "Hire verified creators, pay per million verified views." },
  title: "bhuiyan — Logo Promotion Marketplace Bangladesh",
  description:
    "Hire verified Facebook, TikTok and YouTube creators in Bangladesh to promote your brand logo. Pay per million verified views. Creators earn from their audience.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LangProvider><AuthProvider>
          <a href="#main" className="skip-link">Skip to content</a>
          <AnnouncementBanner /><Header />
          <main id="main">{children}</main>
          <Footer />
          <CookieConsent /><ToastHost /><PwaInstall />
        </AuthProvider></LangProvider>
      </body>
    </html>
  );
}
