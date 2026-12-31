import { siteConfig } from "@/config/site";
import type { Explanation, ExplanationKind } from "@/domain/join/explain";
import type { Lang } from "@/domain/join/fragment";
import type { JoinExplanationKey, JoinKind } from "@/domain/join/join-kinds";
import type { Faq } from "@/seo/structured-data";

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

/** The question a shared link asks, adapted to what is selected: one per kind of explanation. */
const shareQuestions = {
  join: ({ keyword, rows }) =>
    `Can you explain why this ${keyword} returns ${plural(rows, "row", "rows")}?`,
  "customer-repeated": ({ customer, count }) =>
    `Can you explain why ${customer} appears ${times(count)} in this SQL JOIN?`,
  "customer-single": ({ customer }) =>
    `Can you explain why ${customer} appears only once in this SQL JOIN?`,
  "customer-unmatched-kept": ({ customer, keyword }) =>
    `Can you explain why ${customer} appears with order_id NULL in this ${keyword}?`,
  "customer-unmatched-dropped": ({ customer, keyword }) =>
    `Can you explain why ${customer} is missing from this ${keyword}?`,
  "order-matched": ({ orderId, customer }) =>
    `Can you explain why order ${orderId} is paired with ${customer} in this SQL JOIN?`,
  "order-null-customer": ({ orderId }) =>
    `Can you explain why order ${orderId} is missing from this SQL JOIN?`,
  "order-missing-customer": ({ orderId }) =>
    `Can you explain why order ${orderId} is missing from this SQL JOIN?`,
  "row-match": ({ customer, orderId }) =>
    `Can you explain why this SQL JOIN returns the row ${customer} · ${orderId}?`,
} satisfies ExplanationCopy;

/** Every answer uses the example on the page, so it can be checked against the tables right above it. */
const faqs: readonly Faq[] = [
  {
    question: "What is a SQL JOIN?",
    answer:
      "A JOIN combines the rows of two tables with a condition. Here customers and orders are joined ON c.id = o.customer_id: each order is paired with the customer whose id equals its customer_id, so order 101 (customer_id 1) lands next to Ana, whose id is 1.",
  },
  {
    question: "How does INNER JOIN work?",
    answer:
      "INNER JOIN keeps only the pairs that meet the condition. In this example it returns 3 rows (Ana · 101, Ana · 102 and Sofía · 103) and leaves out Luis, who has no orders, and order 104, which has no customer.",
  },
  {
    question: "How does LEFT JOIN work?",
    answer:
      "LEFT JOIN returns every row of the left table, customers, matched or not. It gives the same 3 matches plus Luis · NULL: he has no orders, so order_id is filled with NULL, for 4 rows in total. Order 104 is still missing, because orders is the right table.",
  },
  {
    question: "Why does my JOIN return duplicate rows?",
    answer:
      "They are not duplicates: SQL returns one row for each match. Ana has two orders, 101 and 102, so she appears twice. Move order 102 to Luis and Ana appears once, while the total stays at 3 rows. Reach for DISTINCT or an aggregate only when you really want one row per customer.",
  },
  {
    question: "What happens with NULL values?",
    answer:
      "NULL means no value, and comparing anything with NULL is never true: it is UNKNOWN. Order 104 has customer_id NULL, so c.id = NULL matches no customer and the order appears in neither INNER JOIN nor LEFT JOIN. In LEFT JOIN, NULL also fills the order_id of Luis, who has no match.",
  },
];

/** Every text of the English page. Other languages implement the same `Dictionary`. */
export const en = {
  meta: {
    /** Name of the site in this language, as search results and social cards show it. */
    siteName: siteConfig.name,
    title: siteConfig.seo.title,
    description: siteConfig.seo.description,
    tagline: siteConfig.description,
  },
  chrome: {
    skipToContent: "Skip to content",
    language: {
      legend: "Language",
      names: { en: "English", es: "Español" } satisfies Record<Lang, string>,
    },
    footerLinks: siteConfig.footerLinks,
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
  share: {
    title: "Share this example",
    intro: "Try this interactive example:",
    whatsapp: "WhatsApp",
    copyLink: "Copy link",
    copied: "Link copied. Paste it wherever you want to share it.",
    copyFailed: "Could not copy the link. Copy the address from the browser.",
    share: "Share",
    questions: shareQuestions,
  },
  faq: {
    title: "SQL JOINs, explained with this example",
    lead: "Five questions, each answered with the tables above.",
    items: faqs,
  },
  notFound: {
    title: "Page not found",
    lead: "This address does not exist. The visualizer is one click away.",
    back: "Open the SQL JOIN Visualizer",
  },
};

export type Dictionary = typeof en;
