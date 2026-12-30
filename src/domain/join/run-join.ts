import { matchesOn } from "./condition";
import { JOIN_KINDS, type JoinKind } from "./join-kinds";
import { type Customer, type JoinRow, type Order, rowKey } from "./model";

/** Ascending, with `null` last (as PostgreSQL sorts `ORDER BY ... ASC`). */
function compareNullsLast(a: number | null, b: number | null) {
  if (a === b) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return a - b;
}

/**
 * `customers c <kind> JOIN orders o ON c.id = o.customer_id ORDER BY c.id, o.id`: one row per match, no DISTINCT,
 * each row with its source rows and a stable key.
 */
export function runJoin(
  kind: JoinKind,
  customers: readonly Customer[],
  orders: readonly Order[],
): JoinRow[] {
  return JOIN_KINDS[kind]
    .strategy(customers, orders, matchesOn)
    .map(({ customer, order }) => ({
      key: rowKey(customer?.id ?? null, order?.id ?? null),
      customer,
      order,
    }))
    .sort(
      (a, b) =>
        compareNullsLast(a.customer?.id ?? null, b.customer?.id ?? null) ||
        compareNullsLast(a.order?.id ?? null, b.order?.id ?? null),
    );
}
