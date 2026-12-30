import { describe, expect, test } from "vitest";
import { createExample } from "./example";
import { JOIN_KIND_IDS, type JoinKind } from "./join-kinds";
import type { Customer, JoinRow, Order } from "./model";
import { runJoin } from "./run-join";
import { ORDER_102_OWNERS, type Order102Owner } from "./scenario";

/** `name·order_id`, as SQL prints it: `Ana·101`, `Luis·NULL`. */
const printed = (rows: readonly JoinRow[]) =>
  rows.map(
    ({ customer, order }) =>
      `${customer?.name ?? "NULL"}·${order?.id ?? "NULL"}`,
  );

const run = (kind: JoinKind, order102To: Order102Owner) => {
  const { customers, orders } = createExample(order102To);
  return runJoin(kind, customers, orders);
};

describe("runJoin on the example (results checked against real SQL)", () => {
  test.each<[string, JoinKind, Order102Owner, string[]]>([
    ["INNER initial", "inner", 1, ["Ana·101", "Ana·102", "Sofía·103"]],
    [
      "LEFT initial",
      "left",
      1,
      ["Ana·101", "Ana·102", "Luis·NULL", "Sofía·103"],
    ],
    ["INNER, 102 → Luis", "inner", 2, ["Ana·101", "Luis·102", "Sofía·103"]],
    ["LEFT, 102 → Luis", "left", 2, ["Ana·101", "Luis·102", "Sofía·103"]],
  ])("%s", (_, kind, order102To, expected) => {
    const rows = run(kind, order102To);
    expect(printed(rows)).toEqual(expected);
    expect(rows).toHaveLength(expected.length);
  });

  test.each(
    JOIN_KIND_IDS.flatMap((kind) =>
      ORDER_102_OWNERS.map((to) => [kind, to] as const),
    ),
  )(
    "order 104 (customer_id NULL) is never in the %s result (102 → %d)",
    (kind, to) => {
      expect(run(kind, to).some(({ order }) => order?.id === 104)).toBe(false);
    },
  );

  test("one row per match: Ana appears once for each of her orders", () => {
    const ana = run("inner", 1).filter(({ customer }) => customer?.id === 1);
    expect(ana.map(({ order }) => order?.id)).toEqual([101, 102]);
  });

  test("LEFT keeps a customer without orders with a NULL order", () => {
    const luis = run("left", 1).find(({ customer }) => customer?.id === 2);
    expect(luis).toEqual({
      key: "2-null",
      customer: { id: 2, name: "Luis" },
      order: null,
    });
  });

  test("each row keeps its source rows and a stable, unique key", () => {
    const { customers, orders } = createExample(1);
    const rows = runJoin("left", customers, orders);
    expect(rows.map(({ key }) => key)).toEqual([
      "1-101",
      "1-102",
      "2-null",
      "3-103",
    ]);
    expect(rows[0]?.customer).toBe(customers[0]);
    expect(rows[0]?.order).toBe(orders[0]);
    expect(runJoin("left", customers, orders)).toEqual(rows);
  });
});

describe("runJoin semantics", () => {
  const customers: Customer[] = [
    { id: 3, name: "C" },
    { id: 1, name: "A" },
    { id: 2, name: "B" },
  ];
  const orders: Order[] = [
    { id: 12, customerId: 1 },
    { id: 30, customerId: 3 },
    { id: 11, customerId: 1 },
    { id: 50, customerId: null },
    { id: 60, customerId: 999 },
  ];

  test("sorts by c.id, o.id with NULL last, whatever the input order", () => {
    expect(runJoin("left", customers, orders).map(({ key }) => key)).toEqual([
      "1-11",
      "1-12",
      "2-null",
      "3-30",
    ]);
  });

  test("an order whose customer does not exist matches nothing", () => {
    for (const kind of JOIN_KIND_IDS) {
      const rows = runJoin(kind, customers, orders);
      expect(rows.some(({ order }) => order?.id === 60)).toBe(false);
    }
  });

  test.each<[JoinKind, number, number, number]>([
    ["inner", 0, 1, 2],
    ["left", 1, 1, 2],
  ])(
    "%s: a customer with 0, 1 and n matches gives %d, %d and %d rows",
    (kind, none, one, many) => {
      const rows = runJoin(kind, customers, orders);
      const count = (id: number) =>
        rows.filter(({ customer }) => customer?.id === id).length;
      expect([count(2), count(3), count(1)]).toEqual([none, one, many]);
    },
  );

  test("empty tables give no rows", () => {
    expect(runJoin("inner", [], orders)).toEqual([]);
    expect(runJoin("left", customers, [])).toHaveLength(3);
  });

  test("does not mutate its inputs", () => {
    const before = structuredClone({ customers, orders });
    runJoin("left", customers, orders);
    expect({ customers, orders }).toEqual(before);
  });
});
