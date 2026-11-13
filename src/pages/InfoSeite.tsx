import { useParams } from 'react-router-dom';
import { PageContainer } from '../layout/PageContainer';
import { FaqContent } from '../components/FaqContent';
import { NotFound } from './NotFound';

/** Hilfe & FAQ. Kontakt, Impressum und Datenschutz verlinkt der Footer auf corporate-benefits.de. */
export function InfoSeite() {
  const { slug = '' } = useParams();
  if (slug !== 'hilfe') return <NotFound />;

  return (
    <PageContainer className="pt-space-8 lg:pt-space-32">
      <div className="mx-auto flex max-w-[736px] flex-col gap-space-24">
        <h1 className="font-headline text-type-heading-h3 text-text-primary sm:text-type-heading-h2">Hilfe & FAQ</h1>
        <section aria-labelledby="faq-titel" className="flex flex-col gap-space-16">
          <h2 id="faq-titel" className="cdx-type-heading-h3 text-text-primary">
            Häufige Fragen
          </h2>
          <FaqContent />
        </section>
      </div>
    </PageContainer>
  );
}
