"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useMemo, useReducer } from "react";
import { Button } from "@/components/ui/button";
import { Toggle } from "@/components/ui/toggle";
import { createExample } from "@/domain/join/example";
import { explain } from "@/domain/join/explain";
import { metrics } from "@/domain/join/metrics";
import { runJoin } from "@/domain/join/run-join";
import type { Selection } from "@/domain/join/scenario";
import { DICTIONARIES, type DictionaryLang } from "@/i18n/dictionaries";
import { ExplanationPanel } from "./explanation-panel";
import { JoinKindPicker } from "./join-kind-picker";
import { highlightOf, relationHues } from "./relations";
import { ResultTable } from "./result-table";
import { scenarioReducer } from "./scenario-reducer";
import { ShareBar } from "./share-bar";
import { SourceTables } from "./source-tables";
import { SqlBlock } from "./sql-block";
import { UNREAD_SCENARIO, useScenarioFragment } from "./use-scenario-fragment";

const PANE = "min-w-0 border-line p-4 sm:p-5";

/**
 * The whole tool. Its only state is the scenario (JOIN, owner of order 102, selection); the rows, the explanation,
 * the metrics and the highlight are derived from it on every change, so they can never disagree. The URL fragment
 * mirrors the scenario, so the address is always a shareable link.
 */
export function JoinVisualizer({ lang }: { lang: DictionaryLang }) {
  const t = DICTIONARIES[lang];
  const [scenario, dispatch] = useReducer(scenarioReducer, UNREAD_SCENARIO);
  const { join, order102To, selection } = scenario;
  useScenarioFragment(lang, scenario, dispatch);

  const tables = useMemo(() => createExample(order102To), [order102To]);
  const rows = useMemo(
    () => runJoin(join, tables.customers, tables.orders),
    [join, tables],
  );
  const explanation = useMemo(
    () => explain(scenario, rows, tables),
    [scenario, rows, tables],
  );
  const totals = useMemo(
    () => metrics(tables.customers, tables.orders, rows),
    [tables, rows],
  );
  const highlight = useMemo(
    () => highlightOf(selection, rows),
    [selection, rows],
  );
  const hues = useMemo(() => relationHues(tables.customers), [tables]);

  useEffect(() => {
    if (!selection) return;
    const clearOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") dispatch({ type: "clear-selection" });
    };
    document.addEventListener("keydown", clearOnEscape);
    return () => document.removeEventListener("keydown", clearOnEscape);
  }, [selection]);

  const select = (next: Selection) =>
    dispatch({ type: "toggle-selection", selection: next });

  return (
    <div className="rounded-xl bg-surface shadow-sm ring-1 ring-line">
      <div className="flex flex-col gap-3 border-b border-line p-3 sm:p-4 md:flex-row md:items-center md:justify-between">
        <JoinKindPicker
          t={t.controls}
          value={join}
          onChange={(next) => dispatch({ type: "set-join", join: next })}
        />
        <div className="flex flex-wrap items-center justify-end gap-x-6 gap-y-2">
          <Toggle
            label={t.controls.move102}
            description={t.controls.move102Hint}
            checked={order102To === 2}
            onChange={(event) =>
              dispatch({
                type: "set-order-102",
                owner: event.currentTarget.checked ? 2 : 1,
              })
            }
            className="min-w-0 basis-full sm:basis-auto [&_label]:text-sm [&_p]:text-xs"
          />
          <Button
            variant="secondary"
            onClick={() => dispatch({ type: "reset" })}
            className="px-4 text-sm"
          >
            <RotateCcw aria-hidden />
            {t.controls.reset}
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className={`${PANE} lg:border-r`}>
          <SourceTables
            t={t.tables}
            tables={tables}
            rows={rows}
            hues={hues}
            selection={selection}
            highlight={highlight}
            onSelect={select}
          />
        </div>
        <div className={`${PANE} border-t lg:border-t-0`}>
          <ExplanationPanel
            t={t.explanation}
            explanation={explanation}
            hasSelection={selection !== null}
            onClear={() => dispatch({ type: "clear-selection" })}
          />
        </div>
        <div className={`${PANE} border-t lg:border-r`}>
          <ResultTable
            t={t.tables}
            tm={t.metrics}
            rows={rows}
            totals={totals}
            hues={hues}
            selection={selection}
            highlight={highlight}
            onSelect={select}
          />
        </div>
        <div className={`${PANE} border-t`}>
          <SqlBlock t={t.sql} join={join} />
        </div>
      </div>
      <ShareBar
        t={t.share}
        siteName={t.meta.siteName}
        lang={lang}
        scenario={scenario}
        explanation={explanation}
      />
    </div>
  );
}
