import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { PercentageCalculator } from "./percentage-calculator";

// The expected strings are written in es-CR: pin the locale so they hold in a project initialized with another one.
vi.mock("@/config/site", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/config/site")>();
  return { ...actual, siteConfig: { ...actual.siteConfig, locale: "es-CR" } };
});

function open(search = "") {
  window.history.replaceState(null, "", `/${search}`);
  render(<PercentageCalculator />);
}

const field = (name: string) => screen.getByRole("textbox", { name });
const announced = () =>
  document.querySelector("[aria-live='polite']")?.textContent;

afterEach(() => {
  window.history.replaceState(null, "", "/");
});

test("starts with the default calculation and a clean URL", () => {
  open();

  expect(
    screen.getByRole("radio", { name: /Porcentaje de un número/ }),
  ).toHaveProperty("checked", true);
  expect(field("Porcentaje")).toHaveProperty("value", "13");
  expect(field("Cantidad")).toHaveProperty("value", "25000");
  expect(screen.getByText("3 250")).toBeDefined();
  expect(announced()).toMatch(/^El 13% de 25.000 es 3.250\.$/);
  expect(window.location.search).toBe("");
});

test("a change recalculates and is written to the URL", async () => {
  const user = userEvent.setup();
  open();

  await user.click(screen.getByRole("radio", { name: /Qué porcentaje es/ }));
  await user.clear(field("Parte"));
  await user.type(field("Parte"), "30");
  await user.clear(field("Total"));
  await user.type(field("Total"), "120,5");

  expect(screen.getByText("24,9%")).toBeDefined();
  expect(window.location.search).toBe("?modo=proporcion&a=30&b=120.5");
});

test("a shared link reopens the same calculation", () => {
  open("?modo=variacion&a=80&b=100");

  expect(
    screen.getByRole("radio", { name: /Variación porcentual/ }),
  ).toHaveProperty("checked", true);
  expect(field("Valor inicial")).toHaveProperty("value", "80");
  expect(field("Valor final")).toHaveProperty("value", "100");
  expect(screen.getByText("+25%")).toBeDefined();
  expect(screen.getByText("Subió 20.")).toBeDefined();
});

test("invalid parameters fall back to the defaults without errors", () => {
  open("?modo=otro&a=abc&b=1e99&extra=1");

  expect(field("Porcentaje")).toHaveProperty("value", "13");
  expect(field("Cantidad")).toHaveProperty("value", "25000");
  expect(screen.getByText("3 250")).toBeDefined();
  expect(screen.queryByRole("alert")).toBeNull();
});

test("an invalid value is explained inline and keeps the last valid URL", async () => {
  const user = userEvent.setup();
  open("?a=20");

  await user.type(field("Cantidad"), "x");

  expect(field("Cantidad").getAttribute("aria-invalid")).toBe("true");
  expect(
    screen.getByText("Usá solo cifras, con coma o punto para los decimales."),
  ).toBeDefined();
  expect(screen.getByText("Faltan datos")).toBeDefined();
  expect(window.location.search).toBe("?a=20");
});

test("dividing by zero says why there is no result", () => {
  open("?modo=proporcion&a=5&b=0");

  expect(screen.getByText("No se puede calcular")).toBeDefined();
  expect(announced()).toMatch(/usá un total distinto de cero/);
});

test("the result can be copied and shared", async () => {
  const user = userEvent.setup();
  open("?modo=variacion&a=80&b=100");

  await user.click(screen.getByRole("button", { name: "Copiar resultado" }));
  expect(await navigator.clipboard.readText()).toMatch(
    /^De 80 a 100 la variación es de \+25%\.$/,
  );

  const whatsapp = screen.getByRole("link", { name: /WhatsApp/ });
  expect(decodeURIComponent(whatsapp.getAttribute("href") ?? "")).toContain(
    `${window.location.origin}/?modo=variacion&a=80&b=100`,
  );

  await user.click(screen.getByRole("button", { name: "Compartir" }));
  expect(await navigator.clipboard.readText()).toBe(
    `${window.location.origin}/?modo=variacion&a=80&b=100`,
  );
});
