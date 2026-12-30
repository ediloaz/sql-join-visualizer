/**
 * Local preferences as JSON in `localStorage`. Storage can be missing (the server), blocked (privacy settings), full,
 * or hold anything another version of the site wrote: reads fall back and writes report instead of throwing. Only
 * preferences belong here, never anything sensitive.
 */

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    // Reading the property itself throws when storage is blocked.
    return null;
  }
}

/**
 * The stored value when it parses and passes `isValid`, else `fallback`:
 * `readStored("units", (v): v is "km" | "mi" => v === "km" || v === "mi", "km")`.
 */
export function readStored<T>(
  key: string,
  isValid: (value: unknown) => value is T,
  fallback: T,
): T {
  try {
    const raw = storage()?.getItem(key);
    if (raw == null) return fallback;
    const value: unknown = JSON.parse(raw);
    return isValid(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

/** Stores the value as JSON; `false` when it could not be saved. */
export function writeStored(key: string, value: unknown): boolean {
  try {
    const target = storage();
    if (!target) return false;
    target.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/** Forgets the value; nothing happens when storage is unavailable. */
export function removeStored(key: string): void {
  try {
    storage()?.removeItem(key);
  } catch {
    // Nothing to forget where nothing can be stored.
  }
}
