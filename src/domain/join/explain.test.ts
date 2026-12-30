import { describe, expect, test } from "vitest";
import { createExample } from "./example";
import { explain } from "./explain";
import type { JoinKind } from "./join-kinds";
import type { Tables } from "./model";
import { runJoin } from "./run-join";
import {
  DEFAULT_SCENARIO,
  type Order102Owner,
  type Scenario,
  type Selection,
} from "./scenario";

const explainFor = (
  join: JoinKind,
  selection: Selection | null,
  order102To: Order102Owner = 1,
) => {
  const scenario: Scenario = { join, order102To, selection };
  const { customers, orders } = createExample(order102To);
  return explain(scenario, runJoin(join, customers, orders));
};

const customer = (id: number): Selection => ({ type: "customer", id });
const order = (id: number): Selection => ({ type: "order", id });
const row = (key: string): Selection => ({ type: "row", key });

describe("explain without a selection", () => {
  test.each<[JoinKind, string, string, number]>([
    ["inner", "INNER JOIN", "matches-only", 3],
    ["left", "LEFT JOIN", "keeps-unmatched-customers", 4],
  ])("%s: the rule of the JOIN", (join, keyword, rule, rows) => {
    expect(explainFor(join, null)).toEqual({
      kind: "join",
      params: { join, keyword, rule, rows },
    });
  });

  test("a selection that does not exist falls back to the rule", () => {
    expect(explainFor("inner", customer(9)).kind).toBe("join");
    expect(explainFor("inner", order(999)).kind).toBe("join");
    expect(explainFor("inner", row("2-null")).kind).toBe("join");
  });
});

describe("explain a customer", () => {
  test.each<JoinKind>(["inner", "left"])(
    "%s: Ana appears once per matching order",
    (join) => {
      expect(explainFor(join, customer(1))).toEqual({
        kind: "customer-repeated",
        params: {
          customerId: 1,
          customer: "Ana",
          count: 2,
          orderIds: [101, 102],
        },
      });
    },
  );

  test.each<JoinKind>(["inner", "left"])(
    "%s: Sofía has a single match",
    (join) => {
      expect(explainFor(join, customer(3))).toEqual({
        kind: "customer-single",
        params: { customerId: 3, customer: "Sofía", orderId: 103 },
      });
    },
  );

  test("INNER: Luis has no orders, so he is left out", () => {
    expect(explainFor("inner", customer(2))).toEqual({
      kind: "customer-unmatched-dropped",
      params: { customerId: 2, customer: "Luis", keyword: "INNER JOIN" },
    });
  });

  test("LEFT: Luis has no orders, so he is kept with NULL", () => {
    expect(explainFor("left", customer(2))).toEqual({
      kind: "customer-unmatched-kept",
      params: { customerId: 2, customer: "Luis", keyword: "LEFT JOIN" },
    });
  });

  test("with 102 → Luis, Ana and Luis have one match each", () => {
    expect(explainFor("inner", customer(1), 2)).toMatchObject({
      kind: "customer-single",
      params: { orderId: 101 },
    });
    expect(explainFor("left", customer(2), 2)).toMatchObject({
      kind: "customer-single",
      params: { orderId: 102 },
    });
  });
});

describe("explain an order", () => {
  test("a matching order names its customer", () => {
    expect(explainFor("inner", order(102))).toEqual({
      kind: "order-matched",
      params: { orderId: 102, customerId: 1, customer: "Ana" },
    });
    expect(explainFor("inner", order(102), 2)).toMatchObject({
      params: { customerId: 2, customer: "Luis" },
    });
  });

  test.each<JoinKind>(["inner", "left"])(
    "%s: order 104 has a NULL customer_id",
    (join) => {
      expect(explainFor(join, order(104))).toEqual({
        kind: "order-null-customer",
        params: { orderId: 104 },
      });
    },
  );

  test("an order whose customer does not exist", () => {
    const tables: Tables = {
      customers: [{ id: 1, name: "Ana" }],
      orders: [{ id: 105, customerId: 9 }],
    };
    const scenario: Scenario = { ...DEFAULT_SCENARIO, selection: order(105) };
    const rows = runJoin("inner", tables.customers, tables.orders);
    expect(explain(scenario, rows, tables)).toEqual({
      kind: "order-missing-customer",
      params: { orderId: 105, customerId: 9 },
    });
  });
});

describe("explain a result row", () => {
  test("a matched row exists because c.id = o.customer_id", () => {
    expect(explainFor("inner", row("1-102"))).toEqual({
      kind: "row-match",
      params: { customerId: 1, customer: "Ana", orderId: 102 },
    });
  });

  test("LEFT: the row with a NULL order explains why Luis is kept", () => {
    expect(explainFor("left", row("2-null"))).toEqual({
      kind: "customer-unmatched-kept",
      params: { customerId: 2, customer: "Luis", keyword: "LEFT JOIN" },
    });
  });

  test("a row with only an order explains why the order matches nothing", () => {
    const order104 = { id: 104, customerId: null };
    const tables: Tables = { customers: [], orders: [order104] };
    const scenario: Scenario = {
      ...DEFAULT_SCENARIO,
      selection: row("null-104"),
    };
    const rows = [{ key: "null-104", customer: null, order: order104 }];
    expect(explain(scenario, rows, tables)).toEqual({
      kind: "order-null-customer",
      params: { orderId: 104 },
    });
  });
});
