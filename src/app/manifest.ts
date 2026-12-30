import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { brandPalette } from "@/seo/brand-colors";
import { iconSizes } from "./icon";

const palette = brandPalette(siteConfig.theme.primaryColor);

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: siteConfig.shortName,
    description: siteConfig.description,
    lang: siteConfig.locale,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: palette.canvas,
    theme_color: palette.primary,
    icons: iconSizes
      .filter(({ size }) => size >= 192)
      .map(({ id, size }) => ({
        src: `/icon/${id}`,
        sizes: `${size}x${size}`,
        type: "image/png",
      })),
  };
}
