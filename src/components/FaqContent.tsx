import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, Alert } from '@cb/ui';
import { faqNotice, faqs } from '../data/portal';

/** Hilfe & FAQ (Figma cb-App „Platformsuche_FAQ"): Hinweis + Accordion. */
export function FaqContent({ defaultOpen = 0 }: { defaultOpen?: number }) {
  return (
    <div className="flex flex-col gap-space-16">
      <Alert className="cb-light" variant="info" title="Bitte berücksichtigen Sie," description={faqNotice} role="note" />
      <Accordion type="single" collapsible defaultValue={`faq-${defaultOpen}`}>
        {faqs.map((faq, index) => (
          <AccordionItem key={faq.question} value={`faq-${index}`}>
            <AccordionTrigger>{faq.question}</AccordionTrigger>
            <AccordionContent>{faq.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
