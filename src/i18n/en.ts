import type { Explanation, ExplanationKind } from "@/domain/join/explain";
import type { JoinExplanationKey, JoinKind } from "@/domain/join/join-kinds";

type ParamsOf<K extends ExplanationKind> = Extract<
  Explanation,
  { kind: K }
>["params"];

/** One sentence per kind of explanation the engine returns, filled with its params. */
export type ExplanationCopy = {
  readonly [K in ExplanationKind]: (params: ParamsOf<K>) => string;
};

/** The sentence that states the rule of each kind of JOIN. */
export type JoinRuleCopy = {
  readonly [K in JoinExplanationKey]: (params: {
    keyword: string;
    rows: number;
  }) => string;
};

const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six"];

const numberWord = (count: number) => NUMBER_WORDS[count] ?? String(count);

function times(count: number) {
  if (count === 1) return "once";
  if (count === 2) return "twice";
  return `${numberWord(count)} times`;
}

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

/** Pronouns of the example customers (Ana, Luis, Sofía); anyone else is "they". */
const PRONOUNS: Readonly<Record<number, { subject: string; object: string }>> =
  {
    1: { subject: "she has", object: "her" },
    2: { subject: "he has", object: "him" },
    3: { subject: "she has", object: "her" },
  };

const pronounsOf = (customerId: number) =>
  PRONOUNS[customerId] ?? { subject: "they have", object: "them" };

const rules = {
  "matches-only": ({ keyword, rows }) =>
    `${keyword} returns only the pairs where c.id = o.customer_id: ${plural(rows, "row", "rows")}. Customers and orders without a match are left out.`,
  "keeps-unmatched-customers": ({ keyword, rows }) =>
    `${keyword} returns every match and keeps each customer without one, with order_id = NULL: ${plural(rows, "row", "rows")}.`,
} satisfies JoinRuleCopy;

const explanations = {
  join: ({ keyword, rule, rows }) => rules[rule]({ keyword, rows }),
  "customer-repeated": ({ customerId, customer, count }) =>
    `${customer} appears ${times(count)} because ${pronounsOf(customerId).subject} ${numberWord(count)} matching orders. SQL returns one row for each match.`,
  "customer-single": ({ customerId, customer, orderId }) =>
    `${customer} appears once because ${pronounsOf(customerId).subject} one matching order: ${orderId}.`,
  "customer-unmatched-kept": ({ customerId, customer, keyword }) =>
    `${customer} has no orders, so ${keyword} keeps ${pronounsOf(customerId).object} and fills order_id with NULL.`,
  "customer-unmatched-dropped": ({ customerId, customer, keyword }) =>
    `${customer} has no orders, so ${keyword} leaves ${pronounsOf(customerId).object} out of the result. LEFT JOIN would keep ${pronounsOf(customerId).object} with order_id = NULL.`,
  "order-matched": ({ orderId, customerId, customer }) =>
    `Order ${orderId} has customer_id ${customerId}, which equals the id of ${customer}, so the JOIN pairs it with ${customer}.`,
  "order-null-customer": ({ orderId }) =>
    `Order ${orderId} has no customer: customer_id is NULL, and NULL never equals anything, so it matches no row.`,
  "order-missing-customer": ({ orderId, customerId }) =>
    `Order ${orderId} has customer_id ${customerId}, but no customer has that id, so it matches no row.`,
  "row-match": ({ customer, customerId, orderId }) =>
    `This row exists because c.id of ${customer} (${customerId}) equals o.customer_id of order ${orderId}. Each match becomes one row.`,
} satisfies ExplanationCopy;

/** Every text of the English page. Other languages implement the same `Dictionary`. */
export const en = {
  chrome: {
    skipToContent: "Skip to content",
    theme: {
      legend: "Theme",
      light: "Light",
      dark: "Dark",
      system: "System",
    },
    footer: {
      nav: "Footer",
      madeBy: "Made by",
      sourceCode: "Source on GitHub",
    },
  },
  page: {
    title: "SQL JOIN Visualizer",
    lead: "Understand SQL JOINs by seeing how rows connect.",
  },
  controls: {
    joinKind: "JOIN type",
    joinKinds: {
      inner: { label: "INNER JOIN", hint: "Matches only" },
      left: { label: "LEFT JOIN", hint: "Every customer" },
    } satisfies Record<JoinKind, { label: string; hint: string }>,
    move102: "Move order 102 to Luis",
    move102Hint: "In the example it belongs to Ana.",
    reset: "Reset example",
  },
  tables: {
    customers: "Customers",
    orders: "Orders",
    result: "Result",
    /** How the query names each table: SQL, the same in every language. */
    customersSql: "customers c",
    ordersSql: "orders o",
    columns: {
      id: "id",
      name: "name",
      customerId: "customer_id",
      orderId: "order_id",
    },
    selectCustomer: (id: number, name: string) => `Customer ${id}, ${name}`,
    selectOrder: (id: number) => `Order ${id}`,
    selectRow: (customer: string, orderId: number | null) =>
      `Result row ${customer}, order ${orderId ?? "NULL"}`,
    null: "NULL",
  },
  metrics: {
    label: "Result metrics",
    rowsReturned: "Rows returned",
    matchedCustomers: "Matched customers",
    unmatchedCustomers: "Unmatched customers",
  },
  sql: {
    title: "SQL",
    copy: "Copy SQL",
    copied: "SQL copied to the clipboard.",
    copyFailed: "Could not copy it. Select the query and copy it by hand.",
  },
  explanation: {
    title: "Why this result",
    hint: "Select a customer, an order or a result row to trace it.",
    clear: "Clear selection",
    escapeKey: "Esc",
    escape: "clears",
    condition: "ON",
    conditionSql: "c.id = o.customer_id",
    conditionNull: "c.id = NULL",
    conditionTrue: "TRUE",
    conditionUnknown: "UNKNOWN",
    legend: {
      title: "Legend",
      match: "Matching rows share a color",
      noMatch: "No match",
      nullMark: "NULL",
      null: "No value",
    },
    kinds: explanations,
  },
};

export type Dictionary = typeof en;
