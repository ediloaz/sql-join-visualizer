import { JOIN_KINDS, type JoinDefinition, type JoinKind } from "./join-kinds";

/** What a piece of the query is, so the UI can highlight it. `alias` covers table aliases and `AS` names. */
export type SqlTokenType =
  | "keyword"
  | "identifier"
  | "alias"
  | "operator"
  | "punctuation"
  | "whitespace";

export interface SqlToken {
  readonly type: SqlTokenType;
  readonly text: string;
}

const token = (type: SqlTokenType, text: string): SqlToken => ({ type, text });
const keyword = (text: string) => token("keyword", text);

const SPACE = token("whitespace", " ");
const NEWLINE = token("whitespace", "\n");
const INDENT = token("whitespace", "\n    ");
const COMMA = token("punctuation", ",");

/** `c.id` → alias, dot, column. */
const column = (alias: string, name: string) => [
  token("alias", alias),
  token("punctuation", "."),
  token("identifier", name),
];

/** The query for a JOIN definition, built piece by piece (the text is never parsed back). */
export function sqlTokensOf(
  join: Pick<JoinDefinition, "keyword" | "onClause">,
): SqlToken[] {
  const on = join.onClause
    ? [
        INDENT,
        keyword("ON"),
        SPACE,
        ...column("c", "id"),
        SPACE,
        token("operator", "="),
        SPACE,
        ...column("o", "customer_id"),
      ]
    : [];
  return [
    keyword("SELECT"),
    INDENT,
    ...column("c", "id"),
    COMMA,
    INDENT,
    ...column("c", "name"),
    COMMA,
    INDENT,
    ...column("o", "id"),
    SPACE,
    keyword("AS"),
    SPACE,
    token("alias", "order_id"),
    NEWLINE,
    keyword("FROM"),
    SPACE,
    token("identifier", "customers"),
    SPACE,
    token("alias", "c"),
    NEWLINE,
    keyword(join.keyword),
    SPACE,
    token("identifier", "orders"),
    SPACE,
    token("alias", "o"),
    ...on,
    NEWLINE,
    keyword("ORDER BY"),
    SPACE,
    ...column("c", "id"),
    COMMA,
    SPACE,
    ...column("o", "id"),
    token("punctuation", ";"),
  ];
}

/** The query of the tool for a kind of JOIN; `tokens.map((t) => t.text).join("")` is the SQL to copy. */
export function buildSqlTokens(kind: JoinKind) {
  return sqlTokensOf(JOIN_KINDS[kind]);
}
