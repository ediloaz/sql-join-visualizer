import { ImageResponse } from "next/og";
import { BrandMark, imageFonts } from "@/seo/social-image";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Touch icon: a full square, the system rounds the corners. */
export default async function AppleIcon() {
  return new ImageResponse(<BrandMark size={size.width} radius={0} />, {
    ...size,
    fonts: await imageFonts(),
  });
}
