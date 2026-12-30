import { describe, expect, test } from "vitest";
import { createExample } from "./example";
import { parseFragment, serializeFragment } from "./fragment";
import { JOIN_KIND_IDS } from "./join-kinds";
import { runJoin } from "./run-join";
import {
  DEFAULT_SCENARIO,
  ORDER_102_OWNERS,
  type Scenario,
  type Selection,
} from "./scenario";

const DEFAULTS = { scenario: DEFAULT_SCENARIO, lang: null };

/** Every scenario the tool can reach: each JOIN, each owner of 102 and every customer, order and row selectable. */
const ALL_SCENARIOS: Scenario[] = JOIN_KIND_IDS.flatMap((join) =>
  ORDER_102_OWNERS.flatMap((order102To) => {
    const { customers, orders } = createExample(order102To);
    const selections: (Selection | null)[] = [
      null,
      ...customers.map(({ id }) => ({ type: "customer" as const, id })),
      ...orders.map(({ id }) => ({ type: "order" as const, id })),
      ...runJoin(join, customers, orders).map(({ key }) => ({
        type: "row" as const,
        key,
      })),
    ];
    return selections.map((selection) => ({ join, order102To, selection }));
  }),
);

describe("parseFragment", () => {
  test("reads every field", () => {
    expect(parseFragment("#join=left&o102=2&sel=c1&lang=es")).toEqual({
      scenario: {
        join: "left",
        order102To: 2,
        selection: { type: "customer", id: 1 },
      },
      lang: "es",
    });
  });

  test("works with or without # and with an empty or missing hash", () => {
    expect(parseFragment("join=left").scenario.join).toBe("left");
    expect(parseFragment("#")).toEqual(DEFAULTS);
    expect(parseFragment("")).toEqual(DEFAULTS);
    expect(parseFragment(null)).toEqual(DEFAULTS);
    expect(parseFragment(undefined)).toEqual(DEFAULTS);
  });

  test("every invalid field falls back to its default without throwing", () => {
    expect(parseFragment("#join=full&o102=9&sel=o999&lang=fr")).toEqual(
      DEFAULTS,
    );
  });

  test.each([
    "#join=INNER",
    "#join=right",
    "#o102=3",
    "#o102=1.5",
    "#o102=",
    "#sel=x1",
    "#sel=c",
    "#sel=c0",
    "#sel=c01",
    "#sel=c-1",
    "#sel=c4",
    "#sel=o105",
    "#sel=r1-103",
    "#sel=r2-null",
    "#sel=rnull-104",
    "#sel=rnull-null",
    "#sel=r1",
    "#lang=EN",
    "#lang=",
    "#%E0%A4%A=bad",
    "#unknown=1&foo",
  ])("%s → defaults", (hash) => {
    expect(parseFragment(hash)).toEqual(DEFAULTS);
  });

  test("keeps the valid fields when others are invalid", () => {
    expect(parseFragment("#join=left&o102=7&sel=c2&extra=1")).toEqual({
      scenario: {
        join: "left",
        order102To: 1,
        selection: { type: "customer", id: 2 },
      },
      lang: null,
    });
  });

  test("a row is valid only if it exists in that scenario", () => {
    expect(parseFragment("#join=left&sel=r2-null").scenario.selection).toEqual({
      type: "row",
      key: "2-null",
    });
    expect(parseFragment("#sel=r2-null").scenario.selection).toBeNull();
    expect(parseFragment("#o102=2&sel=r2-102").scenario.selection).toEqual({
      type: "row",
      key: "2-102",
    });
    expect(parseFragment("#sel=r1-102&o102=2").scenario.selection).toBeNull();
  });

  test("an order not in the result can still be selected to explain it", () => {
    expect(parseFragment("#sel=o104").scenario.selection).toEqual({
      type: "order",
      id: 104,
    });
  });
});

describe("serializeFragment", () => {
  test("the default scenario in English is the clean URL", () => {
    expect(serializeFragment(DEFAULT_SCENARIO, "en")).toBe("");
  });

  test("writes only what differs from the default, in a fixed order", () => {
    expect(
      serializeFragment(
        {
          join: "left",
          order102To: 2,
          selection: { type: "customer", id: 1 },
        },
        "es",
      ),
    ).toBe("join=left&o102=2&sel=c1&lang=es");
    expect(
      serializeFragment(
        { ...DEFAULT_SCENARIO, selection: { type: "row", key: "1-101" } },
        "en",
      ),
    ).toBe("sel=r1-101");
    expect(
      serializeFragment(
        { ...DEFAULT_SCENARIO, selection: { type: "order", id: 104 } },
        "es",
      ),
    ).toBe("sel=o104&lang=es");
  });

  test.each(ALL_SCENARIOS)(
    "serialize → parse returns the same scenario (%o)",
    (scenario) => {
      expect(parseFragment(serializeFragment(scenario, "en"))).toEqual({
        scenario,
        lang: null,
      });
      expect(parseFragment(`#${serializeFragment(scenario, "es")}`)).toEqual({
        scenario,
        lang: "es",
      });
    },
  );
});
