import type { Lang } from "@/domain/join/fragment";
import { en, type Dictionary } from "./en";
import { es } from "./es";

/** The dictionary of each language of the site; components receive the language and read their texts here. */
export const DICTIONARIES = { en, es } as const satisfies Record<
  Lang,
  Dictionary
>;

export type DictionaryLang = keyof typeof DICTIONARIES;
