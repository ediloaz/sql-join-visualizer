import { afterEach, expect, test, vi } from "vitest";
import { readStored, removeStored, writeStored } from "./storage";

const isUnit = (value: unknown): value is "km" | "mi" =>
  value === "km" || value === "mi";

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

test("writes and reads JSON", () => {
  expect(writeStored("units", "mi")).toBe(true);
  expect(localStorage.getItem("units")).toBe('"mi"');
  expect(readStored("units", isUnit, "km")).toBe("mi");

  removeStored("units");
  expect(readStored("units", isUnit, "km")).toBe("km");
});

test("broken or unexpected values fall back", () => {
  localStorage.setItem("units", "{not json");
  expect(readStored("units", isUnit, "km")).toBe("km");
  localStorage.setItem("units", '"parsecs"');
  expect(readStored("units", isUnit, "km")).toBe("km");
});

test("blocked or full storage does not throw", () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new DOMException("", "QuotaExceededError");
  });
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new DOMException("", "SecurityError");
  });
  vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
    throw new DOMException("", "SecurityError");
  });

  expect(writeStored("units", "mi")).toBe(false);
  expect(readStored("units", isUnit, "km")).toBe("km");
  expect(() => removeStored("units")).not.toThrow();
});
