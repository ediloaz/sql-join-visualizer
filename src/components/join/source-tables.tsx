"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cx } from "@/components/ui/cx";
import type { JoinRow, Tables } from "@/domain/join/model";
import type { Selection } from "@/domain/join/scenario";
import type { Dictionary } from "@/i18n/en";
import {
  DataTable,
  NullValue,
  RelationChip,
  SelectableRow,
  Swatch,
} from "./data-table";
import { type Highlight, rowState } from "./relations";

/** Where a source row meets the gutter between the tables, relative to the tables' box. */
interface Anchor {
  readonly left: number;
  readonly right: number;
  readonly y: number;
}

interface Layout {
  readonly width: number;
  readonly height: number;
  readonly anchors: ReadonlyMap<string, Anchor>;
}

const customerAnchor = (id: number) => `c${id}`;
const orderAnchor = (id: number) => `o${id}`;

/** Gap between a row and the end of its connector, and length of the stub of a row without a match. */
const PORT_GAP = 6;
const STUB = 18;

/** Measures the rows on every resize (the observer also reports once on start, after hydration). */
function useRowLayout() {
  const box = useRef<HTMLDivElement>(null);
  const rows = useRef(new Map<string, HTMLTableRowElement>());
  const [layout, setLayout] = useState<Layout | null>(null);

  useEffect(() => {
    const container = box.current;
    if (!container || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      const origin = container.getBoundingClientRect();
      const anchors = new Map<string, Anchor>();
      rows.current.forEach((row, id) => {
        const rect = row.getBoundingClientRect();
        anchors.set(id, {
          left: rect.left - origin.left,
          right: rect.right - origin.left,
          y: rect.top - origin.top + rect.height / 2,
        });
      });
      setLayout({ width: origin.width, height: origin.height, anchors });
    });
    observer.observe(container);
    rows.current.forEach((row) => observer.observe(row));
    return () => observer.disconnect();
  }, []);

  const register = (id: string) => (row: HTMLTableRowElement | null) => {
    if (!row) return;
    rows.current.set(id, row);
    return () => {
      rows.current.delete(id);
    };
  };

  return { box, layout, register };
}

function Connectors({
  layout,
  rows,
  tables,
  hues,
  highlight,
}: {
  layout: Layout;
  rows: readonly JoinRow[];
  tables: Tables;
  hues: ReadonlyMap<number, string>;
  highlight: Highlight;
}) {
  const { anchors } = layout;
  const linked = new Set<string>();
  const pairs = rows.flatMap(({ key, customer, order }) => {
    if (!customer || !order) return [];
    const fromId = customerAnchor(customer.id);
    const toId = orderAnchor(order.id);
    linked.add(fromId).add(toId);
    const from = anchors.get(fromId);
    const to = anchors.get(toId);
    return from && to ? [{ key, from, to, customerId: customer.id }] : [];
  });
  // A row without a match ends in a short dashed stub on its side of the gutter.
  const stubs = [
    ...tables.customers.map(({ id }) => ({
      id: customerAnchor(id),
      side: "right" as const,
    })),
    ...tables.orders.map(({ id }) => ({
      id: orderAnchor(id),
      side: "left" as const,
    })),
  ].flatMap(({ id, side }) => {
    const anchor = anchors.get(id);
    return anchor && !linked.has(id) ? [{ id, side, anchor }] : [];
  });

  return (
    <svg
      aria-hidden
      width={layout.width}
      height={layout.height}
      className="pointer-events-none absolute inset-0 hidden overflow-visible md:block"
    >
      {stubs.map(({ id, side, anchor }) => {
        const start =
          side === "right" ? anchor.right + PORT_GAP : anchor.left - PORT_GAP;
        const end = side === "right" ? start + STUB : start - STUB;
        return (
          <g
            key={id}
            className={cx(
              "transition-opacity duration-(--motion-base)",
              highlight.active && "opacity-40",
            )}
          >
            <line
              x1={start}
              y1={anchor.y}
              x2={end}
              y2={anchor.y}
              strokeDasharray="3 3"
              className="stroke-line-strong"
              strokeWidth={1.5}
            />
            <circle
              cx={end}
              cy={anchor.y}
              r={3}
              className="fill-surface stroke-line-strong"
              strokeWidth={1.5}
            />
          </g>
        );
      })}
      {pairs.map(({ key, from, to, customerId }) => {
        const x1 = from.right + PORT_GAP;
        const x2 = to.left - PORT_GAP;
        const middle = (x1 + x2) / 2;
        const lit = highlight.rows.has(key);
        return (
          <g
            key={key}
            data-rel={hues.get(customerId)}
            className={cx(
              "transition-opacity duration-(--motion-base)",
              highlight.active && !lit && "opacity-20",
            )}
          >
            <path
              d={`M ${x1} ${from.y} C ${middle} ${from.y}, ${middle} ${to.y}, ${x2} ${to.y}`}
              pathLength={1}
              fill="none"
              strokeLinecap="round"
              strokeWidth={lit ? 2.5 : 1.75}
              className="animate-connector-draw stroke-(--rel) transition-[stroke-width] duration-(--motion-fast)"
            />
            <circle cx={x1} cy={from.y} r={3} className="fill-(--rel)" />
            <circle cx={x2} cy={to.y} r={3} className="fill-(--rel)" />
          </g>
        );
      })}
    </svg>
  );
}

