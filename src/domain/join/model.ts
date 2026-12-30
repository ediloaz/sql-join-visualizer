/** A row of `customers(id, name)`. */
export interface Customer {
  readonly id: number;
  readonly name: string;
}

/** A row of `orders(id, customer_id)`; `customerId` is `null` for an order without a customer. */
export interface Order {
  readonly id: number;
  readonly customerId: number | null;
}

/** The two source tables of a JOIN. */
export interface Tables {
  readonly customers: readonly Customer[];
  readonly orders: readonly Order[];
}

/** One customer–order pair produced by a JOIN strategy; a side without a match is `null`. */
export interface JoinPair {
  readonly customer: Customer | null;
  readonly order: Order | null;
}

/**
 * One row of the JOIN result. It keeps the source rows it came from, and a `key` that stays the same across renders
 * and scenarios while the pair exists: `"1-101"`, or `"2-null"` for a customer without orders.
 */
export interface JoinRow extends JoinPair {
  readonly key: string;
}

/** The key of the row built from a pair: the customer id and the order id, `null` for a missing side. */
export function rowKey(customerId: number | null, orderId: number | null) {
  return `${customerId ?? "null"}-${orderId ?? "null"}`;
}
