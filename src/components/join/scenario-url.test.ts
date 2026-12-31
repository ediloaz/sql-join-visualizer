// @vitest-environment node
import { describe, expect, test } from "vitest";
import { serializeFragment } from "@/domain/join/fragment";
import { DEFAULT_SCENARIO, type Scenario } from "@/domain/join/scenario";
import {
  FRAGMENT_KEYS,
  fragmentOf,
  hrefKeepingHash,
  isScenarioHash,
  resolveHash,
  scenarioUrl,
  withScenarioHash,
} from "./scenario-url";

const ANA: Scenario = {
  ...DEFAULT_SCENARIO,
  selection: { type: "customer", id: 1 },
};
const LUIS_LEFT: Scenario = {
  join: "left",
  order102To: 2,
  selection: { type: "customer", id: 2 },
};

describe("isScenarioHash", () => {
  test.each(["", "#", "#join=left", "sel=c1", "#foo=1&o102=2", "#lang=es"])(
    "%j is a scenario",
    (hash) => {
      expect(isScenarioHash(hash)).toBe(true);
    },
  );

  test.each(["#contenido", "#top", "#foo=bar"])(
    "%j is not one (the skip link must not reset the tool)",
    (hash) => {
      expect(isScenarioHash(hash)).toBe(false);
    },
  );

  test("knows every key the codec writes", () => {
    const fragment = serializeFragment(LUIS_LEFT, "es");
    expect([...new URLSearchParams(fragment).keys()].sort()).toEqual(
      [...FRAGMENT_KEYS].sort(),
    );
  });
});

describe("resolveHash", () => {
  test("a link to the Spanish scenario on the English page opens /es with the same fragment", () => {
    expect(resolveHash("en", "#join=left&o102=2&sel=c2&lang=es")).toEqual({
      type: "open",
      href: "/es#join=left&o102=2&sel=c2&lang=es",
    });
  });

  test("on /es the same link is applied: LEFT, 102 in Luis, Luis selected", () => {
    expect(resolveHash("es", "#join=left&o102=2&sel=c2&lang=es")).toEqual({
      type: "apply",
      scenario: LUIS_LEFT,
    });
  });

  test("a link that names no language stays on the route", () => {
    expect(resolveHash("es", "#sel=c1")).toEqual({
      type: "apply",
      scenario: ANA,
    });
    expect(resolveHash("es", "#join=left&lang=en")).toMatchObject({
      type: "open",
      href: "/#join=left&lang=en",
    });
  });

  test("an invalid fragment shows the default example", () => {
    expect(resolveHash("en", "#join=full&o102=9&sel=o999&lang=fr")).toEqual({
      type: "apply",
      scenario: DEFAULT_SCENARIO,
    });
  });

  test("a hash that is not a scenario is ignored", () => {
    expect(resolveHash("en", "#contenido")).toEqual({ type: "ignore" });
  });
});

describe("links of a scenario", () => {
  test("the shared URL of Ana is the one of the example message", () => {
    expect(scenarioUrl("en", ANA)).toBe("https://joins.ediloaz.com/#sel=c1");
  });

  test("the Spanish route names the language, the fragment does not", () => {
    expect(fragmentOf(LUIS_LEFT)).toBe("join=left&o102=2&sel=c2");
    expect(scenarioUrl("es", LUIS_LEFT)).toBe(
      "https://joins.ediloaz.com/es#join=left&o102=2&sel=c2",
    );
  });

  test("the default scenario is the bare page", () => {
    expect(scenarioUrl("en", DEFAULT_SCENARIO)).toBe(
      "https://joins.ediloaz.com/",
    );
    expect(scenarioUrl("es", DEFAULT_SCENARIO)).toBe(
      "https://joins.ediloaz.com/es",
    );
  });

  test("switching language keeps the scenario of the hash, without its lang", () => {
    expect(hrefKeepingHash("es", "#join=left&o102=2&sel=c2")).toBe(
      "/es#join=left&o102=2&sel=c2",
    );
    expect(hrefKeepingHash("en", "#join=left&lang=es")).toBe("/#join=left");
    expect(hrefKeepingHash("es", "#contenido")).toBe("/es");
    expect(hrefKeepingHash("en", "")).toBe("/");
  });

  test("the address keeps its path and query and swaps the hash", () => {
    expect(withScenarioHash({ pathname: "/es", search: "?a=1" }, ANA)).toBe(
      "/es?a=1#sel=c1",
    );
    expect(
      withScenarioHash({ pathname: "/", search: "" }, DEFAULT_SCENARIO),
    ).toBe("/");
  });
});
