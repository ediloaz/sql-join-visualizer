import { THEME_SCRIPT } from "./theme";

/** Blocking inline script for `<head>`: the saved theme is on `<html>` before anything paints. */
export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />;
}
