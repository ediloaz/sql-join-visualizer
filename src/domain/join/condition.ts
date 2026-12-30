import type { Customer, Order } from "./model";

/** SQL `=`: a comparison with `NULL` is never true, not even `NULL = NULL`. */
export function sqlEquals(a: number | null, b: number | null) {
  return a !== null && b !== null && a === b;
}

/** The `ON c.id = o.customer_id` condition of the query. */
export function matchesOn(customer: Customer, order: Order) {
  return sqlEquals(customer.id, order.customerId);
}

export type JoinCondition = (customer: Customer, order: Order) => boolean;
