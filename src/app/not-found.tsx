import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { buttonClasses } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { en } from "@/i18n/en";
import { es } from "@/i18n/es";
import { LANG_PATHS } from "@/i18n/routing";
import { SiteDocument } from "./site-document";

// Next.js already marks a not-found page `noindex`.
export const metadata: Metadata = {
  title: { absolute: `${en.notFound.title} · ${siteConfig.name}` },
};

/**
 * The 404 of every unknown address. The root layout renders no document, so this page is a whole one; it speaks both
 * languages because the address does not say which one was meant.
 */
export default function NotFound() {
  return (
    <SiteDocument lang="en">
      <Container className="py-16 sm:py-24">
        <p className="font-mono text-sm font-semibold text-primary-ink">404</p>
        <h1 className="mt-2 text-2xl font-bold text-ink sm:text-3xl">
          {en.notFound.title}
        </h1>
        <p className="mt-2 text-ink-muted sm:text-lg">{en.notFound.lead}</p>
        <p lang="es" className="mt-1 text-ink-muted">
          {es.notFound.title}. {es.notFound.lead}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={LANG_PATHS.en} className={buttonClasses()}>
            {en.notFound.back}
          </a>
          <a
            href={LANG_PATHS.es}
            hrefLang="es"
            lang="es"
            className={buttonClasses({ variant: "secondary" })}
          >
            {es.notFound.back}
          </a>
        </div>
      </Container>
    </SiteDocument>
  );
}
