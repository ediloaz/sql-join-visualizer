import { ImageResponse } from "next/og";
import { GENERATED_SOCIAL_IMAGE } from "@/seo/metadata";
import { imageFonts, SocialCard } from "@/seo/social-image";

export const alt = GENERATED_SOCIAL_IMAGE.alt;
export const size = {
  width: GENERATED_SOCIAL_IMAGE.width,
  height: GENERATED_SOCIAL_IMAGE.height,
};
export const contentType = "image/png";

/** Default social card of every page, rendered at build time from the config. */
export default async function OpengraphImage() {
  return new ImageResponse(<SocialCard />, {
    ...size,
    fonts: await imageFonts(),
  });
}
