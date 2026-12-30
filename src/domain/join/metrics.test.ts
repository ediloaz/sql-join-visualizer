import { describe, expect, test } from "vitest";
import { createExample } from "./example";
import type { JoinKind } from "./join-kinds";
import { metrics } from "./metrics";
import { runJoin } from "./run-join";
import type { Order102Owner } from "./scenario";

describe("metrics", () => {
  test.each<[JoinKind, Order102Owner, number, number, number]>([
    ["inner", 1, 3, 2, 1],
    ["left", 1, 4, 2, 1],
    ["inner", 2, 3, 3, 0],
    ["left", 2, 3, 3, 0],
  ])(
    "%s with 102 → %d: %d rows, %d matched and %d unmatched customers",
    (kind, order102To, rowsReturned, matched, unmatched) => {
      const { customers, orders } = createExample(order102To);
      const rows = runJoin(kind, customers, orders);
      expect(metrics(customers, orders, rows)).toEqual({
        rowsReturned,
        matchedCustomers: matched,
        unmatchedCustomers: unmatched,
      });
    },
  );

  test("an order without an existing customer matches no one", () => {
    const customers = [{ id: 1, name: "Ana" }];
    const orders = [
      { id: 1, customerId: 999 },
      { id: 2, customerId: null },
    ];
    const rows = runJoin("inner", customers, orders);
    expect(metrics(customers, orders, rows)).toEqual({
      rowsReturned: 0,
      matchedCustomers: 0,
      unmatchedCustomers: 1,
    });
  });

  test("empty tables", () => {
    expect(metrics([], [], [])).toEqual({
      rowsReturned: 0,
      matchedCustomers: 0,
      unmatchedCustomers: 0,
    });
  });
});
