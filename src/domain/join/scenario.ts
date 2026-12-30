import type { JoinKind } from "./join-kinds";

/** The customers order 102 can belong to in the experiment: Ana (1, as in the example) or Luis (2). */
export const ORDER_102_OWNERS = [1, 2] as const;

export type Order102Owner = (typeof ORDER_102_OWNERS)[number];

/** What is selected: a customer or an order by id, or a result row by its key. */
export type Selection =
  | { readonly type: "customer"; readonly id: number }
  | { readonly type: "order"; readonly id: number }
  | { readonly type: "row"; readonly key: string };

/** Everything the user can change; the rows, explanations and metrics are derived from it. */
export interface Scenario {
  readonly join: JoinKind;
  readonly order102To: Order102Owner;
  readonly selection: Selection | null;
}

export const DEFAULT_SCENARIO: Scenario = {
  join: "inner",
  order102To: 1,
  selection: null,
};
