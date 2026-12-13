import type { Metadata } from "next";
import "./globals.css";
import { LangProvider } from "@/lib/i18n";
import { Header, Footer } from "@/components/ui";

export const metadata: Metadata = {
  title: "bhuiyan — Logo Promotion Marketplace Bangladesh",
  description:
    "Hire verified Facebook, TikTok and YouTube creators in Bangladesh to promote your brand logo. Pay per million verified views. Creators earn from their audience.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LangProvider>
          <Header />
          <main>{children}</main>
          <Footer />
        </LangProvider>
      </body>
    </html>
  );
}
