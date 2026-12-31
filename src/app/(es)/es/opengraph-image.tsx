import { ImageResponse } from "next/og";
import { es } from "@/i18n/es";
import { imageFonts, SocialCard } from "@/seo/social-image";

export const alt = `${es.meta.siteName}: ${es.meta.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social card of the Spanish page, with its name and tagline. */
export default async function OpengraphImage() {
  return new ImageResponse(
    <SocialCard name={es.meta.siteName} description={es.meta.tagline} />,
    { ...size, fonts: await imageFonts() },
  );
}
