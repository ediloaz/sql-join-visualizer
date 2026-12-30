import { describe, expect, test } from "vitest";
import { createExample } from "./example";

describe("createExample", () => {
  test("has the tables of the example", () => {
    expect(createExample(1)).toEqual({
      customers: [
        { id: 1, name: "Ana" },
        { id: 2, name: "Luis" },
        { id: 3, name: "Sofía" },
      ],
      orders: [
        { id: 101, customerId: 1 },
        { id: 102, customerId: 1 },
        { id: 103, customerId: 3 },
        { id: 104, customerId: null },
      ],
    });
  });

  test("moves only order 102 to Luis", () => {
    const initial = createExample(1);
    const moved = createExample(2);
    expect(moved.customers).toEqual(initial.customers);
    expect(moved.orders.map(({ customerId }) => customerId)).toEqual([
      1,
      2,
      3,
      null,
    ]);
    expect(initial.orders[1]?.customerId).toBe(1);
  });
});
