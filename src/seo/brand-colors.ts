/**
 * The light-theme colors of `src/styles/theme.css` as literal hex values, for the generated icons and social card:
 * the image renderer and the web manifest cannot read CSS variables. Same formulas as the CSS (`color-mix` in Oklab,
 * same bases and percentages), so a rebrand of `theme.primaryColor` changes both alike.
 */

type Triple = readonly [number, number, number];

/** Near black of `--on-primary` on light brand colors: `oklch(0.16 0 0)`. */
const NEAR_BLACK = "#0d0d0d";

/** Oklab lightness where white and near black reach the same contrast on the brand color. */
const ON_PRIMARY_THRESHOLD = 0.565;

/** sRGB channels from 0 to 1. */
function parseHex(hex: string): Triple {
  const digits = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex)?.[1];
  if (!digits) throw new Error(`Expected a hex color, got "${hex}".`);
  const short = digits.length === 3;
  const channel = (index: number) =>
    parseInt(
      short
        ? digits.charAt(index).repeat(2)
        : digits.slice(index * 2, index * 2 + 2),
      16,
    ) / 255;
  return [channel(0), channel(1), channel(2)];
}

function toHex(rgb: Triple): string {
  const byte = (c: number) =>
    Math.round(Math.min(1, Math.max(0, c)) * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${byte(rgb[0])}${byte(rgb[1])}${byte(rgb[2])}`;
}

const toLinear = (c: number) =>
  c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const fromLinear = (c: number) =>
  c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055;

function toOklab(hex: string): Triple {
  const [sr, sg, sb] = parseHex(hex);
  const r = toLinear(sr);
  const g = toLinear(sg);
  const b = toLinear(sb);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function fromOklab([L, a, b]: Triple): string {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return toHex([
    fromLinear(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    fromLinear(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    fromLinear(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ]);
}

/** `color-mix(in oklab, color amount, base)`, with `amount` from 0 to 1. */
export function mixOklab(color: string, base: string, amount: number): string {
  const from = toOklab(color);
  const to = toOklab(base);
  const mix = (i: 0 | 1 | 2) => from[i] * amount + to[i] * (1 - amount);
  return fromOklab([mix(0), mix(1), mix(2)]);
}

/** Text color on a fill of `hex`: white on dark colors, near black on light ones (the rule of `--on-primary`). */
export function textOn(hex: string): string {
  return toOklab(hex)[0] > ON_PRIMARY_THRESHOLD ? NEAR_BLACK : "#ffffff";
}

/** The light theme derived from the brand color. */
export function brandPalette(primary: string) {
  return {
    primary: toHex(parseHex(primary)),
    onPrimary: textOn(primary),
    canvas: mixOklab(primary, "#fafaf9", 0.03),
    primarySoft: mixOklab(primary, "#ffffff", 0.14),
    line: mixOklab(primary, "#e3e6e4", 0.08),
    ink: mixOklab(primary, "#111514", 0.1),
    inkMuted: mixOklab(primary, "#525957", 0.08),
  } as const;
}
