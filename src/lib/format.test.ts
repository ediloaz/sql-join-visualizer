import { describe, expect, test, vi } from "vitest";
import {
  formatCurrency,
  formatDate,
  formatNumber,
  formatPercent,
  parseDecimal,
} from "./format";

// The expected strings are written in es-CR: pin the locale so they hold in a project initialized with another one.
vi.mock("@/config/site", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/config/site")>();
  return { ...actual, siteConfig: { ...actual.siteConfig, locale: "es-CR" } };
});

// `Intl` separates thousands with a no-break space: compare with plain spaces.
const plain = (text: string) => text.replace(/\s/g, " ");

describe("format", () => {
  test("numbers use the site locale and up to two decimals", () => {
    expect(plain(formatNumber(1234.567))).toBe("1 234,57");
    expect(formatNumber(0.5, { minimumFractionDigits: 2 })).toBe("0,50");
    expect(formatNumber(1234.5, {}, "en-US")).toBe("1,234.5");
  });

  test("currency takes an ISO code", () => {
    expect(plain(formatCurrency(1500, "CRC"))).toBe("₡1 500,00");
    expect(formatCurrency(9.5, "USD", {}, "en-US")).toBe("$9.50");
  });

  test("percentages take percentage points", () => {
    expect(formatPercent(12.5)).toBe("12,5%");
    expect(formatPercent(-3)).toBe("-3%");
    expect(formatPercent(25, { signDisplay: "exceptZero" })).toBe("+25%");
  });

  test("a calendar day stays the same day in any time zone", () => {
    expect(formatDate("2027-01-31")).toBe("31 de enero de 2027");
    // A moment, unlike a calendar day, depends on where it is read.
    expect(
      formatDate("2027-01-01T03:00:00Z", {
        dateStyle: "long",
        timeZone: "America/Costa_Rica",
      }),
    ).toBe("31 de diciembre de 2026");
    expect(() => formatDate("not a date")).toThrow(RangeError);
  });
});

describe("parseDecimal", () => {
  test.each([
    ["12", 12],
    ["12,5", 12.5],
    ["12.5", 12.5],
    ["  -3 ", -3],
    ["−3", -3],
    ["+4", 4],
    [",5", 0.5],
    ["7.", 7],
    ["1.500", 1.5],
  ])("reads %j", (text, expected) => {
    expect(parseDecimal(text)).toBe(expected);
  });

  test.each(["", " ", "-", "abc", "1,2,3", "1 000", "12%", "1e3", "Infinity"])(
    "rejects %j",
    (text) => {
      expect(parseDecimal(text)).toBeNull();
    },
  );
});
