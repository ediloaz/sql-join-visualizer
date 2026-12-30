import { describe, expect, test } from "vitest";
import {
  calculatePercentage,
  MAX_OPERAND,
  percentChange,
  percentOf,
  percentRatio,
  readOperand,
} from "./percentage";

const value = (result: ReturnType<typeof percentOf>) =>
  result.ok ? result.value : result.error;

describe("percentOf", () => {
  test.each([
    [13, 25000, 3250],
    [15, 80, 12],
    [0, 80, 0],
    [15, 0, 0],
    [12.5, 8, 1],
    [-20, 50, -10],
    [150, 40, 60],
    [0.1, 0.3, 0.0003],
  ])("%d %% of %d is %d", (percent, total, expected) => {
    expect(value(percentOf(percent, total))).toBe(expected);
  });

  test("no negative zero", () => {
    expect(Object.is(value(percentOf(-5, 0)), 0)).toBe(true);
  });
});

describe("percentRatio", () => {
  test.each([
    [30, 120, 25],
    [1, 3, 33.3333333333333],
    [0, 50, 0],
    [-30, 120, -25],
    [30, -120, -25],
    [0.1, 0.2, 50],
    [250, 100, 250],
  ])("%d of %d is %d %%", (part, whole, expected) => {
    expect(value(percentRatio(part, whole))).toBe(expected);
  });

  test("a zero total has no percentage", () => {
    expect(value(percentRatio(5, 0))).toBe("division-by-zero");
    expect(value(percentRatio(0, 0))).toBe("division-by-zero");
  });
});

describe("percentChange", () => {
  test.each([
    [80, 100, 25],
    [100, 80, -20],
    [50, 50, 0],
    [0.1, 0.3, 200],
    [100, 0, -100],
    [-50, -25, 50],
    [-50, -100, -100],
    [-10, 10, 200],
  ])("from %d to %d is %d %%", (from, to, expected) => {
    expect(value(percentChange(from, to))).toBe(expected);
  });

  test("there is no change from zero", () => {
    expect(value(percentChange(0, 10))).toBe("division-by-zero");
  });
});

test("calculatePercentage picks the calculation of the mode", () => {
  expect(value(calculatePercentage("of", 10, 50))).toBe(5);
  expect(value(calculatePercentage("ratio", 10, 50))).toBe(20);
  expect(value(calculatePercentage("change", 10, 50))).toBe(400);
});

describe("readOperand", () => {
  test("reads what people type", () => {
    expect(readOperand("12,5")).toEqual({ ok: true, value: 12.5 });
    expect(readOperand(" -3 ")).toEqual({ ok: true, value: -3 });
    expect(readOperand(String(MAX_OPERAND))).toEqual({
      ok: true,
      value: MAX_OPERAND,
    });
  });

  test.each([
    ["", "empty"],
    ["  ", "empty"],
    ["abc", "not-a-number"],
    ["1,2,3", "not-a-number"],
    [String(MAX_OPERAND * 10), "too-large"],
    [`-${MAX_OPERAND * 10}`, "too-large"],
  ])("%j is %s", (text, error) => {
    expect(readOperand(text)).toEqual({ ok: false, error });
  });
});
