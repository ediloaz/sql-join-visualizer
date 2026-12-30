import { describe, expect, test } from "vitest";
import {
  enumParam,
  numberParam,
  parseParams,
  serializeParams,
} from "./url-params";

const schema = {
  unidad: enumParam({ metric: "km", imperial: "mi" }, "metric"),
  dias: numberParam(5, { min: 1, max: 10, integer: true }),
  monto: numberParam(0, { min: -1000, max: 1000 }),
};

describe("parseParams", () => {
  test("reads every parameter from a query string or URLSearchParams", () => {
    const expected = { unidad: "imperial", dias: 7, monto: -12.5 };
    expect(parseParams(schema, "?unidad=mi&dias=7&monto=-12.5")).toEqual(
      expected,
    );
    expect(
      parseParams(schema, new URLSearchParams("unidad=mi&dias=7&monto=-12.5")),
    ).toEqual(expected);
  });

  test("no source, missing or empty values are the defaults", () => {
    const defaults = { unidad: "metric", dias: 5, monto: 0 };
    expect(parseParams(schema, null)).toEqual(defaults);
    expect(parseParams(schema, "")).toEqual(defaults);
    expect(parseParams(schema, "?unidad=&dias=")).toEqual(defaults);
  });

  test.each([
    "unidad=metric", // the value, not its token
    "dias=0",
    "dias=11",
    "dias=2.5",
    "dias=abc",
    "monto=1e9",
    "monto=12,5",
    "monto=Infinity",
    "monto=NaN",
    "monto=%00",
  ])("an invalid value falls back without throwing: %s", (query) => {
    expect(() => parseParams(schema, query)).not.toThrow();
    expect(parseParams(schema, query)).toEqual({
      unidad: "metric",
      dias: 5,
      monto: 0,
    });
  });

  test("unknown parameters are ignored and values are trimmed", () => {
    expect(parseParams(schema, "?utm_source=x&dias=%207%20")).toEqual({
      unidad: "metric",
      dias: 7,
      monto: 0,
    });
  });
});

describe("serializeParams", () => {
  test("leaves the defaults out, so the default state is the clean URL", () => {
    expect(
      serializeParams(schema, { unidad: "metric", dias: 5, monto: 0 }),
    ).toBe("");
    expect(
      serializeParams(schema, { unidad: "imperial", dias: 5, monto: 0.1 }),
    ).toBe("unidad=mi&monto=0.1");
  });

  test("what it writes reads back as the same state", () => {
    const values = { unidad: "imperial", dias: 9, monto: 0.0000001 } as const;
    expect(parseParams(schema, serializeParams(schema, values))).toEqual(
      values,
    );
  });
});
