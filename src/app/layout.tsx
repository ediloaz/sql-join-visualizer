import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { MAIN_CONTENT_ID, SkipLink } from "@/components/layout/skip-link";
import { ThemeScript } from "@/components/shared/theme-script";
import { siteConfig } from "@/config/site";
import { rootMetadata } from "@/seo/metadata";
import { headingFont, textFont } from "./fonts";
import "./globals.css";

export const metadata: Metadata = rootMetadata;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The theme script sets `data-theme` on `<html>` before hydration.
    <html
      lang={siteConfig.locale}
      className={`${textFont.variable} ${headingFont.variable}`}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body className="flex min-h-dvh flex-col">
        <SkipLink />
        <Header />
        <main id={MAIN_CONTENT_ID} className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
