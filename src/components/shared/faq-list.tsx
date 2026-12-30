import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { faqNode, type Faq } from "@/seo/structured-data";
import { JsonLd } from "./json-ld";

/**
 * Questions and answers on native `<details>` (in the HTML, readable without JavaScript) and their `FAQPage`, built
 * from the same list so both always say the same. For the `faq` zone of `ToolLayout`.
 */
export function FaqList({ faqs }: { faqs: readonly Faq[] }) {
  if (faqs.length === 0) return null;
  return (
    <>
      <Accordion>
        {faqs.map(({ question, answer }) => (
          <AccordionItem key={question} title={question}>
            <p>{answer}</p>
          </AccordionItem>
        ))}
      </Accordion>
      <JsonLd nodes={[faqNode(faqs)]} />
    </>
  );
}
