import { ImageResponse } from "next/og";
import { BrandMark, imageFonts } from "@/seo/social-image";

/** The favicon and the two sizes the web manifest asks for, rendered at build time from the config. */
export const iconSizes = [
  { id: "32", size: 32 },
  { id: "192", size: 192 },
  { id: "512", size: 512 },
] as const;

export const contentType = "image/png";

export function generateImageMetadata() {
  return iconSizes.map(({ id, size }) => ({
    id,
    size: { width: size, height: size },
    contentType,
  }));
}

export default async function Icon({ id }: { id: Promise<string> }) {
  const requested = await id;
  const size =
    iconSizes.find((icon) => icon.id === requested)?.size ?? iconSizes[0].size;
  return new ImageResponse(
    <BrandMark size={size} radius={Math.round(size * 0.22)} />,
    { width: size, height: size, fonts: await imageFonts() },
  );
}
