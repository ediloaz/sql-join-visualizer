/**
 * State in the query string, described by a small schema: each parameter knows its default, how to read it and how to
 * write it. Reading never throws (anything missing or invalid is the default) and writing leaves the defaults out,
 * so the default state is the clean URL. Never put anything sensitive in a URL.
 *
 * ```ts
 * const schema = { modo: enumParam({ of: "de", change: "variacion" }, "of"), a: numberParam(10) };
 * parseParams(schema, "?modo=variacion&a=abc"); // { modo: "change", a: 10 }
 * serializeParams(schema, { modo: "of", a: 25 }); // "a=25"
 * ```
 */

/** One query parameter: `parse` returns `undefined` for a value it does not accept. */
export interface ParamCodec<T> {
  readonly fallback: T;
  parse(raw: string): T | undefined;
  serialize(value: T): string;
}

/** Parameter names (the keys, as they appear in the URL) and their codecs. */
export type ParamSchema = Readonly<Record<string, ParamCodec<unknown>>>;

export type ParamValues<S extends ParamSchema> = {
  -readonly [K in keyof S]: S[K] extends ParamCodec<infer T> ? T : never;
};

/** What `parseParams` reads: `URLSearchParams`, Next.js's read-only version, or a query string. */
export interface ParamSource {
  get(name: string): string | null;
}

/**
 * One of a fixed set of values, each with its token in the URL, which can be shorter or in the language of the site:
 * `enumParam({ "percent-of": "de", change: "variacion" }, "percent-of")`.
 */
export function enumParam<T extends string>(
  tokens: Readonly<Record<T, string>>,
  fallback: NoInfer<T>,
): ParamCodec<T> {
  const entries = Object.entries(tokens) as [T, string][];
  return {
    fallback,
    parse: (raw) => entries.find(([, token]) => token === raw)?.[0],
    serialize: (value) => tokens[value],
  };
}

export interface NumberParamOptions {
  readonly min?: number;
  readonly max?: number;
  /** Accept only whole numbers. */
  readonly integer?: boolean;
}

const NUMBER = /^-?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?$/i;

/** A finite number written with `.` as the decimal separator, within the limits. */
export function numberParam(
  fallback: number,
  { min = -Infinity, max = Infinity, integer = false }: NumberParamOptions = {},
): ParamCodec<number> {
  return {
    fallback,
    parse(raw) {
      if (!NUMBER.test(raw)) return undefined;
      const value = Number(raw);
      const valid =
        Number.isFinite(value) &&
        value >= min &&
        value <= max &&
        (!integer || Number.isInteger(value));
      return valid ? value : undefined;
    },
    serialize: (value) => String(value),
  };
}

function sourceOf(source: ParamSource | string | null | undefined) {
  if (source == null) return new URLSearchParams();
  return typeof source === "string" ? new URLSearchParams(source) : source;
}

/** The state in a query string; unknown parameters are ignored. */
export function parseParams<S extends ParamSchema>(
  schema: S,
  source: ParamSource | string | null | undefined,
): ParamValues<S> {
  const params = sourceOf(source);
  const values: Record<string, unknown> = {};
  for (const [name, codec] of Object.entries(schema)) {
    const raw = params.get(name)?.trim();
    const parsed = raw ? codec.parse(raw) : undefined;
    values[name] = parsed === undefined ? codec.fallback : parsed;
  }
  return values as ParamValues<S>;
}

/** The query string of a state, without `?`, in the order of the schema and without the defaults. */
export function serializeParams<S extends ParamSchema>(
  schema: S,
  values: ParamValues<S>,
): string {
  const query = new URLSearchParams();
  for (const [name, codec] of Object.entries(schema)) {
    const value = values[name as keyof S];
    if (value === codec.fallback) continue;
    query.set(name, codec.serialize(value));
  }
  return query.toString();
}
