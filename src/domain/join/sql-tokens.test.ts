import { describe, expect, test } from "vitest";
import { buildSqlTokens, type SqlToken, sqlTokensOf } from "./sql-tokens";

const sql = (tokens: readonly SqlToken[]) =>
  tokens.map(({ text }) => text).join("");

const query = (join: string) =>
  [
    "SELECT",
    "    c.id,",
    "    c.name,",
    "    o.id AS order_id",
    "FROM customers c",
    `${join} orders o`,
    "    ON c.id = o.customer_id",
    "ORDER BY c.id, o.id;",
  ].join("\n");

describe("buildSqlTokens", () => {
  test("INNER: the tokens are exactly the query", () => {
    expect(sql(buildSqlTokens("inner"))).toBe(query("INNER JOIN"));
  });

  test("LEFT: the same query with LEFT JOIN", () => {
    expect(sql(buildSqlTokens("left"))).toBe(query("LEFT JOIN"));
  });

  test("types each piece for highlighting", () => {
    const tokens = buildSqlTokens("left");
    const of = (type: SqlToken["type"]) =>
      tokens.filter((token) => token.type === type).map(({ text }) => text);
    expect(of("keyword")).toEqual([
      "SELECT",
      "AS",
      "FROM",
      "LEFT JOIN",
      "ON",
      "ORDER BY",
    ]);
    expect(new Set(of("alias"))).toEqual(new Set(["c", "o", "order_id"]));
    expect(new Set(of("identifier"))).toEqual(
      new Set(["id", "name", "customers", "orders", "customer_id"]),
    );
    expect(of("operator")).toEqual(["="]);
    expect(new Set(of("punctuation"))).toEqual(new Set([".", ",", ";"]));
    expect(of("whitespace").every((text) => text.trim() === "")).toBe(true);
    expect(tokens.every(({ text }) => text.length > 0)).toBe(true);
  });

  test("a JOIN without ON clause (as CROSS JOIN would be) leaves it out", () => {
    expect(sql(sqlTokensOf({ keyword: "CROSS JOIN", onClause: false }))).toBe(
      query("CROSS JOIN").replace("\n    ON c.id = o.customer_id", ""),
    );
  });
});
