"use client";

import { MessageCircle } from "lucide-react";
import type { ReactNode } from "react";
import { useState, useSyncExternalStore } from "react";
import { ToolLayout } from "@/components/layout/tool-layout";
import { CopyButton } from "@/components/shared/copy-button";
import { ShareButton } from "@/components/shared/share-button";
import { Alert } from "@/components/ui/alert";
import { buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { NumberInput } from "@/components/ui/number-input";
import { ResultCard } from "@/components/ui/result-card";
import { siteConfig } from "@/config/site";
import type {
  Operand,
  OperandError,
  PercentageMode,
} from "@/domain/percentage";
import {
  calculatePercentage,
  MAX_OPERAND,
  readOperand,
} from "@/domain/percentage";
import { formatNumber, formatPercent } from "@/lib/format";
import { shareableUrl, whatsappUrl } from "@/lib/share";
import type { ParamValues } from "@/lib/url-params";
import {
  enumParam,
  numberParam,
  parseParams,
  serializeParams,
} from "@/lib/url-params";
import { PERCENTAGE_PAGE } from "./demo-content";
import { ModePicker } from "./mode-picker";

/** `?modo=variacion&a=80&b=100`. The defaults are the first paint and the clean URL. */
const PARAMS = {
  modo: enumParam<PercentageMode>(
    { of: "de", ratio: "proporcion", change: "variacion" },
    "of",
  ),
  a: numberParam(13, { min: -MAX_OPERAND, max: MAX_OPERAND }),
  b: numberParam(25000, { min: -MAX_OPERAND, max: MAX_OPERAND }),
};

type Params = ParamValues<typeof PARAMS>;

/** What is on screen: the inputs keep the text as typed. */
interface Draft {
  readonly mode: PercentageMode;
  readonly a: string;
  readonly b: string;
}

const FIELDS: Record<
  PercentageMode,
  { a: { label: string; suffix?: string }; b: { label: string } }
> = {
  of: { a: { label: "Porcentaje", suffix: "%" }, b: { label: "Cantidad" } },
  ratio: { a: { label: "Parte" }, b: { label: "Total" } },
  change: { a: { label: "Valor inicial" }, b: { label: "Valor final" } },
};

const OPERAND_ERRORS: Record<OperandError, string> = {
  empty: "Escribí un número.",
  "not-a-number": "Usá solo cifras, con coma o punto para los decimales.",
  "too-large": "Usá un número de hasta un billón, positivo o negativo.",
};

/** Only the modes that divide by a value can fail. */
const DIVISION_BY_ZERO: Partial<Record<PercentageMode, string>> = {
  ratio:
    "Ninguna cantidad es un porcentaje de cero: usá un total distinto de cero.",
  change:
    "Desde cero no hay variación porcentual: usá un valor inicial distinto de cero.",
};

/** Two decimals, or three significant digits for tiny values, so `0,00125` does not read as `0`. */
const num = (value: number) =>
  formatNumber(value, {
    maximumFractionDigits: 2,
    maximumSignificantDigits: 3,
    roundingPriority: "morePrecision",
  });
const pct = (value: number, signed = false) =>
  formatPercent(value, {
    maximumFractionDigits: 2,
    maximumSignificantDigits: 3,
    roundingPriority: "morePrecision",
    signDisplay: signed ? "exceptZero" : "auto",
  });

/** A number from the URL as it would be typed here: `12.5` → `12,5` in `es-CR`. */
const inputText = (value: number) =>
  formatNumber(value, { useGrouping: false, maximumFractionDigits: 20 });

function draftOf(params: Params): Draft {
  return { mode: params.modo, a: inputText(params.a), b: inputText(params.b) };
}

interface Outcome {
  readonly label: string;
  readonly value: string;
  readonly detail: string;
  /** One sentence for screen readers, the clipboard and the shared message. */
  readonly sentence: string;
}

function describe(mode: PercentageMode, a: number, b: number, result: number) {
  switch (mode) {
    case "of":
      return {
        label: `${pct(a)} de ${num(b)}`,
        value: num(result),
        detail: `${num(b)} × ${num(a)} ÷ 100`,
        sentence: `El ${pct(a)} de ${num(b)} es ${num(result)}.`,
      } satisfies Outcome;
    case "ratio":
      return {
        label: `${num(a)} de ${num(b)} es el`,
        value: pct(result),
        detail: `${num(a)} ÷ ${num(b)} × 100`,
        sentence: `${num(a)} es el ${pct(result)} de ${num(b)}.`,
      } satisfies Outcome;
    case "change": {
      const difference = num(Math.abs(b - a));
      return {
        label: `De ${num(a)} a ${num(b)}`,
        value: pct(result, true),
        detail:
          result > 0
            ? `Subió ${difference}.`
            : result < 0
              ? `Bajó ${difference}.`
              : "No cambió.",
        sentence: `De ${num(a)} a ${num(b)} la variación es de ${pct(result, true)}.`,
      } satisfies Outcome;
    }
  }
}

const subscribeToHistory = (onChange: () => void) => {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
};
const readSearch = () => window.location.search;
const readOrigin = () => window.location.origin;
/** The prerender has no query: it shows the defaults, and the client reads the URL once hydrated. */
const noSearch = () => "";
const productionOrigin = () => siteConfig.url;

const errorOf = (operand: Operand) =>
  operand.ok ? undefined : OPERAND_ERRORS[operand.error];

export interface PercentageCalculatorProps {
  /** Static content rendered on the server and passed through. */
  info?: ReactNode;
  faq?: ReactNode;
}

/**
 * The demo: three percentage calculations with inline validation, the state in the URL (`replaceState`, so it adds no
 * history) and the result to copy or share. The static HTML carries the default result.
 */
export function PercentageCalculator({ info, faq }: PercentageCalculatorProps) {
  const search = useSyncExternalStore(subscribeToHistory, readSearch, noSearch);
  const origin = useSyncExternalStore(
    subscribeToHistory,
    readOrigin,
    productionOrigin,
  );
  // `null` until the person changes something: until then the URL decides.
  const [edited, setEdited] = useState<Draft | null>(null);
  const draft = edited ?? draftOf(parseParams(PARAMS, search));

  const a = readOperand(draft.a);
  const b = readOperand(draft.b);
  const fields = FIELDS[draft.mode];

  const update = (change: Partial<Draft>) => {
    const next = { ...draft, ...change };
    setEdited(next);
    const nextA = readOperand(next.a);
    const nextB = readOperand(next.b);
    // An invalid field keeps the last valid calculation in the address.
    if (!nextA.ok || !nextB.ok) return;
    const query = serializeParams(PARAMS, {
      modo: next.mode,
      a: nextA.value,
      b: nextB.value,
    });
    const { pathname, hash } = window.location;
    window.history.replaceState(
      null,
      "",
      `${pathname}${query ? `?${query}` : ""}${hash}`,
    );
  };

  let results: ReactNode;
  let announcement = "";
  if (!a.ok || !b.ok) {
    results = (
      <EmptyState
        title="Faltan datos"
        description="Corregí los valores marcados para ver el resultado."
      />
    );
  } else {
    const result = calculatePercentage(draft.mode, a.value, b.value);
    if (!result.ok) {
      announcement =
        DIVISION_BY_ZERO[draft.mode] ?? "Estos valores no tienen resultado.";
      results = (
        <Alert tone="warning" title="No se puede calcular">
          {announcement}
        </Alert>
      );
    } else {
      const outcome = describe(draft.mode, a.value, b.value, result.value);
      announcement = outcome.sentence;
      const query = serializeParams(PARAMS, {
        modo: draft.mode,
        a: a.value,
        b: b.value,
      });
      const url = shareableUrl(origin, "/", query);
      results = (
        <ResultCard
          emphasis
          label={outcome.label}
          value={outcome.value}
          detail={outcome.detail}
          actions={
            <>
              <CopyButton
                text={outcome.sentence}
                label="Copiar resultado"
                copiedMessage="Resultado copiado."
              />
              {siteConfig.features.share ? (
                <>
                  <ShareButton
                    data={{
                      title: PERCENTAGE_PAGE.title,
                      text: outcome.sentence,
                      url,
                    }}
                  />
                  <a
                    href={whatsappUrl(`${outcome.sentence} ${url}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonClasses({ variant: "secondary" })}
                  >
                    <MessageCircle aria-hidden />
                    WhatsApp
                    <span className="sr-only"> (se abre en otra pestaña)</span>
                  </a>
                </>
              ) : null}
            </>
          }
        />
      );
    }
  }

  return (
    <ToolLayout
      eyebrow={PERCENTAGE_PAGE.eyebrow}
      title={PERCENTAGE_PAGE.title}
      description={PERCENTAGE_PAGE.description}
      tool={
        <form
          className="space-y-6"
          aria-label="Datos del cálculo"
          onSubmit={(event) => event.preventDefault()}
        >
          <ModePicker
            value={draft.mode}
            onChange={(mode) => update({ mode })}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <NumberInput
              label={fields.a.label}
              suffix={fields.a.suffix}
              value={draft.a}
              onValueChange={(text) => update({ a: text })}
              error={errorOf(a)}
            />
            <NumberInput
              label={fields.b.label}
              value={draft.b}
              onValueChange={(text) => update({ b: text })}
              error={errorOf(b)}
            />
          </div>
        </form>
      }
      results={
        <>
          {results}
          <p className="sr-only" aria-live="polite">
            {announcement}
          </p>
        </>
      }
      info={info}
      faq={faq}
    />
  );
}
