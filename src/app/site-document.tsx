import type { ReactNode } from "react";
import { LanguageSwitch } from "@/components/join/language-switch";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { MAIN_CONTENT_ID, SkipLink } from "@/components/layout/skip-link";
import { ThemeScript } from "@/components/shared/theme-script";
import type { Lang } from "@/domain/join/fragment";
import { DICTIONARIES } from "@/i18n/dictionaries";
import { LANG_PATHS } from "@/i18n/routing";
import { codeFont, headingFont, textFont } from "./fonts";
import "./globals.css";

/**
 * The whole document of a page in one language: `<html lang>`, skip link, header, main and footer. Each language has
 * its own layout around it, because the prerendered `<html>` must already carry the right `lang`.
 */
export function SiteDocument({
  lang,
  children,
}: {
  lang: Lang;
  children: ReactNode;
}) {
  const t = DICTIONARIES[lang];
  return (
    // The theme script sets `data-theme` on `<html>` before hydration.
    <html
      lang={lang}
      className={`${textFont.variable} ${headingFont.variable} ${codeFont.variable}`}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body className="flex min-h-dvh flex-col">
        <SkipLink label={t.chrome.skipToContent} />
        <Header
          themeLabels={t.chrome.theme}
          homeHref={LANG_PATHS[lang]}
          actions={<LanguageSwitch lang={lang} labels={t.chrome.language} />}
        />
        <main id={MAIN_CONTENT_ID} className="flex-1">
          {children}
        </main>
        <Footer labels={t.chrome.footer} links={t.chrome.footerLinks} />
      </body>
    </html>
  );
}
