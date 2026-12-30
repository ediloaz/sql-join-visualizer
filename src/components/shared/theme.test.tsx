import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { THEME_SCRIPT, THEME_STORAGE_KEY } from "./theme";
import { ThemeToggle } from "./theme-toggle";

let systemDark = false;
const mediaListeners = new Set<() => void>();

beforeEach(() => {
  systemDark = false;
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      get matches() {
        return query === "(prefers-color-scheme: dark)" && systemDark;
      },
      media: query,
      addEventListener: (_: string, listener: () => void) =>
        mediaListeners.add(listener),
      removeEventListener: (_: string, listener: () => void) =>
        mediaListeners.delete(listener),
    })),
  );
});

afterEach(() => {
  localStorage.clear();
  mediaListeners.clear();
  delete document.documentElement.dataset.theme;
  vi.unstubAllGlobals();
});

function runThemeScript() {
  new Function(THEME_SCRIPT)();
}

function setSystemDark(dark: boolean) {
  systemDark = dark;
  mediaListeners.forEach((listener) => listener());
}

describe("theme script", () => {
  test("applies the saved choice over the system one", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "dark");
    runThemeScript();
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  test("follows the system, also when it changes, without a saved choice", () => {
    runThemeScript();
    expect(document.documentElement.dataset.theme).toBe("light");
    setSystemDark(true);
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  test("ignores unknown saved values", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "sepia");
    systemDark = true;
    runThemeScript();
    expect(document.documentElement.dataset.theme).toBe("dark");
  });
});

describe("ThemeToggle", () => {
  test("is a labelled group that shows the saved choice", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "dark");
    render(<ThemeToggle />);

    expect(screen.getByRole("group", { name: "Tema" })).toBeDefined();
    expect(
      (screen.getByRole("radio", { name: "Oscuro" }) as HTMLInputElement)
        .checked,
    ).toBe(true);
  });

  test("saves and applies a choice, and system clears it", async () => {
    const user = userEvent.setup();
    systemDark = true;
    render(<ThemeToggle />);
    const system = screen.getByRole("radio", { name: "Sistema" });
    expect((system as HTMLInputElement).checked).toBe(true);

    await user.click(screen.getByRole("radio", { name: "Claro" }));
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
    expect(document.documentElement.dataset.theme).toBe("light");

    await user.keyboard("{ArrowRight}");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");

    await user.click(system);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect((system as HTMLInputElement).checked).toBe(true);
  });

  test("picks up a choice made in another tab", () => {
    render(<ThemeToggle />);
    act(() => {
      localStorage.setItem(THEME_STORAGE_KEY, "light");
      window.dispatchEvent(
        new StorageEvent("storage", { key: THEME_STORAGE_KEY }),
      );
    });
    expect(
      (screen.getByRole("radio", { name: "Claro" }) as HTMLInputElement)
        .checked,
    ).toBe(true);
  });
});
