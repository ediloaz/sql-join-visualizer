import { parseDecimal } from "@/lib/format";

/**
 * The three everyday percentage questions:
 * - `of`: what is `a` % of `b`? (13 % of 25 000 → 3 250)
 * - `ratio`: what percentage of `b` is `a`? (30 of 120 → 25 %)
 * - `change`: how much did `a` change to become `b`? (80 → 100 → +25 %)
 */
export type PercentageMode = "of" | "ratio" | "change";

export const PERCENTAGE_MODES: readonly PercentageMode[] = [
  "of",
  "ratio",
  "change",
];

/** Largest magnitude accepted as input: beyond it a result would lose digits on screen. */
export const MAX_OPERAND = 1e12;

export type OperandError = "empty" | "not-a-number" | "too-large";

export type Operand =
  | { readonly ok: true; readonly value: number }
  | { readonly ok: false; readonly error: OperandError };

/** A typed value checked for the calculator: `readOperand("12,5")` → `{ ok: true, value: 12.5 }`. */
export function readOperand(text: string): Operand {
  if (text.trim() === "") return { ok: false, error: "empty" };
  const value = parseDecimal(text);
  if (value === null) return { ok: false, error: "not-a-number" };
  if (Math.abs(value) > MAX_OPERAND) return { ok: false, error: "too-large" };
  return { ok: true, value };
}

export type PercentageResult =
  | { readonly ok: true; readonly value: number }
  /** `ratio` of a zero total, or `change` from zero: there is no percentage of nothing. */
  | { readonly ok: false; readonly error: "division-by-zero" };

/**
 * Drops the noise of binary floating point (`0.1 + 0.2`) and the negative zero, so results read as people expect.
 * Fifteen significant digits is what a double can always hold.
 */
function tidy(value: number): number {
  return value === 0 ? 0 : Number(value.toPrecision(15));
}

const ok = (value: number): PercentageResult => ({
  ok: true,
  value: tidy(value),
});
const divisionByZero: PercentageResult = {
  ok: false,
  error: "division-by-zero",
};

/** `a` % of `b`. Multiplying before dividing keeps `15 % of 80` at exactly 12. */
export function percentOf(percent: number, total: number): PercentageResult {
  return ok((percent * total) / 100);
}

/** Share of `whole` that `part` is, in percentage points. */
export function percentRatio(part: number, whole: number): PercentageResult {
  return whole === 0 ? divisionByZero : ok((part * 100) / whole);
}

/**
 * Change from `from` to `to`, in percentage points over the size of the start: from −50 to −25 is +50 %, since the
 * value went up by half of its size.
 */
export function percentChange(from: number, to: number): PercentageResult {
  return from === 0 ? divisionByZero : ok(((to - from) * 100) / Math.abs(from));
}

export function calculatePercentage(
  mode: PercentageMode,
  a: number,
  b: number,
): PercentageResult {
  switch (mode) {
    case "of":
      return percentOf(a, b);
    case "ratio":
      return percentRatio(a, b);
    case "change":
      return percentChange(a, b);
  }
}
