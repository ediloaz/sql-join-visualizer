import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { siteConfig, siteDomain } from "@/config/site";
import { brandPalette } from "./brand-colors";

// Images are rendered at build time by `next/og`, which reads neither WOFF2 nor variable fonts: these are static WOFF
// instances of the faces in `src/app/fonts.ts` (same folder and licenses). Swap them too when you change the fonts.
const FONT_DIR = join(process.cwd(), "src", "styles", "fonts");
const HEADING_FONT_FILE = "bricolage-grotesque-latin-700-normal.woff";
const TEXT_FONT_FILE = "figtree-latin-400-normal.woff";

const HEADING = "Heading";
const TEXT = "Text";

const palette = brandPalette(siteConfig.theme.primaryColor);

/** First letter of the short name, as in the header. */
export const monogram = [...siteConfig.shortName][0]?.toUpperCase() ?? "";

/** The faces the images use, read from disk once per image. */
export async function imageFonts() {
  const [heading, text] = await Promise.all([
    readFile(join(FONT_DIR, HEADING_FONT_FILE)),
    readFile(join(FONT_DIR, TEXT_FONT_FILE)),
  ]);
  return [
    {
      name: HEADING,
      data: heading,
      weight: 700 as const,
      style: "normal" as const,
    },
    { name: TEXT, data: text, weight: 400 as const, style: "normal" as const },
  ];
}

/** The monogram on the brand color, filling the image. `radius` 0 for platforms that round it themselves. */
export function BrandMark({ size, radius }: { size: number; radius: number }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: radius,
        background: palette.primary,
        color: palette.onPrimary,
        fontFamily: HEADING,
        fontWeight: 700,
        fontSize: Math.round(size * 0.62),
        lineHeight: 1,
      }}
    >
      {monogram}
    </div>
  );
}

/** Long descriptions get a smaller size so they fit in four lines at most. */
function headlineSize(text: string): number {
  if (text.length <= 60) return 72;
  if (text.length <= 100) return 60;
  return 48;
}

/**
 * Social card of the site: brand, description and domain, in the site's faces and colors. Only flexbox, the layout
 * subset the renderer supports. A page in another language passes its own name and description.
 */
export function SocialCard({
  name = siteConfig.name,
  description = siteConfig.description,
}: {
  name?: string;
  description?: string;
} = {}) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px",
        background: palette.canvas,
        borderLeft: `16px solid ${palette.primary}`,
        color: palette.ink,
        fontFamily: TEXT,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <div style={{ display: "flex", width: 88, height: 88 }}>
          <BrandMark size={88} radius={22} />
        </div>
        <div
          style={{
            display: "flex",
            fontFamily: HEADING,
            fontWeight: 700,
            fontSize: 44,
          }}
        >
          {name}
        </div>
      </div>
      <div
        style={{
          display: "flex",
          maxWidth: 1000,
          fontFamily: HEADING,
          fontWeight: 700,
          fontSize: headlineSize(description),
          lineHeight: 1.1,
          letterSpacing: -1,
        }}
      >
        {description}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          fontSize: 30,
          color: palette.inkMuted,
        }}
      >
        <div
          style={{
            display: "flex",
            width: 40,
            height: 6,
            borderRadius: 3,
            background: palette.primary,
          }}
        />
        {siteDomain}
      </div>
    </div>
  );
}
