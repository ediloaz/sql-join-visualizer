import { ArrowRight, Lightbulb, X } from "lucide-react";
import { useId, useRef } from "react";
import { Button } from "@/components/ui/button";
import { cx } from "@/components/ui/cx";
import type { Explanation } from "@/domain/join/explain";
import type { Dictionary } from "@/i18n/en";

/** The ON condition evaluated for the selection, when it is about one order and one customer id. */
function conditionOf(t: Dictionary["explanation"], explanation: Explanation) {
  switch (explanation.kind) {
    case "row-match":
    case "order-matched":
      return {
        values: `${explanation.params.customerId} = ${explanation.params.customerId}`,
        holds: true,
      };
    case "order-null-customer":
      return { values: t.conditionNull, holds: false };
    default:
      return null;
  }
}

/** How to read the tables: the same marks they use, each with its meaning. */
function Legend({ t }: { t: Dictionary["explanation"]["legend"] }) {
  return (
    <div className="mt-auto border-t border-line pt-3">
      <ul
        aria-label={t.title}
        className="flex flex-wrap gap-x-5 gap-y-2 px-1 text-xs text-ink-muted"
      >
        <li className="flex items-center gap-2">
          <span aria-hidden className="flex items-center" data-rel="1">
            <span className="size-1.5 rounded-full bg-(--rel)" />
            <span className="h-0.5 w-5 bg-(--rel)" />
            <span className="size-1.5 rounded-full bg-(--rel)" />
          </span>
          {t.match}
        </li>
        <li className="flex items-center gap-2">
          <span
            aria-hidden
            className="h-3.5 w-6 rounded-sm border border-dashed border-line-strong"
          />
          {t.noMatch}
        </li>
        <li className="flex items-center gap-2">
          <span
            aria-hidden
            className="rounded-sm border border-dashed border-line-strong px-1 font-mono text-[0.625rem] font-semibold"
          >
            {t.nullMark}
          </span>
          {t.null}
        </li>
      </ul>
    </div>
  );
}

/** Puts the explanation of an engine result into words, filled with its params. */
export function explanationText(
  t: Dictionary["explanation"],
  explanation: Explanation,
) {
  // Each branch narrows `params` to its kind; the dictionary has one sentence per kind.
  const sentence = t.kinds[explanation.kind] as (
    params: Explanation["params"],
  ) => string;
  return sentence(explanation.params);
}

/** Why the result looks as it does for the selection, read aloud as it changes. */
export function ExplanationPanel({
  t,
  explanation,
  hasSelection,
  onClear,
}: {
  t: Dictionary["explanation"];
  explanation: Explanation;
  hasSelection: boolean;
  onClear: () => void;
}) {
  const titleId = useId();
  const condition = conditionOf(t, explanation);
  const section = useRef<HTMLElement>(null);

  // The clear button goes away with the selection: focus moves to the panel instead of being lost.
  const clear = () => {
    onClear();
    section.current?.focus();
  };

  return (
    <section
      ref={section}
      tabIndex={-1}
      aria-labelledby={titleId}
      className="flex h-full min-w-0 flex-col gap-3 outline-none"
    >
      <h2
        id={titleId}
        className="flex items-center gap-2 px-1 text-sm font-semibold text-ink"
      >
        <Lightbulb aria-hidden className="size-4 text-primary-ink" />
        {t.title}
      </h2>
      <p
        aria-live="polite"
        className="px-1 text-[0.9375rem] leading-relaxed text-pretty text-ink"
      >
        <span
          key={`${explanation.kind}-${JSON.stringify(explanation.params)}`}
          className="inline-block animate-row-in"
        >
          {explanationText(t, explanation)}
        </span>
      </p>
      {condition ? (
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-md bg-sunken px-3 py-2 font-mono text-xs text-ink-muted ring-1 ring-line ring-inset">
          <span className="font-semibold text-code-keyword">{t.condition}</span>
          <span className="text-ink">{t.conditionSql}</span>
          <ArrowRight aria-hidden className="size-3.5" />
          <span className="text-ink">{condition.values}</span>
          <ArrowRight aria-hidden className="size-3.5" />
          <span
            className={cx(
              "rounded-sm px-1.5 py-0.5 font-semibold",
              condition.holds
                ? "bg-success-soft text-success-ink"
                : "bg-warning-soft text-warning-ink",
            )}
          >
            {condition.holds ? t.conditionTrue : t.conditionUnknown}
          </span>
        </p>
      ) : null}
      {hasSelection ? (
        <div className="flex min-h-control flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-muted">
          <Button
            variant="ghost"
            onClick={clear}
            className="-ml-1 px-3 text-sm"
          >
            <X aria-hidden />
            {t.clear}
          </Button>
          <span className="flex items-center gap-1.5 text-xs">
            <kbd className="rounded-sm bg-sunken px-1.5 py-0.5 font-mono text-[0.6875rem] font-semibold text-ink ring-1 ring-line-strong ring-inset">
              {t.escapeKey}
            </kbd>
            {t.escape}
          </span>
        </div>
      ) : (
        <p className="px-1 text-sm text-ink-muted">{t.hint}</p>
      )}
      <Legend t={t.legend} />
    </section>
  );
}
