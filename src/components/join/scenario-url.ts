import { siteConfig } from "@/config/site";
import {
  DEFAULT_LANG,
  parseFragment,
  serializeFragment,
  type Lang,
} from "@/domain/join/fragment";
import type { Scenario } from "@/domain/join/scenario";
import { LANG_PATHS } from "@/i18n/routing";

/** The keys the fragment codec reads. */
export const FRAGMENT_KEYS: readonly string[] = ["join", "o102", "sel", "lang"];

/**
 * Whether a hash describes a scenario: empty (the default one) or with at least one key of the fragment. The skip
 * link's `#contenido` is not one, and must not reset the tool.
 */
export function isScenarioHash(hash: string): boolean {
  const raw = hash.replace(/^#/, "");
  if (raw === "") return true;
  return [...new URLSearchParams(raw).keys()].some((key) =>
    FRAGMENT_KEYS.includes(key),
  );
}

/** What a page does with a hash: nothing, open the route of the language it asks for, or show its scenario. */
export type HashAction =
  | { readonly type: "ignore" }
  | { readonly type: "open"; readonly href: string }
  | { readonly type: "apply"; readonly scenario: Scenario };

/**
 * The decision for a hash on the page of `lang`. A hash that is not a scenario is ignored; one whose `lang` names the
 * other language opens that route with the same fragment; any other is applied (invalid fields already fell back to
 * their defaults).
 */
export function resolveHash(lang: Lang, hash: string): HashAction {
  if (!isScenarioHash(hash)) return { type: "ignore" };
  const fragment = parseFragment(hash);
  if (fragment.lang !== null && fragment.lang !== lang) {
    return {
      type: "open",
      href: `${LANG_PATHS[fragment.lang]}#${hash.replace(/^#/, "")}`,
    };
  }
  return { type: "apply", scenario: fragment.scenario };
}

/** The fragment of a scenario as the address bar shows it: the route already names the language, so no `lang`. */
export function fragmentOf(scenario: Scenario): string {
  return serializeFragment(scenario, DEFAULT_LANG);
}

/** `#…` of a scenario, or nothing for the default one. */
const hashOf = (scenario: Scenario) => {
  const fragment = fragmentOf(scenario);
  return fragment ? `#${fragment}` : "";
};

/** Path of a language with a scenario: `/es#join=left`. */
export function scenarioHref(lang: Lang, scenario: Scenario): string {
  return `${LANG_PATHS[lang]}${hashOf(scenario)}`;
}

/** The absolute link that reopens a scenario in a language: `https://joins.ediloaz.com/#sel=c1`. */
export function scenarioUrl(lang: Lang, scenario: Scenario): string {
  return new URL(scenarioHref(lang, scenario), siteConfig.url).href;
}

/** Path of a language that keeps the scenario of a hash, or the bare path when the hash is not a scenario. */
export function hrefKeepingHash(lang: Lang, hash: string): string {
  if (!isScenarioHash(hash)) return LANG_PATHS[lang];
  return scenarioHref(lang, parseFragment(hash).scenario);
}

/** The current address with the scenario's fragment in place of whatever hash it had. */
export function withScenarioHash(
  { pathname, search }: Pick<Location, "pathname" | "search">,
  scenario: Scenario,
): string {
  return `${pathname}${search}${hashOf(scenario)}`;
}
