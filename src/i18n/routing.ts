import { DEFAULT_LANG, LANGS, type Lang } from "@/domain/join/fragment";

/** The route of each language: English at the root, Spanish under `/es`. */
export const LANG_PATHS = {
  en: "/",
  es: "/es",
} as const satisfies Record<Lang, string>;

/**
 * `hreflang → path` of the home page in every language, for `<link rel="alternate">`. `x-default` is the English page:
 * the one for readers whose language the site does not have.
 */
export const LANGUAGE_ALTERNATES: Readonly<Record<string, string>> = {
  ...Object.fromEntries(LANGS.map((lang) => [lang, LANG_PATHS[lang]])),
  "x-default": LANG_PATHS[DEFAULT_LANG],
};
