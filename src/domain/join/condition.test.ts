import { describe, expect, test } from "vitest";
import { matchesOn, sqlEquals } from "./condition";

describe("sqlEquals", () => {
  test.each<[number | null, number | null, boolean]>([
    [1, 1, true],
    [1, 2, false],
    [null, 1, false],
    [1, null, false],
    [null, null, false],
  ])("%s = %s is %s", (a, b, expected) => {
    expect(sqlEquals(a, b)).toBe(expected);
  });
});

describe("matchesOn", () => {
  const ana = { id: 1, name: "Ana" };

  test("compares c.id with o.customer_id", () => {
    expect(matchesOn(ana, { id: 101, customerId: 1 })).toBe(true);
    expect(matchesOn(ana, { id: 103, customerId: 3 })).toBe(false);
    expect(matchesOn(ana, { id: 104, customerId: null })).toBe(false);
  });
});
