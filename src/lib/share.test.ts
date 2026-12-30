import { afterEach, describe, expect, test, vi } from "vitest";
import { copyText } from "./clipboard";
import {
  canUseWebShare,
  shareableUrl,
  shareOrCopy,
  whatsappUrl,
} from "./share";

const data = { title: "Tool", text: "Hola", url: "https://tool.dev/?a=1" };

function mockNavigator({
  share,
  writeText,
}: {
  share?: (data: unknown) => Promise<void>;
  writeText?: (text: string) => Promise<void>;
}) {
  vi.stubGlobal("navigator", {
    ...(share ? { share } : {}),
    ...(writeText ? { clipboard: { writeText } } : {}),
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("copyText", () => {
  test("writes to the clipboard", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    mockNavigator({ writeText });
    expect(await copyText("abc")).toBe(true);
    expect(writeText).toHaveBeenCalledWith("abc");
  });

  test("reports false when the clipboard is missing or denied", async () => {
    mockNavigator({});
    expect(await copyText("abc")).toBe(false);
    mockNavigator({
      writeText: () => Promise.reject(new DOMException("", "NotAllowedError")),
    });
    expect(await copyText("abc")).toBe(false);
  });
});

describe("shareOrCopy", () => {
  test("uses the share sheet when there is one", async () => {
    const share = vi.fn(() => Promise.resolve());
    mockNavigator({ share });
    expect(canUseWebShare()).toBe(true);
    expect(await shareOrCopy(data)).toBe("shared");
    expect(share).toHaveBeenCalledWith(data);
  });

  test("closing the sheet is not an error", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    mockNavigator({
      share: () => Promise.reject(new DOMException("", "AbortError")),
      writeText,
    });
    expect(await shareOrCopy(data)).toBe("cancelled");
    expect(writeText).not.toHaveBeenCalled();
  });

  test("copies the link without a share sheet or when it fails", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    mockNavigator({ writeText });
    expect(canUseWebShare()).toBe(false);
    expect(await shareOrCopy(data)).toBe("copied");
    expect(writeText).toHaveBeenCalledWith(data.url);

    mockNavigator({
      share: () => Promise.reject(new DOMException("", "NotAllowedError")),
      writeText,
    });
    expect(await shareOrCopy(data)).toBe("copied");
  });

  test("fails when neither works", async () => {
    mockNavigator({});
    expect(await shareOrCopy(data)).toBe("failed");
  });
});

describe("links", () => {
  test("WhatsApp gets the encoded message", () => {
    expect(whatsappUrl("25% de 80 = 20 & más")).toBe(
      "https://wa.me/?text=25%25%20de%2080%20%3D%2020%20%26%20m%C3%A1s",
    );
  });

  test("a shareable URL carries the state, or nothing", () => {
    expect(shareableUrl("https://tool.dev", "/", "a=1&b=2")).toBe(
      "https://tool.dev/?a=1&b=2",
    );
    expect(shareableUrl("https://tool.dev/", "/calc")).toBe(
      "https://tool.dev/calc",
    );
  });
});
