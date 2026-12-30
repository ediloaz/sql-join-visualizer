import { copyText } from "./clipboard";

/** What to share: a short text and the address that reopens it. */
export interface SharePayload {
  readonly title?: string;
  readonly text: string;
  readonly url: string;
}

/** How a share ended: through the system sheet, as a copied link, closed by the person, or not at all. */
export type ShareOutcome = "shared" | "copied" | "cancelled" | "failed";

/** The system share sheet exists only on some browsers, and never on the server. */
export function canUseWebShare(): boolean {
  return (
    typeof navigator !== "undefined" && typeof navigator.share === "function"
  );
}

/**
 * Opens the system share sheet where there is one; elsewhere, or if the sheet fails, copies the link. Closing the
 * sheet is `cancelled`, not an error.
 */
export async function shareOrCopy(data: SharePayload): Promise<ShareOutcome> {
  if (canUseWebShare()) {
    try {
      await navigator.share({ ...data });
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return "cancelled";
      }
    }
  }
  return (await copyText(data.url)) ? "copied" : "failed";
}

/** Link that opens WhatsApp (app or web) with the message ready to send to whoever the person picks. */
export function whatsappUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

/**
 * Absolute address of a page with its state: `shareableUrl("https://tool.dev", "/", "a=1")` →
 * `https://tool.dev/?a=1`. An empty query leaves the clean URL.
 */
export function shareableUrl(origin: string, path: string, query = ""): string {
  const url = new URL(path, origin);
  url.search = query;
  return url.href;
}