function isSelected(
  selection: Selection | null,
  type: "customer" | "order",
  id: number,
) {
  return selection?.type === type && selection.id === id;
}

/** `customers` and `orders` side by side, joined by connectors; stacked on phones, where chips show the relation. */
export function SourceTables({
  t,
  tables,
  rows,
  hues,
  selection,
  highlight,
  onSelect,
}: {
  t: Dictionary["tables"];
  tables: Tables;
  rows: readonly JoinRow[];
  hues: ReadonlyMap<number, string>;
  selection: Selection | null;
  highlight: Highlight;
  onSelect: (selection: Selection) => void;
}) {
  const customersId = useId();
  const ordersId = useId();
  const { box, layout, register } = useRowLayout();

  // Who each order is paired with, read from the result: the engine decides, the tables only show it.
  const owners = new Map(
    rows.flatMap(({ customer, order }) =>
      customer && order ? [[order.id, customer] as const] : [],
    ),
  );
  const matchedCustomers = new Set([...owners.values()].map(({ id }) => id));
  const hueOf = (customerId: number) =>
    (matchedCustomers.has(customerId) && hues.get(customerId)) || "none";

  return (
    <div
      ref={box}
      className="relative grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(3.5rem,6rem)_minmax(0,1fr)] md:gap-0"
    >
      <section aria-labelledby={customersId} className="min-w-0">
        <TableHeading
          id={customersId}
          title={t.customers}
          sql={t.customersSql}
        />
        <DataTable
          labelledBy={customersId}
          columns={[t.columns.id, t.columns.name]}
        >
          {tables.customers.map((customer) => {
            const selected = isSelected(selection, "customer", customer.id);
            const unmatched = !matchedCustomers.has(customer.id);
            return (
              <SelectableRow
                key={customer.id}
                rowRef={register(customerAnchor(customer.id))}
                label={t.selectCustomer(customer.id, customer.name)}
                state={rowState(
                  highlight,
                  highlight.customers.has(customer.id),
                  selected,
                )}
                hue={hueOf(customer.id)}
                dashed={unmatched}
                selected={selected}
                onSelect={() => onSelect({ type: "customer", id: customer.id })}
                cells={[
                  customer.id,
                  <span
                    key="name"
                    className="flex items-center gap-2 font-sans text-sm font-medium"
                  >
                    <Swatch />
                    {customer.name}
                  </span>,
                ]}
              />
            );
          })}
        </DataTable>
      </section>

      <div aria-hidden className="hidden md:block" />

      <section aria-labelledby={ordersId} className="min-w-0">
        <TableHeading id={ordersId} title={t.orders} sql={t.ordersSql} />
        <DataTable
          labelledBy={ordersId}
          columns={[t.columns.id, t.columns.customerId]}
        >
          {tables.orders.map((order) => {
            const selected = isSelected(selection, "order", order.id);
            const owner = owners.get(order.id);
            return (
              <SelectableRow
                key={order.id}
                rowRef={register(orderAnchor(order.id))}
                label={t.selectOrder(order.id)}
                state={rowState(
                  highlight,
                  highlight.orders.has(order.id),
                  selected,
                )}
                hue={owner ? hueOf(owner.id) : "none"}
                dashed={!owner}
                selected={selected}
                onSelect={() => onSelect({ type: "order", id: order.id })}
                cells={[
                  order.id,
                  <span
                    key="customer"
                    className="flex items-center justify-between gap-2"
                  >
                    {order.customerId === null ? (
                      <NullValue>{t.null}</NullValue>
                    ) : (
                      order.customerId
                    )}
                    {owner ? (
                      <RelationChip hue={hueOf(owner.id)} className="md:hidden">
                        {owner.name}
                      </RelationChip>
                    ) : null}
                  </span>,
                ]}
              />
            );
          })}
        </DataTable>
      </section>

      {layout ? (
        <Connectors
          layout={layout}
          rows={rows}
          tables={tables}
          hues={hues}
          highlight={highlight}
        />
      ) : null}
    </div>
  );
}

/** The name of a table and how the query calls it. */
export function TableHeading({
  id,
  title,
  sql,
}: {
  id: string;
  title: string;
  sql: string;
}) {
  return (
    <div className="mb-1 flex items-baseline justify-between gap-3 px-1">
      <h2 id={id} className="text-sm font-semibold text-ink">
        {title}
      </h2>
      <span className="font-mono text-xs text-ink-muted">{sql}</span>
    </div>
  );
}
