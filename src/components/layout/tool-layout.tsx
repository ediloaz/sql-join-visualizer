import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";
import { cx } from "@/components/ui/cx";
import { PageHeading } from "@/components/ui/page-heading";
import { Section } from "@/components/ui/section";

export interface ToolLayoutProps {
  title: ReactNode;
  description?: ReactNode;
  eyebrow?: ReactNode;
  /** The form or controls of the tool. */
  tool: ReactNode;
  /** Shown beside the tool on wide screens and under it on phones. */
  results?: ReactNode;
  resultsTitle?: ReactNode;
  /** Explanatory copy with its own `<h2>`s; plain HTML gets the reading styles. */
  info?: ReactNode;
  /** Usually an `Accordion`. */
  faq?: ReactNode;
  faqTitle?: ReactNode;
  /** Links to sibling tools. */
  related?: ReactNode;
  relatedTitle?: ReactNode;
}

/**
 * Page of a tool: heading, tool, results, information, FAQ and related tools. Every zone but the tool is optional;
 * for a different order, compose `PageHeading`, `Section` and `Container` directly.
 */
export function ToolLayout({
  title,
  description,
  eyebrow,
  tool,
  results,
  resultsTitle = "Resultado",
  info,
  faq,
  faqTitle = "Preguntas frecuentes",
  related,
  relatedTitle = "Herramientas relacionadas",
}: ToolLayoutProps) {
  return (
    <Container className="py-10 sm:py-14">
      <PageHeading title={title} description={description} eyebrow={eyebrow} />

      <div
        className={cx(
          "mt-8 grid gap-5 sm:mt-10",
          results !== undefined &&
            "lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-start",
        )}
      >
        <div className="min-w-0 rounded-xl bg-surface p-5 shadow-sm ring-1 ring-line sm:p-7">
          {tool}
        </div>
        {results !== undefined ? (
          <Section
            title={resultsTitle}
            className="min-w-0 rounded-xl bg-sunken p-5 sm:p-7"
          >
            {results}
          </Section>
        ) : null}
      </div>

      {info !== undefined ? (
        <div className="prose-content mt-16">{info}</div>
      ) : null}
      {faq !== undefined ? (
        <Section title={faqTitle} className="mt-16 max-w-narrow">
          {faq}
        </Section>
      ) : null}
      {related !== undefined ? (
        <Section title={relatedTitle} className="mt-16">
          {related}
        </Section>
      ) : null}
    </Container>
  );
}
