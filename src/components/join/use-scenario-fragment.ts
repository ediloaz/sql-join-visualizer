import { useEffect, type Dispatch } from "react";
import type { Lang } from "@/domain/join/fragment";
import { DEFAULT_SCENARIO, type Scenario } from "@/domain/join/scenario";
import type { ScenarioAction } from "./scenario-reducer";
import { isScenarioHash, resolveHash, withScenarioHash } from "./scenario-url";

/**
 * The state before the fragment has been read. A distinct object on purpose: while the state is this exact one there is
 * nothing to write, so the default of the prerendered HTML never wipes the hash of a shared link.
 */
export const UNREAD_SCENARIO: Scenario = { ...DEFAULT_SCENARIO };

function writeHash(scenario: Scenario) {
  window.history.replaceState(
    window.history.state,
    "",
    withScenarioHash(window.location, scenario),
  );
}

/** Carries out what the current hash asks for (see `resolveHash`). */
function readHash(lang: Lang, dispatch: Dispatch<ScenarioAction>) {
  const action = resolveHash(lang, window.location.hash);
  if (action.type === "open") window.location.replace(action.href);
  else if (action.type === "apply") {
    dispatch({ type: "replace", scenario: action.scenario });
  }
}

/**
 * Keeps the scenario and the URL fragment in step. The hash is read after mount and on `hashchange` (never during
 * render: the prerendered HTML has no hash, and reading it there breaks hydration), and every change is written back
 * with `history.replaceState`, so the address is always a link to what is on screen.
 */
export function useScenarioFragment(
  lang: Lang,
  scenario: Scenario,
  dispatch: Dispatch<ScenarioAction>,
) {
  // Declared first so that, on mount, it runs before the hash is read and sees the unread state.
  useEffect(() => {
    if (scenario !== UNREAD_SCENARIO) writeHash(scenario);
  }, [scenario]);

  useEffect(() => {
    readHash(lang, dispatch);
  }, [lang, dispatch]);

  useEffect(() => {
    const onHashChange = () => {
      if (isScenarioHash(window.location.hash)) readHash(lang, dispatch);
      // The skip link changed the hash: put the scenario back, so the address still reopens it.
      else if (scenario !== UNREAD_SCENARIO) writeHash(scenario);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [lang, scenario, dispatch]);
}
