import {
  PERCENTAGE_FAQS,
  PERCENTAGE_PAGE,
  PercentageInfo,
} from "@/components/demo/demo-content";
import { PercentageCalculator } from "@/components/demo/percentage-calculator";
import { FaqList } from "@/components/shared/faq-list";
import { JsonLd } from "@/components/shared/json-ld";
import { siteConfig } from "@/config/site";
import { buildMetadata } from "@/seo/metadata";
import { webApplicationNode, websiteNode } from "@/seo/structured-data";

export const metadata = buildMetadata({
  title: siteConfig.seo.title,
  description: siteConfig.seo.description,
  path: "/",
});

export default function Home() {
  return (
    <>
      <PercentageCalculator
        info={<PercentageInfo />}
        faq={<FaqList faqs={PERCENTAGE_FAQS} />}
      />
      <JsonLd
        nodes={[
          websiteNode(),
          webApplicationNode({
            path: "/",
            name: PERCENTAGE_PAGE.title,
            description: PERCENTAGE_PAGE.description,
          }),
        ]}
      />
    </>
  );
}
