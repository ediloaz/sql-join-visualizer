import type { Metadata } from "next";
import { useId } from "react";
import { FaqList } from "@/components/shared/faq-list";
import { JsonLd } from "@/components/shared/json-ld";
import { Container } from "@/components/ui/container";
import { DEFAULT_LANG, LANGS, type Lang } from "@/domain/join/fragment";
import { DICTIONARIES } from "@/i18n/dictionaries";
import { LANG_PATHS, LANGUAGE_ALTERNATES } from "@/i18n/routing";
import { buildMetadata } from "@/seo/metadata";
import { webApplicationNode, websiteNode } from "@/seo/structured-data";
import { JoinVisualizer } from "./join-visualizer";

/** Title, description, canonical, alternates and social cards of the page in a language. */
export function joinPageMetadata(lang: Lang): Metadata {
  const { meta } = DICTIONARIES[lang];
  return buildMetadata({
    title: meta.title,
    description: meta.description,
    path: LANG_PATHS[lang],
    locale: lang,
    siteName: meta.siteName,
    languages: LANGUAGE_ALTERNATES,
    // `/es` has its own card in Spanish, next to its page.
    imageFile: lang !== DEFAULT_LANG,
  });
}

/** The page in a language: compact heading, the tool, its questions and their structured data. */
export function JoinPage({ lang }: { lang: Lang }) {
  const t = DICTIONARIES[lang];
  const faqTitleId = useId();

  return (
    <Container className="py-5 sm:py-8">
      {/* Compact on purpose: the tool, not the heading, fills the first screen. */}
      <div className="mb-4 sm:mb-5">
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">
          {t.page.title}
        </h1>
        <p className="mt-1 text-ink-muted sm:text-lg">{t.page.lead}</p>
      </div>
      <JoinVisualizer lang={lang} />

      <section
        aria-labelledby={faqTitleId}
        className="mt-12 grid gap-x-12 gap-y-5 sm:mt-16 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]"
      >
        <div>
          <h2
            id={faqTitleId}
            className="text-xl font-semibold text-balance text-ink sm:text-2xl"
          >
            {t.faq.title}
          </h2>
          <p className="mt-2 text-ink-muted">{t.faq.lead}</p>
        </div>
        <FaqList faqs={t.faq.items} />
      </section>

      <JsonLd
        nodes={[
          websiteNode({ inLanguage: LANGS }),
          webApplicationNode({
            path: LANG_PATHS[lang],
            name: t.meta.siteName,
            description: t.meta.description,
            category: "EducationalApplication",
            inLanguage: lang,
          }),
        ]}
      />
    </Container>
  );
}
