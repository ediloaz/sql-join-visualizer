import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { en } from "@/i18n/en";
import { es } from "@/i18n/es";
import { JoinVisualizer } from "./join-visualizer";

const t = en.tables;

/** Reports every observed element once, as browsers do on `observe`. */
class ImmediateResizeObserver {
  constructor(private readonly callback: ResizeObserverCallback) {}
  observe() {
    this.callback([], this as unknown as ResizeObserver);
  }
  disconnect() {}
  unobserve() {}
}

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", ImmediateResizeObserver);
  // The tool writes its scenario into the URL: every test starts on the bare page.
  window.history.replaceState(null, "", "/");
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function setup() {
  const user = userEvent.setup();
  render(<JoinVisualizer lang="en" />);
  return user;
}

const customerButton = (id: number, name: string) =>
  screen.getByRole("button", { name: t.selectCustomer(id, name) });
const orderButton = (id: number) =>
  screen.getByRole("button", { name: t.selectOrder(id) });
const rowButton = (customer: string, orderId: number | null) =>
  screen.getByRole("button", { name: t.selectRow(customer, orderId) });
const stateOf = (button: HTMLElement) =>
  button.closest("tr")?.getAttribute("data-state");

/** `name · order_id` of each result row, as the RF tables write them. */
function resultRows() {
  const table = screen.getByRole("table", { name: t.result });
  return within(table)
    .getAllByRole("row")
    .slice(1)
    .map((row) => {
      const cells = within(row).getAllByRole("cell");
      return `${cells[1]?.textContent}·${cells[2]?.textContent}`;
    });
}

function metric(label: string) {
  const metrics = screen.getByLabelText(en.metrics.label);
  return within(metrics).getByText(label).nextElementSibling?.textContent;
}

const explanation = () =>
  document.querySelector('[aria-live="polite"]')?.textContent;

const joinRadio = (label: string) =>
  screen.getByRole("radio", { name: new RegExp(`^${label}`) });

