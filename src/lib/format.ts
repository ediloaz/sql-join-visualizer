import { siteConfig } from "@/config/site";

/**
 * Numbers, money, percentages and dates for people, with `Intl` and the locale of the site by default. Each function
 * takes the usual `Intl` options, so a tool can ask for more or fewer decimals without another helper.
 */

const DEFAULT_LOCALE = siteConfig.locale;

/** `formatNumber(1234.5)` → `1 234,5` in `es-CR`. Up to two decimals unless the options say otherwise. */
export function formatNumber(
  value: number,
  options: Intl.NumberFormatOptions = {},
  locale = DEFAULT_LOCALE,
): string {
  return new Intl.NumberFormat(locale, {
    maximumFractionDigits: 2,
    ...options,
  }).format(value);
}

/** `formatCurrency(1500, "CRC")` → `₡1 500,00`. The currency is an ISO 4217 code. */
export function formatCurrency(
  value: number,
  currency: string,
  options: Intl.NumberFormatOptions = {},
  locale = DEFAULT_LOCALE,
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    ...options,
  }).format(value);
}

/**
 * `formatPercent(12.5)` → `12,5%` in `es-CR`. The value is in percentage points (`12.5`, not `0.125`), as people write it.
 */
export function formatPercent(
  value: number,
  options: Intl.NumberFormatOptions = {},
  locale = DEFAULT_LOCALE,
): string {
  return new Intl.NumberFormat(locale, {
    style: "percent",
    maximumFractionDigits: 2,
    ...options,
  }).format(value / 100);
}

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * `formatDate("2027-01-31")` → `31 de enero de 2027`. A date without time (`YYYY-MM-DD`) is a calendar day and shows
 * the same day in every time zone; a `Date` or a full timestamp uses the time zone of the options, else the local one.
 * Throws a `RangeError` for an invalid date.
 */
export function formatDate(
  date: Date | string,
  options: Intl.DateTimeFormatOptions = { dateStyle: "long" },
  locale = DEFAULT_LOCALE,
): string {
  const calendarDay = typeof date === "string" && DATE_ONLY.test(date);
  const value =
    typeof date === "string"
      ? new Date(calendarDay ? `${date}T00:00:00Z` : date)
      : date;
  return new Intl.DateTimeFormat(locale, {
    ...(calendarDay ? { timeZone: "UTC" } : {}),
    ...options,
  }).format(value);
}

const DECIMAL = /^[-+−]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/;

/**
 * Reads a number typed by a person: either `,` or `.` as the decimal separator, a leading sign (also `−`) and spaces
 * around. No thousands separators, so `1.500` is one and a half. `null` when the text is empty or not a number.
 */
export function parseDecimal(text: string): number | null {
  const trimmed = text.trim();
  if (!DECIMAL.test(trimmed)) return null;
  const value = Number(trimmed.replace("−", "-").replace(",", "."));
  return Number.isFinite(value) ? value : null;
}
