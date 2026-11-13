import { useNavigate } from 'react-router-dom';
import { Button } from '@cb/ui';
import { PageContainer } from '../layout/PageContainer';
import { OfferList } from '../components/OfferList';
import { EmptyState } from '../components/EmptyState';
import { findOffer, type Offer } from '../data/offers';
import { countLabel } from '../lib/format';
import { paths } from '../lib/paths';
import { usePortalState } from '../state/portal';

/** Merkliste (Header-Button „Merkliste"): gespeicherte Angebote als Liste, zuletzt gemerkte zuerst. */
export function Merkliste() {
  const navigate = useNavigate();
  const { bookmarks } = usePortalState();
  const saved = [...bookmarks]
    .reverse()
    .map((id) => findOffer(id))
    .filter((offer): offer is Offer => Boolean(offer));

  return (
    <PageContainer className="pt-space-8 lg:pt-space-32">
      <div className="mx-auto flex max-w-[736px] flex-col gap-space-32">
        <header className="flex flex-col gap-space-8">
          <h1 className="font-headline text-type-heading-h3 text-text-primary sm:text-type-heading-h2">Merkliste</h1>
          <p className="cdx-type-body-medium text-text-secondary">
            {saved.length > 0
              ? `${countLabel(saved.length, 'gespeichertes Angebot', 'gespeicherte Angebote')}, zuletzt gemerkte zuerst.`
              : 'Ihre Lieblingsangebote auf einen Blick.'}
          </p>
        </header>

        {saved.length === 0 ? (
          <EmptyState
            icon="bookmark/outline"
            title="Ihre Merkliste ist noch leer"
            action={<Button onClick={() => navigate(paths.offers)}>Angebote entdecken</Button>}
          >
            Tippen Sie bei einem Angebot auf das Lesezeichen. Gemerkte Angebote finden Sie dann hier.
          </EmptyState>
        ) : (
          <OfferList sections={[{ offers: saved }]} />
        )}
      </div>
    </PageContainer>
  );
}
