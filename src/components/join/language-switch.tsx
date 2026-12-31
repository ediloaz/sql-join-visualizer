"use client";

import type { MouseEvent } from "react";
import { cx } from "@/components/ui/cx";
import { LANGS, type Lang } from "@/domain/join/fragment";
import type { Dictionary } from "@/i18n/en";
import { LANG_PATHS } from "@/i18n/routing";
import { hrefKeepingHash } from "./scenario-url";

/**
 * Links to the page in each language. The prerendered `href` is the bare route; on click it takes the scenario of the
 * address bar along, so switching language keeps the example as it is. Plain links, so the other page loads whole,
 * with its own `<html lang>`.
 */
export function LanguageSwitch({
  lang,
  labels,
}: {
  lang: Lang;
  labels: Dictionary["chrome"]["language"];
}) {
  const keepScenario =
    (target: Lang) => (event: MouseEvent<HTMLAnchorElement>) => {
      event.currentTarget.href = hrefKeepingHash(target, window.location.hash);
    };

  return (
    <nav aria-label={labels.legend} className="shrink-0">
      <ul className="flex gap-0.5 rounded-pill bg-sunken p-0.5 ring-1 ring-line ring-inset">
        {LANGS.map((option) => {
          const current = option === lang;
          return (
            <li key={option}>
              <a
                href={LANG_PATHS[option]}
                hrefLang={option}
                lang={option}
                aria-current={current ? "page" : undefined}
                onClick={current ? undefined : keepScenario(option)}
                className={cx(
                  "grid h-control min-w-control place-items-center rounded-pill px-2 font-mono text-xs font-semibold tracking-wide uppercase transition-colors sm:h-9 sm:min-w-9",
                  current
                    ? "bg-surface text-primary-ink shadow-xs"
                    : "text-ink-muted hover:text-ink",
                )}
              >
                <span aria-hidden>{option}</span>
                <span className="sr-only">{labels.names[option]}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