describe("JoinVisualizer", () => {
  test("starts with INNER JOIN, its three rows, metrics and rule", () => {
    setup();
    expect((joinRadio("INNER JOIN") as HTMLInputElement).checked).toBe(true);
    expect(resultRows()).toEqual(["Ana·101", "Ana·102", "Sofía·103"]);
    expect(metric(en.metrics.rowsReturned)).toBe("3");
    expect(metric(en.metrics.matchedCustomers)).toBe("2");
    expect(metric(en.metrics.unmatchedCustomers)).toBe("1");
    expect(explanation()).toMatch(/^INNER JOIN returns only the pairs/);
    expect(
      screen.getByRole("radiogroup", { name: en.controls.joinKind }),
    ).toBeDefined();
  });

  test("selecting Ana lights her two orders and her two result rows", async () => {
    const user = setup();
    await user.click(customerButton(1, "Ana"));

    expect(customerButton(1, "Ana").getAttribute("aria-pressed")).toBe("true");
    expect(stateOf(customerButton(1, "Ana"))).toBe("selected");
    expect(stateOf(orderButton(101))).toBe("related");
    expect(stateOf(orderButton(102))).toBe("related");
    expect(stateOf(orderButton(103))).toBe("dimmed");
    expect(stateOf(rowButton("Ana", 101))).toBe("related");
    expect(stateOf(rowButton("Ana", 102))).toBe("related");
    expect(stateOf(rowButton("Sofía", 103))).toBe("dimmed");
    expect(explanation()).toBe(
      "Ana appears twice because she has two matching orders. SQL returns one row for each match.",
    );
  });

  test("selecting the row Ana · 102 lights Ana and order 102, and shows the ON check", async () => {
    const user = setup();
    await user.click(rowButton("Ana", 102));

    expect(stateOf(rowButton("Ana", 102))).toBe("selected");
    expect(stateOf(customerButton(1, "Ana"))).toBe("related");
    expect(stateOf(orderButton(102))).toBe("related");
    expect(stateOf(orderButton(101))).toBe("dimmed");
    expect(explanation()).toMatch(/^This row exists because/);
    expect(screen.getByText(en.explanation.conditionTrue)).toBeDefined();
  });

  test("selecting an order lights its customer and its row", async () => {
    const user = setup();
    await user.click(orderButton(103));

    expect(stateOf(customerButton(3, "Sofía"))).toBe("related");
    expect(stateOf(rowButton("Sofía", 103))).toBe("related");
    expect(explanation()).toMatch(/^Order 103 has customer_id 3/);
  });

  test("order 104 explains its NULL", async () => {
    const user = setup();
    await user.click(orderButton(104));

    expect(stateOf(orderButton(104))).toBe("selected");
    expect(explanation()).toBe(
      "Order 104 has no customer: customer_id is NULL, and NULL never equals anything, so it matches no row.",
    );
    expect(screen.getByText(en.explanation.conditionUnknown)).toBeDefined();
  });

  test("selecting again, the clear button or Escape clears the selection", async () => {
    const user = setup();
    await user.click(customerButton(1, "Ana"));
    await user.click(customerButton(1, "Ana"));
    expect(stateOf(customerButton(1, "Ana"))).toBe("idle");

    await user.click(customerButton(3, "Sofía"));
    expect(explanation()).toMatch(/^Sofía appears once/);
    await user.click(
      screen.getByRole("button", { name: en.explanation.clear }),
    );
    expect(stateOf(customerButton(3, "Sofía"))).toBe("idle");
    expect(document.activeElement?.tagName).toBe("SECTION");

    await user.click(orderButton(101));
    await user.keyboard("{Escape}");
    expect(stateOf(orderButton(101))).toBe("idle");
  });

  test("INNER, LEFT and 102 → Luis return 3 · 4 · 3 rows", async () => {
    const user = setup();
    expect(resultRows()).toHaveLength(3);

    await user.click(joinRadio("LEFT JOIN"));
    expect(resultRows()).toEqual([
      "Ana·101",
      "Ana·102",
      "Luis·NULL",
      "Sofía·103",
    ]);
    expect(metric(en.metrics.rowsReturned)).toBe("4");

    await user.click(screen.getByRole("switch", { name: en.controls.move102 }));
    expect(resultRows()).toEqual(["Ana·101", "Luis·102", "Sofía·103"]);
    expect(metric(en.metrics.matchedCustomers)).toBe("3");
    expect(metric(en.metrics.unmatchedCustomers)).toBe("0");

    await user.click(joinRadio("INNER JOIN"));
    expect(resultRows()).toEqual(["Ana·101", "Luis·102", "Sofía·103"]);
  });

  test("Luis without orders: LEFT keeps him, INNER leaves him out", async () => {
    const user = setup();
    await user.click(joinRadio("LEFT JOIN"));
    await user.click(rowButton("Luis", null));
    expect(explanation()).toBe(
      "Luis has no orders, so LEFT JOIN keeps him and fills order_id with NULL.",
    );

    // The row disappears under INNER: the selection follows the customer it was about.
    await user.click(joinRadio("INNER JOIN"));
    expect(stateOf(customerButton(2, "Luis"))).toBe("selected");
    expect(explanation()).toMatch(
      /^Luis has no orders, so INNER JOIN leaves him out/,
    );
  });

  test("a selected row that moves away follows its order", async () => {
    const user = setup();
    await user.click(rowButton("Ana", 102));
    await user.click(screen.getByRole("switch", { name: en.controls.move102 }));

    expect(stateOf(orderButton(102))).toBe("selected");
    expect(stateOf(customerButton(2, "Luis"))).toBe("related");
    expect(stateOf(rowButton("Luis", 102))).toBe("related");
  });

  test("Reset example goes back to INNER, 102 → Ana and no selection", async () => {
    const user = setup();
    await user.click(joinRadio("LEFT JOIN"));
    await user.click(screen.getByRole("switch", { name: en.controls.move102 }));
    await user.click(customerButton(2, "Luis"));

    await user.click(screen.getByRole("button", { name: en.controls.reset }));
    expect((joinRadio("INNER JOIN") as HTMLInputElement).checked).toBe(true);
    expect(
      (
        screen.getByRole("switch", {
          name: en.controls.move102,
        }) as HTMLInputElement
      ).checked,
    ).toBe(false);
    expect(screen.queryAllByRole("button", { pressed: true })).toHaveLength(0);
    expect(resultRows()).toEqual(["Ana·101", "Ana·102", "Sofía·103"]);
  });

  test("works with the keyboard alone", async () => {
    const user = setup();
    await user.tab();
    expect(document.activeElement).toBe(joinRadio("INNER JOIN"));
    await user.keyboard("{ArrowRight}");
    expect((joinRadio("LEFT JOIN") as HTMLInputElement).checked).toBe(true);
    expect(resultRows()).toHaveLength(4);

    await user.tab();
    expect(document.activeElement).toBe(
      screen.getByRole("switch", { name: en.controls.move102 }),
    );
    await user.keyboard(" ");
    expect(resultRows()).toHaveLength(3);

    await user.tab();
    await user.tab();
    expect(document.activeElement).toBe(customerButton(1, "Ana"));
    await user.keyboard("{Enter}");
    expect(stateOf(customerButton(1, "Ana"))).toBe("selected");
    await user.keyboard("{Escape}");
    expect(stateOf(customerButton(1, "Ana"))).toBe("idle");
    await user.keyboard(" ");
    expect(stateOf(customerButton(1, "Ana"))).toBe("selected");
  });

  test("draws a connector per match and a stub per row without one", async () => {
    const user = setup();
    const connectors = () => document.querySelectorAll('path[pathLength="1"]');
    const stubs = () => document.querySelectorAll("line[stroke-dasharray]");
    expect(connectors()).toHaveLength(3);
    expect(stubs()).toHaveLength(2);

    await user.click(screen.getByRole("switch", { name: en.controls.move102 }));
    expect(connectors()).toHaveLength(3);
    expect(stubs()).toHaveLength(1);
  });

  test("copies the generated SQL of the current JOIN", async () => {
    const user = setup();
    await user.click(joinRadio("LEFT JOIN"));
    await user.click(screen.getByRole("button", { name: en.sql.copy }));

    const sql = await navigator.clipboard.readText();
    expect(sql).toContain("LEFT JOIN orders o\n    ON c.id = o.customer_id");
    expect(screen.getByText(en.sql.copied)).toBeDefined();
  });
});

