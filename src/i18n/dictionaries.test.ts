// @vitest-environment node
import { describe, expect, test } from "vitest";
import { createExample } from "@/domain/join/example";
import { explain, type Explanation } from "@/domain/join/explain";
import type { JoinKind } from "@/domain/join/join-kinds";
import { runJoin } from "@/domain/join/run-join";
import type { Scenario, Selection } from "@/domain/join/scenario";
import { DICTIONARIES } from "./dictionaries";
import type { ExplanationCopy } from "./en";

/** The engine's explanation of a selection in the example. */
function explanationOf(join: JoinKind, selection: Selection | null) {
  const scenario: Scenario = { join, order102To: 1, selection };
  const tables = createExample(1);
  return explain(scenario, runJoin(join, tables.customers, tables.orders));
}

/** An order whose customer does not exist: the example has none, the type allows it. */
function missingCustomer() {
  const tables = {
    customers: [{ id: 1, name: "Ana" }],
    orders: [{ id: 105, customerId: 9 }],
  };
  return explain(
    { join: "inner", order102To: 1, selection: { type: "order", id: 105 } },
    runJoin("inner", tables.customers, tables.orders),
    tables,
  );
}

const EXPLANATIONS: readonly Explanation[] = [
  explanationOf("inner", null),
  explanationOf("left", null),
  explanationOf("inner", { type: "customer", id: 1 }),
  explanationOf("inner", { type: "customer", id: 3 }),
  explanationOf("left", { type: "customer", id: 2 }),
  explanationOf("inner", { type: "customer", id: 2 }),
  explanationOf("inner", { type: "order", id: 101 }),
  explanationOf("inner", { type: "order", id: 104 }),
  explanationOf("inner", { type: "row", key: "1-101" }),
  missingCustomer(),
];

/** The sentence of a dictionary for an explanation, as the UI fills it. */
function say(copy: ExplanationCopy, explanation: Explanation) {
  const sentence = copy[explanation.kind] as (
    params: Explanation["params"],
  ) => string;
  return sentence(explanation.params);
}

test("the samples cover every kind of explanation", () => {
  expect(new Set(EXPLANATIONS.map(({ kind }) => kind))).toEqual(
    new Set(Object.keys(DICTIONARIES.en.explanation.kinds)),
  );
});

describe.each(Object.entries(DICTIONARIES))("the %s dictionary", (_, t) => {
  test.each(EXPLANATIONS.map((explanation) => [explanation.kind, explanation]))(
    "explains and asks about %s with every param filled",
    (_kind, explanation) => {
      for (const text of [
        say(t.explanation.kinds, explanation),
        say(t.share.questions, explanation),
      ]) {
        expect(text).not.toMatch(/undefined|NaN|\[object/);
        expect(text.length).toBeGreaterThan(20);
      }
    },
  );

  test("names the controls of every table row", () => {
    expect(t.tables.selectCustomer(1, "Ana")).toContain("Ana");
    expect(t.tables.selectOrder(104)).toContain("104");
    expect(t.tables.selectRow("Luis", null)).toContain("NULL");
  });

  test("keeps the search snippet within the lengths search engines show", () => {
    expect(t.meta.title.length).toBeLessThanOrEqual(70);
    expect(t.meta.description.length).toBeLessThanOrEqual(160);
  });

  test("answers five questions with the example of the page", () => {
    expect(t.faq.items).toHaveLength(5);
    for (const { answer } of t.faq.items) {
      expect(answer).toMatch(/Ana|Luis|Sofía|10[1-4]/);
    }
  });
});

describe("Spanish sentences", () => {
  const { es } = DICTIONARIES;

  test("count in words, with voseo in the questions", () => {
    const ana = explanationOf("inner", { type: "customer", id: 1 });
    expect(say(es.explanation.kinds, ana)).toBe(
      "Ana aparece dos veces porque tiene dos pedidos que coinciden. SQL devuelve una fila por cada coincidencia.",
    );
    expect(say(es.share.questions, ana)).toBe(
      "¿Podés explicar por qué Ana aparece dos veces en este JOIN de SQL?",
    );
  });

  test("name the customer instead of using a pronoun", () => {
    expect(
      say(
        es.explanation.kinds,
        explanationOf("left", { type: "customer", id: 2 }),
      ),
    ).toBe(
      "Luis no tiene pedidos, así que LEFT JOIN conserva a Luis y llena order_id con NULL.",
    );
  });

  test("state the rule of each JOIN with its row count", () => {
    expect(say(es.explanation.kinds, explanationOf("left", null))).toBe(
      "LEFT JOIN devuelve cada coincidencia y conserva a cada cliente que no tiene ninguna, con order_id = NULL: 4 filas.",
    );
  });
});
