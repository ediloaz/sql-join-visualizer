import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, test, vi } from "vitest";
import { CopyButton } from "./copy-button";
import { ShareButton } from "./share-button";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("CopyButton", () => {
  test("copies and announces it, also a second time", async () => {
    const user = userEvent.setup();
    render(
      <CopyButton text={() => "3 250"} copiedMessage="Resultado copiado." />,
    );

    await user.click(screen.getByRole("button", { name: "Copiar" }));
    expect(await navigator.clipboard.readText()).toBe("3 250");
    const status = screen.getByRole("status");
    expect(status.textContent).toBe("Resultado copiado.");
    const first = status.firstChild;

    await user.click(screen.getByRole("button", { name: "Copiar" }));
    expect(status.firstChild).not.toBe(first);
  });

  test("the confirmation goes away after a few seconds", async () => {
    const user = userEvent.setup();
    render(<CopyButton text="x" />);

    await user.click(screen.getByRole("button", { name: "Copiar" }));
    const status = screen.getByRole("status");
    expect(status.textContent).not.toBe("");
    await waitFor(() => expect(status.textContent).toBe(""), {
      timeout: 5000,
    });
  });

  test("a failure is shown, not only announced", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("navigator", {});
    render(<CopyButton text="x" />);

    await user.click(screen.getByRole("button", { name: "Copiar" }));
    const status = screen.getByRole("status");
    expect(status.textContent).toMatch(/No pudimos copiarlo/);
    expect(status.className).not.toContain("sr-only");
  });
});

describe("ShareButton", () => {
  const data = { title: "T", text: "Hola", url: "https://tool.dev/?a=1" };

  test("without a share sheet it copies the link", async () => {
    const user = userEvent.setup();
    render(<ShareButton data={data} />);

    await user.click(screen.getByRole("button", { name: "Compartir" }));
    expect(await navigator.clipboard.readText()).toBe(data.url);
    expect(screen.getByRole("status").textContent).toMatch(/Enlace copiado/);
  });

  test("with a share sheet it opens it and says nothing", async () => {
    const share = vi.fn(() => Promise.resolve());
    const user = userEvent.setup();
    vi.stubGlobal("navigator", { ...navigator, share });
    render(<ShareButton data={() => data} />);

    await user.click(screen.getByRole("button", { name: "Compartir" }));
    expect(share).toHaveBeenCalledWith(data);
    expect(screen.getByRole("status").textContent).toBe("");
  });
});
