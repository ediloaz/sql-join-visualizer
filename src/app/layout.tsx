import type { Metadata } from "next";
import type { ReactNode } from "react";
import { rootMetadata } from "@/seo/metadata";

export const metadata: Metadata = rootMetadata;

/**
 * Shared defaults only. The document itself (`<html lang>`, header, footer) belongs to the layout of each language,
 * because the prerendered `<html>` must already carry the page's language.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
