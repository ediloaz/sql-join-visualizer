import { useId } from "react";
import type { JoinMetrics } from "@/domain/join/metrics";
import type { JoinRow } from "@/domain/join/model";
import type { Selection } from "@/domain/join/scenario";
import type { Dictionary } from "@/i18n/en";
import {
  DataTable,
  NullValue,
  RelationChip,
  SelectableRow,
} from "./data-table";
import { type Highlight, rowState } from "./relations";

function Metrics({
  t,
  totals,
}: {
  t: Dictionary["metrics"];
  totals: JoinMetrics;
}) {
  const items = [
    [t.rowsReturned, totals.rowsReturned],
    [t.matchedCustomers, totals.matchedCustomers],
    [t.unmatchedCustomers, totals.unmatchedCustomers],
  ] as const;
  return (
    <dl
      aria-label={t.label}
      className="flex flex-wrap gap-x-4 gap-y-1 px-1 text-xs text-ink-muted"
    >
      {items.map(([label, value]) => (
        <div key={label} className="flex items-baseline gap-1.5">
          <dt>{label}</dt>
          <dd
            // A new node per value: the figure that changed plays the entry animation.
            key={value}
            className="animate-row-in font-mono text-[0.8125rem] font-semibold text-ink tabular-nums"
          >
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** The rows of the query, one per match, with their metrics. */
export function ResultTable({
  t,
  tm,
  rows,
  totals,
  hues,
  selection,
  highlight,
  onSelect,
}: {
  t: Dictionary["tables"];
  tm: Dictionary["metrics"];
  rows: readonly JoinRow[];
  totals: JoinMetrics;
  hues: ReadonlyMap<number, string>;
  selection: Selection | null;
  highlight: Highlight;
  onSelect: (selection: Selection) => void;
}) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="min-w-0">
      <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id={titleId} className="px-1 text-sm font-semibold text-ink">
          {t.result}
        </h2>
        <Metrics t={tm} totals={totals} />
      </div>
      <DataTable
        labelledBy={titleId}
        columns={[t.columns.id, t.columns.name, t.columns.orderId]}
      >
        {rows.map((row) => {
          const { key, customer, order } = row;
          const selected = selection?.type === "row" && selection.key === key;
          const complete = customer !== null && order !== null;
          const hue = (complete && customer && hues.get(customer.id)) || "none";
          return (
            <SelectableRow
              key={key}
              enters
              label={t.selectRow(customer?.name ?? t.null, order?.id ?? null)}
              state={rowState(highlight, highlight.rows.has(key), selected)}
              hue={hue}
              dashed={!complete}
              selected={selected}
              onSelect={() => onSelect({ type: "row", key })}
              buttonCell={1}
              cells={[
                customer ? (
                  customer.id
                ) : (
                  <NullValue key="id">{t.null}</NullValue>
                ),
                customer ? (
                  <RelationChip key="name" hue={hue}>
                    {customer.name}
                  </RelationChip>
                ) : (
                  <NullValue key="name">{t.null}</NullValue>
                ),
                order ? order.id : <NullValue key="order">{t.null}</NullValue>,
              ]}
            />
          );
        })}
      </DataTable>
    </section>
  );
}