describe("the scenario in the URL", () => {
  /** Opens the page of `lang` at `url`, as a shared link would. */
  function open(url: string, lang: "en" | "es" = "en") {
    window.history.replaceState(null, "", url);
    const user = userEvent.setup();
    render(<JoinVisualizer lang={lang} />);
    return user;
  }

  test("a shared link restores LEFT, 102 in Luis and Luis selected on /es", () => {
    open("/es#join=left&o102=2&sel=c2&lang=es", "es");

    expect((joinRadio("LEFT JOIN") as HTMLInputElement).checked).toBe(true);
    expect(
      (
        screen.getByRole("switch", {
          name: es.controls.move102,
        }) as HTMLInputElement
      ).checked,
    ).toBe(true);
    expect(
      stateOf(
        screen.getByRole("button", {
          name: es.tables.selectCustomer(2, "Luis"),
        }),
      ),
    ).toBe("selected");
    expect(explanation()).toBe(
      "Luis aparece una vez porque tiene un solo pedido que coincide: el 102.",
    );
    // The route already says Spanish: the address keeps the scenario, not the language.
    expect(window.location.pathname + window.location.hash).toBe(
      "/es#join=left&o102=2&sel=c2",
    );
  });

  test("an invalid fragment shows the default example without errors", () => {
    const errors = vi.spyOn(console, "error");
    open("/#join=full&o102=9&sel=o999&foo=1");

    expect(resultRows()).toEqual(["Ana·101", "Ana·102", "Sofía·103"]);
    expect(explanation()).toMatch(/^INNER JOIN returns only the pairs/);
    expect(window.location.hash).toBe("");
    expect(errors).not.toHaveBeenCalled();
  });

  test("every change is written to the fragment, and Reset clears it", async () => {
    const user = open("/");

    await user.click(joinRadio("LEFT JOIN"));
    await user.click(customerButton(1, "Ana"));
    expect(window.location.hash).toBe("#join=left&sel=c1");

    await user.click(screen.getByRole("button", { name: en.controls.reset }));
    expect(window.location.href).toBe(`${window.location.origin}/`);
  });

  test("a new hash is applied; the skip link's hash neither resets nor stays", async () => {
    const user = open("/");
    await user.click(customerButton(1, "Ana"));

    act(() => {
      window.history.replaceState(null, "", "/#contenido");
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(stateOf(customerButton(1, "Ana"))).toBe("selected");
    expect(window.location.hash).toBe("#sel=c1");

    act(() => {
      window.history.replaceState(null, "", "/#join=left&sel=o104");
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect((joinRadio("LEFT JOIN") as HTMLInputElement).checked).toBe(true);
    expect(stateOf(orderButton(104))).toBe("selected");
  });
});

describe("sharing", () => {
  const whatsappText = () => {
    const link = screen.getByRole("link", { name: en.share.whatsapp });
    return new URL(link.getAttribute("href") ?? "").searchParams.get("text");
  };

  test("WhatsApp sends the question of the selection and the link of the scenario", async () => {
    const user = setup();
    expect(whatsappText()).toBe(
      "Can you explain why this INNER JOIN returns 3 rows?\n\nTry this interactive example:\nhttps://joins.ediloaz.com/",
    );

    await user.click(customerButton(1, "Ana"));
    expect(whatsappText()).toBe(
      "Can you explain why Ana appears twice in this SQL JOIN?\n\nTry this interactive example:\nhttps://joins.ediloaz.com/#sel=c1",
    );
    const link = screen.getByRole("link", { name: en.share.whatsapp });
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toContain("noopener");
  });

  test("the Spanish page shares in Spanish, with its own route", async () => {
    window.history.replaceState(null, "", "/es");
    const user = userEvent.setup();
    render(<JoinVisualizer lang="es" />);
    await user.click(screen.getByRole("radio", { name: /^LEFT JOIN/ }));
    await user.click(
      screen.getByRole("button", { name: es.tables.selectCustomer(2, "Luis") }),
    );

    const link = screen.getByRole("link", { name: es.share.whatsapp });
    expect(
      new URL(link.getAttribute("href") ?? "").searchParams.get("text"),
    ).toBe(
      "¿Podés explicar por qué Luis aparece con order_id NULL en este LEFT JOIN?\n\nProbá este ejemplo interactivo:\nhttps://joins.ediloaz.com/es#join=left&sel=c2",
    );
  });

  test("Copy link copies the URL of the current scenario", async () => {
    const user = setup();
    await user.click(orderButton(104));
    await user.click(screen.getByRole("button", { name: en.share.copyLink }));

    expect(await navigator.clipboard.readText()).toBe(
      "https://joins.ediloaz.com/#sel=o104",
    );
    expect(screen.getByText(en.share.copied)).toBeDefined();
  });

  test("the share sheet is offered only where the browser has one", async () => {
    setup();
    expect(screen.queryByRole("button", { name: en.share.share })).toBeNull();
  });

  test("with a share sheet, it shares the question and the link", async () => {
    const share = vi.fn(() => Promise.resolve());
    vi.stubGlobal("navigator", { ...navigator, share });
    const user = setup();
    await user.click(customerButton(1, "Ana"));
    await user.click(screen.getByRole("button", { name: en.share.share }));

    expect(share).toHaveBeenCalledWith({
      title: en.meta.siteName,
      text: "Can you explain why Ana appears twice in this SQL JOIN?\n\nTry this interactive example:",
      url: "https://joins.ediloaz.com/#sel=c1",
    });
  });
});
