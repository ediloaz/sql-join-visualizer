import { en } from "./en";

/** The dictionary of each language of the site; components receive the language and read their texts here. */
export const DICTIONARIES = { en } as const;

export type DictionaryLang = keyof typeof DICTIONARIES;
