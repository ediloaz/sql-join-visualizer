import { createExample } from "@/domain/join/example";
import type { JoinKind } from "@/domain/join/join-kinds";
import { runJoin } from "@/domain/join/run-join";
import {
  DEFAULT_SCENARIO,
  type Order102Owner,
  type Scenario,
  type Selection,
} from "@/domain/join/scenario";

export type ScenarioAction =
  | { readonly type: "set-join"; readonly join: JoinKind }
  | { readonly type: "set-order-102"; readonly owner: Order102Owner }
  /** Selecting what is already selected clears it. */
  | { readonly type: "toggle-selection"; readonly selection: Selection }
  | { readonly type: "clear-selection" }
  | { readonly type: "reset" }
  /** A whole scenario from elsewhere, such as a shared link. */
  | { readonly type: "replace"; readonly scenario: Scenario };

const rowsOf = ({ join, order102To }: Scenario) => {
  const { customers, orders } = createExample(order102To);
  return runJoin(join, customers, orders);
};

const idOf = (selection: Selection) =>
  selection.type === "row" ? selection.key : String(selection.id);

const sameSelection = (a: Selection | null, b: Selection) =>
  a !== null && a.type === b.type && idOf(a) === idOf(b);

/**
 * A selected result row can vanish when the JOIN or order 102 changes (`Luis · NULL` under INNER, `Ana · 102` once
 * 102 moves). The selection then follows what the row was about: its order if it had one, otherwise its customer.
 */
function keepSelection(previous: Scenario, next: Scenario): Scenario {
  const { selection } = next;
  if (selection?.type !== "row") return next;
  if (rowsOf(next).some(({ key }) => key === selection.key)) return next;
  const row = rowsOf(previous).find(({ key }) => key === selection.key);
  let fallback: Selection | null = null;
  if (row?.order) fallback = { type: "order", id: row.order.id };
  else if (row?.customer) fallback = { type: "customer", id: row.customer.id };
  return { ...next, selection: fallback };
}

/** The only state of the tool: everything on screen is derived from the scenario. */
export function scenarioReducer(
  state: Scenario,
  action: ScenarioAction,
): Scenario {
  switch (action.type) {
    case "set-join":
      return keepSelection(state, { ...state, join: action.join });
    case "set-order-102":
      return keepSelection(state, { ...state, order102To: action.owner });
    case "toggle-selection":
      return {
        ...state,
        selection: sameSelection(state.selection, action.selection)
          ? null
          : action.selection,
      };
    case "clear-selection":
      return { ...state, selection: null };
    case "reset":
      return DEFAULT_SCENARIO;
    case "replace":
      return action.scenario;
  }
}
