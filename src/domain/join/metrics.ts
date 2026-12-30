import { matchesOn } from "./condition";
import type { Customer, JoinRow, Order } from "./model";

export interface JoinMetrics {
  readonly rowsReturned: number;
  /** Customers with at least one order that meets the `ON` condition. */
  readonly matchedCustomers: number;
  readonly unmatchedCustomers: number;
}

export function metrics(
  customers: readonly Customer[],
  orders: readonly Order[],
  rows: readonly JoinRow[],
): JoinMetrics {
  const matchedCustomers = customers.filter((customer) =>
    orders.some((order) => matchesOn(customer, order)),
  ).length;
  return {
    rowsReturned: rows.length,
    matchedCustomers,
    unmatchedCustomers: customers.length - matchedCustomers,
  };
}
