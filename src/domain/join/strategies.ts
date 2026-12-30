import type { JoinCondition } from "./condition";
import type { Customer, JoinPair, Order } from "./model";

/** How a kind of JOIN pairs the rows of both tables; the result is sorted afterwards, so order does not matter. */
export type JoinStrategy = (
  customers: readonly Customer[],
  orders: readonly Order[],
  matches: JoinCondition,
) => readonly JoinPair[];

const matchesOf = (
  customer: Customer,
  orders: readonly Order[],
  matches: JoinCondition,
): JoinPair[] =>
  orders
    .filter((order) => matches(customer, order))
    .map((order) => ({ customer, order }));

/** INNER JOIN: one pair per match, and nothing for a row without a match. */
export const innerStrategy: JoinStrategy = (customers, orders, matches) =>
  customers.flatMap((customer) => matchesOf(customer, orders, matches));

/** LEFT JOIN: the INNER pairs, plus every customer without a match paired with `null`. */
export const leftStrategy: JoinStrategy = (customers, orders, matches) =>
  customers.flatMap((customer) => {
    const pairs = matchesOf(customer, orders, matches);
    return pairs.length > 0 ? pairs : [{ customer, order: null }];
  });
