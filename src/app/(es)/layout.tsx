import type { ReactNode } from "react";
import { SiteDocument } from "../site-document";

/** The document of the Spanish page, `/es`. */
export default function SpanishLayout({ children }: { children: ReactNode }) {
  return <SiteDocument lang="es">{children}</SiteDocument>;
}
