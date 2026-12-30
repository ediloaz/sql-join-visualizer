import {
  enumParam,
  type ParamCodec,
  parseParams,
  serializeParams,
} from "@/lib/url-params";
import { createExample } from "./example";
import { JOIN_KIND_IDS, type JoinKind } from "./join-kinds";
import { rowKey } from "./model";
import { runJoin } from "./run-join";
import {
  DEFAULT_SCENARIO,
  ORDER_102_OWNERS,
  type Order102Owner,
  type Scenario,
  type Selection,
} from "./scenario";

export const LANGS = ["en", "es"] as const;

export type Lang = (typeof LANGS)[number];

/** The language of `/`; a fragment only names the language when it is another one. */
export const DEFAULT_LANG: Lang = "en";

export interface Fragment {
  readonly scenario: Scenario;
  /** The language the link asks for, or `null` when it does not say (or says something unknown): keep the route's. */
  readonly lang: Lang | null;
}

const ID = "[1-9]\\d*";
const NULLABLE_ID = `(${ID}|null)`;
const CUSTOMER_TOKEN = new RegExp(`^c(${ID})$`);
const ORDER_TOKEN = new RegExp(`^o(${ID})$`);
const ROW_TOKEN = new RegExp(`^r${NULLABLE_ID}-${NULLABLE_ID}$`);

const nullableId = (raw: string) => (raw === "null" ? null : Number(raw));

/** `c1`, `o104` or `r2-null`; whether it exists in the scenario is checked afterwards. */
const selectionParam: ParamCodec<Selection | null> = {
  fallback: null,
  parse(raw) {
    const customer = CUSTOMER_TOKEN.exec(raw)?.[1];
    if (customer) return { type: "customer", id: Number(customer) };
    const order = ORDER_TOKEN.exec(raw)?.[1];
    if (order) return { type: "order", id: Number(order) };
    const row = ROW_TOKEN.exec(raw);
    if (row?.[1] && row[2]) {
      return {
        type: "row",
        key: rowKey(nullableId(row[1]), nullableId(row[2])),
      };
    }
    return undefined;
  },
  serialize(selection) {
    switch (selection?.type) {
      case "customer":
        return `c${selection.id}`;
      case "order":
        return `o${selection.id}`;
      case "row":
        return `r${selection.key}`;
      default:
        return "";
    }
  },
};

/** `null` (the fallback, never written) when the fragment does not name a known language. */
const langParam: ParamCodec<Lang | null> = {
  fallback: null,
  parse: (raw) => LANGS.find((lang) => lang === raw),
  serialize: (lang) => lang ?? "",
};

const order102Param: ParamCodec<Order102Owner> = {
  fallback: DEFAULT_SCENARIO.order102To,
  parse: (raw) => ORDER_102_OWNERS.find((owner) => String(owner) === raw),
  serialize: String,
};

/** Each kind is its own token in the URL: `join=left`. */
const JOIN_TOKENS = Object.fromEntries(
  JOIN_KIND_IDS.map((kind) => [kind, kind]),
) as Record<JoinKind, JoinKind>;

const SCHEMA = {
  join: enumParam(JOIN_TOKENS, DEFAULT_SCENARIO.join),
  o102: order102Param,
  sel: selectionParam,
  lang: langParam,
};

/** Whether the selection names a customer, an order or a result row of the scenario. */
function existsIn(
  selection: Selection,
  { join, order102To }: Pick<Scenario, "join" | "order102To">,
) {
  const { customers, orders } = createExample(order102To);
  switch (selection.type) {
    case "customer":
      return customers.some(({ id }) => id === selection.id);
    case "order":
      return orders.some(({ id }) => id === selection.id);
    case "row":
      return runJoin(join, customers, orders).some(
        ({ key }) => key === selection.key,
      );
  }
}

/**
 * The scenario in a URL fragment (`#join=left&o102=2&sel=c1&lang=es`, with or without `#`). It never throws: each
 * invalid field falls back to its default, a selection that does not exist in the scenario is dropped and unknown
 * keys are ignored.
 */
export function parseFragment(hash: string | null | undefined): Fragment {
  const values = parseParams(SCHEMA, hash?.replace(/^#/, ""));
  const { join, o102: order102To, sel, lang } = values;
  const selection = sel && existsIn(sel, { join, order102To }) ? sel : null;
  return { scenario: { join, order102To, selection }, lang };
}

/** The fragment of a scenario, without `#` and with only what differs from the default: `""` for the default. */
export function serializeFragment(scenario: Scenario, lang: Lang) {
  return serializeParams(SCHEMA, {
    join: scenario.join,
    o102: scenario.order102To,
    sel: scenario.selection,
    lang: lang === DEFAULT_LANG ? null : lang,
  });
}
