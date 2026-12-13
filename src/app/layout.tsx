import type { Metadata } from "next";
import "./globals.css";
import { LangProvider } from "@/lib/i18n";
import { AuthProvider } from "@/lib/auth";
import { CookieConsent, ToastHost } from "@/components/widgets";
import { Header, Footer } from "@/components/ui";

export const metadata: Metadata = {
  metadataBase: new URL("https://bhuiyan-peach.vercel.app"),
  openGraph: { title: "bhuiyan — Logo Promotion Marketplace", description: "Hire verified creators, pay per million verified views.", type: "website" },
  title: "bhuiyan — Logo Promotion Marketplace Bangladesh",
  description:
    "Hire verified Facebook, TikTok and YouTube creators in Bangladesh to promote your brand logo. Pay per million verified views. Creators earn from their audience.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LangProvider><AuthProvider>
          <Header />
          <main>{children}</main>
          <Footer />
          <CookieConsent /><ToastHost />
        </AuthProvider></LangProvider>
      </body>
    </html>
  );
}
