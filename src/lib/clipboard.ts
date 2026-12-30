/**
 * Copies text with the asynchronous Clipboard API. `false` instead of an error when the browser has no clipboard,
 * denies it (an insecure origin, a missing permission) or the page is not focused: say so and let the person copy it.
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
      return false;
    }
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
