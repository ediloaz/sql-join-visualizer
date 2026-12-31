import type { Customer, JoinRow } from "@/domain/join/model";
import type { Selection } from "@/domain/join/scenario";

/** How a row looks against the current selection. */
export type RowState = "idle" | "selected" | "related" | "dimmed";

/** What the selection reaches: itself and the rows of the other tables it is joined with. */
export interface Highlight {
  readonly active: boolean;
  readonly customers: ReadonlySet<number>;
  readonly orders: ReadonlySet<number>;
  readonly rows: ReadonlySet<string>;
}

/**
 * Follows the selection through the result rows: a customer reaches the orders it was paired with, an order its
 * customer, a row both sides. It reads the rows the engine returned; it never evaluates the JOIN itself.
 */
export function highlightOf(
  selection: Selection | null,
  rows: readonly JoinRow[],
): Highlight {
  const touched = rows.filter((row) => {
    switch (selection?.type) {
      case "customer":
        return row.customer?.id === selection.id;
      case "order":
        return row.order?.id === selection.id;
      case "row":
        return row.key === selection.key;
      default:
        return false;
    }
  });
  const customers = new Set(
    touched.flatMap((row) => (row.customer ? [row.customer.id] : [])),
  );
  const orders = new Set(
    touched.flatMap((row) => (row.order ? [row.order.id] : [])),
  );
  if (selection?.type === "customer") customers.add(selection.id);
  if (selection?.type === "order") orders.add(selection.id);
  return {
    active: selection !== null,
    customers,
    orders,
    rows: new Set(touched.map((row) => row.key)),
  };
}

export function rowState(
  highlight: Highlight,
  related: boolean,
  selected: boolean,
): RowState {
  if (!highlight.active) return "idle";
  if (selected) return "selected";
  return related ? "related" : "dimmed";
}

/** The number of relation hues in the theme (`--color-rel-1` …). */
const RELATION_HUES = 3;

/** The hue of each customer, by position, as `data-rel` expects it. */
export function relationHues(customers: readonly Customer[]) {
  return new Map(
    customers.map((customer, index) => [
      customer.id,
      String((index % RELATION_HUES) + 1),
    ]),
  );
}
