import { type JoinStrategy, innerStrategy, leftStrategy } from "./strategies";

/** Everything the app needs to know about one kind of JOIN. */
export interface JoinDefinition {
  /** The keyword in the generated SQL. */
  readonly keyword: string;
  /** Whether the query has an `ON` clause (a CROSS JOIN would not). */
  readonly onClause: boolean;
  /** Key of the sentence that describes the rule of this JOIN; the UI translates it. */
  readonly explanationKey: string;
  readonly strategy: JoinStrategy;
}

/**
 * The supported kinds of JOIN. A new one (RIGHT, FULL OUTER, CROSS) is a new entry with its strategy: the engine, the
 * SQL, the explanations and the URL fragment read this registry and need no other change.
 */
export const JOIN_KINDS = {
  inner: {
    keyword: "INNER JOIN",
    onClause: true,
    explanationKey: "matches-only",
    strategy: innerStrategy,
  },
  left: {
    keyword: "LEFT JOIN",
    onClause: true,
    explanationKey: "keeps-unmatched-customers",
    strategy: leftStrategy,
  },
} as const satisfies Record<string, JoinDefinition>;

export type JoinKind = keyof typeof JOIN_KINDS;

export type JoinExplanationKey =
  (typeof JOIN_KINDS)[JoinKind]["explanationKey"];

/** The kinds in the order the UI offers them. */
export const JOIN_KIND_IDS = Object.keys(JOIN_KINDS) as JoinKind[];
