import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@cb/ui';
import { PageContainer } from '../layout/PageContainer';
import { FaqContent } from '../components/FaqContent';
import { infoPages } from '../data/portal';
import { paths } from '../lib/paths';
import { NotFound } from './NotFound';

/** Service- und Rechtsseiten: im Prototyp nur „Hilfe & FAQ" mit Inhalt, sonst ein klarer Platzhalter. */
export function InfoSeite() {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const title = infoPages[slug];
  if (!title) return <NotFound />;

  return (
    <PageContainer className="pt-space-24 lg:pt-space-32">
      <div className="mx-auto flex max-w-[736px] flex-col gap-space-24">
        <h1 className="font-headline text-type-heading-h3 text-text-primary sm:text-type-heading-h2">{title}</h1>
        {slug === 'hilfe' ? (
          <section aria-labelledby="faq-titel" className="flex flex-col gap-space-16">
            <h2 id="faq-titel" className="cdx-type-heading-h3 text-text-primary">
              Häufige Fragen
            </h2>
            <FaqContent />
          </section>
        ) : (
          <section className="flex flex-col items-start gap-space-16 rounded-24 border border-border-subtle bg-bg-surface p-space-24">
            <p className="cdx-type-body-medium text-text-secondary">
              Diese Seite ist nicht Teil des Prototyps. Im fertigen Vorteilsportal steht hier der Inhalt zu „{title}“.
            </p>
            <Button variant="secondary" onClick={() => navigate(paths.home)}>
              Zur Startseite
            </Button>
          </section>
        )}
      </div>
    </PageContainer>
  );
}
