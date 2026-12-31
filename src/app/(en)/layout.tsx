import type { ReactNode } from "react";
import { SiteDocument } from "../site-document";

/** The document of the English page, `/`. */
export default function EnglishLayout({ children }: { children: ReactNode }) {
  return <SiteDocument lang="en">{children}</SiteDocument>;
}
