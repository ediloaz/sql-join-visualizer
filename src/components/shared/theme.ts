export type ThemePreference = "light" | "dark" | "system";
export type Theme = Exclude<ThemePreference, "system">;

export const THEME_STORAGE_KEY = "theme";

const DARK_QUERY = "(prefers-color-scheme: dark)";
const key = JSON.stringify(THEME_STORAGE_KEY);

/**
 * Runs in `<head>` before the first paint: sets `<html data-theme>` from the saved choice, or from the system when
 * there is none, and follows later system and cross-tab changes. Without JavaScript the tokens follow the system.
 */
export const THEME_SCRIPT = `(function(){var d=document.documentElement,m=matchMedia(${JSON.stringify(DARK_QUERY)});function a(){var p=null;try{p=localStorage.getItem(${key})}catch(e){}d.dataset.theme=p==="light"||p==="dark"?p:m.matches?"dark":"light"}a();m.addEventListener("change",a);addEventListener("storage",function(e){if(e.key===null||e.key===${key})a()})})()`;

const listeners = new Set<() => void>();

export function readThemePreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    return stored === "light" || stored === "dark" ? stored : "system";
  } catch {
    return "system";
  }
}

function resolveTheme(preference: ThemePreference): Theme {
  if (preference !== "system") return preference;
  return matchMedia(DARK_QUERY).matches ? "dark" : "light";
}

/** Swaps the theme in one frame: without this, every color transition would animate at once. */
function applyTheme(theme: Theme) {
  const freeze = document.createElement("style");
  freeze.textContent = "*,::before,::after{transition:none!important}";
  document.head.append(freeze);
  document.documentElement.dataset.theme = theme;
  void getComputedStyle(document.body).color;
  requestAnimationFrame(() => freeze.remove());
}

export function setThemePreference(preference: ThemePreference) {
  try {
    if (preference === "system") localStorage.removeItem(THEME_STORAGE_KEY);
    else localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // Storage can be blocked: the choice still applies to this page.
  }
  applyTheme(resolveTheme(preference));
  listeners.forEach((listener) => listener());
}

/** `useSyncExternalStore` subscription: this tab's choices and the ones made in other tabs. */
export function subscribeToThemePreference(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}
