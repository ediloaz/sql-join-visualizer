import {
  jsonLdGraph,
  serializeJsonLd,
  type JsonLdNode,
} from "@/seo/structured-data";

/** Structured data of a page, in the prerendered HTML. Pass only nodes the page's visible content backs. */
export function JsonLd({ nodes }: { nodes: readonly JsonLdNode[] }) {
  if (nodes.length === 0) return null;
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLdGraph(nodes)) }}
    />
  );
}
