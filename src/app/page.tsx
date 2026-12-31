import { JoinVisualizer } from "@/components/join/join-visualizer";
import { JsonLd } from "@/components/shared/json-ld";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/config/site";
import { en } from "@/i18n/en";
import { buildMetadata } from "@/seo/metadata";
import { websiteNode } from "@/seo/structured-data";

export const metadata = buildMetadata({
  title: siteConfig.seo.title,
  description: siteConfig.seo.description,
  path: "/",
});

export default function Home() {
  return (
    <Container className="py-5 sm:py-8">
      {/* Compact on purpose: the tool, not the heading, fills the first screen. */}
      <div className="mb-4 sm:mb-5">
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">
          {en.page.title}
        </h1>
        <p className="mt-1 text-ink-muted sm:text-lg">{en.page.lead}</p>
      </div>
      <JoinVisualizer lang="en" />
      <JsonLd nodes={[websiteNode()]} />
    </Container>
  );
}
