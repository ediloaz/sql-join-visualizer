import { matchesOn } from "./condition";
import { createExample } from "./example";
import {
  JOIN_KINDS,
  type JoinExplanationKey,
  type JoinKind,
} from "./join-kinds";
import type { Customer, JoinRow, Order, Tables } from "./model";
import type { Scenario } from "./scenario";

/**
 * Why the result looks the way it does for the current selection, as data: the UI picks the sentence by `kind` and
 * fills it with `params`, so the engine never holds user-facing text.
 */
export type Explanation =
  /** Nothing (or something that no longer exists) is selected: the rule of the JOIN. */
  | {
      readonly kind: "join";
      readonly params: {
        readonly join: JoinKind;
        readonly keyword: string;
        readonly rule: JoinExplanationKey;
        readonly rows: number;
      };
    }
  /** The customer appears once per matching order. */
  | {
      readonly kind: "customer-repeated";
      readonly params: {
        readonly customerId: number;
        readonly customer: string;
        readonly count: number;
        readonly orderIds: readonly number[];
      };
    }
  | {
      readonly kind: "customer-single";
      readonly params: {
        readonly customerId: number;
        readonly customer: string;
        readonly orderId: number;
      };
    }
  /** No order matches and the JOIN keeps the customer with `NULL` order columns (LEFT). */
  | {
      readonly kind: "customer-unmatched-kept";
      readonly params: {
        readonly customerId: number;
        readonly customer: string;
        readonly keyword: string;
      };
    }
  /** No order matches and the JOIN leaves the customer out (INNER). */
  | {
      readonly kind: "customer-unmatched-dropped";
      readonly params: {
        readonly customerId: number;
        readonly customer: string;
        readonly keyword: string;
      };
    }
  | {
      readonly kind: "order-matched";
      readonly params: {
        readonly orderId: number;
        readonly customerId: number;
        readonly customer: string;
      };
    }
  /** `customer_id` is `NULL`, and `NULL` never equals anything. */
  | {
      readonly kind: "order-null-customer";
      readonly params: { readonly orderId: number };
    }
  /** `customer_id` points to a customer that does not exist. */
  | {
      readonly kind: "order-missing-customer";
      readonly params: {
        readonly orderId: number;
        readonly customerId: number;
      };
    }
  /** A result row with both sides: it exists because `c.id = o.customer_id`. */
  | {
      readonly kind: "row-match";
      readonly params: {
        readonly customerId: number;
        readonly customer: string;
        readonly orderId: number;
      };
    };

export type ExplanationKind = Explanation["kind"];

function explainCustomer(
  customer: Customer,
  join: JoinKind,
  rows: readonly JoinRow[],
): Explanation {
  const own = rows.filter((row) => row.customer?.id === customer.id);
  const orderIds = own.flatMap((row) => (row.order ? [row.order.id] : []));
  const base = { customerId: customer.id, customer: customer.name };
  const [only] = orderIds;
  if (orderIds.length > 1) {
    return {
      kind: "customer-repeated",
      params: { ...base, count: orderIds.length, orderIds },
    };
  }
  if (only !== undefined) {
    return { kind: "customer-single", params: { ...base, orderId: only } };
  }
  const { keyword } = JOIN_KINDS[join];
  return own.length > 0
    ? { kind: "customer-unmatched-kept", params: { ...base, keyword } }
    : { kind: "customer-unmatched-dropped", params: { ...base, keyword } };
}

function explainOrder(order: Order, tables: Tables): Explanation {
  if (order.customerId === null) {
    return { kind: "order-null-customer", params: { orderId: order.id } };
  }
  const owner = tables.customers.find((customer) => matchesOn(customer, order));
  if (!owner) {
    return {
      kind: "order-missing-customer",
      params: { orderId: order.id, customerId: order.customerId },
    };
  }
  return {
    kind: "order-matched",
    params: { orderId: order.id, customerId: owner.id, customer: owner.name },
  };
}

function explainRow(
  row: JoinRow,
  join: JoinKind,
  rows: readonly JoinRow[],
  tables: Tables,
): Explanation | null {
  const { customer, order } = row;
  if (customer && order) {
    return {
      kind: "row-match",
      params: {
        customerId: customer.id,
        customer: customer.name,
        orderId: order.id,
      },
    };
  }
  // A row with one side only says the same as selecting that side: why it has no match.
  if (customer) return explainCustomer(customer, join, rows);
  return order ? explainOrder(order, tables) : null;
}

function explainSelection(
  { join, selection }: Scenario,
  rows: readonly JoinRow[],
  tables: Tables,
): Explanation | null {
  switch (selection?.type) {
    case "customer": {
      const customer = tables.customers.find(({ id }) => id === selection.id);
      return customer ? explainCustomer(customer, join, rows) : null;
    }
    case "order": {
      const order = tables.orders.find(({ id }) => id === selection.id);
      return order ? explainOrder(order, tables) : null;
    }
    case "row": {
      const row = rows.find(({ key }) => key === selection.key);
      return row ? explainRow(row, join, rows, tables) : null;
    }
    default:
      return null;
  }
}

/**
 * The explanation for the selection of a scenario, given the rows `runJoin` returned for it. `tables` defaults to the
 * example of the scenario.
 */
export function explain(
  scenario: Scenario,
  rows: readonly JoinRow[],
  tables: Tables = createExample(scenario.order102To),
): Explanation {
  const { keyword, explanationKey } = JOIN_KINDS[scenario.join];
  return (
    explainSelection(scenario, rows, tables) ?? {
      kind: "join",
      params: {
        join: scenario.join,
        keyword,
        rule: explanationKey,
        rows: rows.length,
      },
    }
  );
}
