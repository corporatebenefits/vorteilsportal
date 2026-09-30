import { useNavigate } from 'react-router-dom';
import { Button } from '@cb/ui';
import { PageContainer } from '../layout/PageContainer';
import { OfferResults } from '../components/OfferCards';
import { PremiumDealBanner } from '../components/PremiumDealBanner';
import { EmptyState } from '../components/EmptyState';
import { findOffer, type Offer } from '../data/offers';
import { premiumDeal } from '../data/portal';
import { countLabel } from '../lib/format';
import { paths } from '../lib/paths';
import { usePortalState } from '../state/portal';

/**
 * Merkliste (Header-Button „Merkliste"): gespeicherte Angebote, zuletzt gemerkte zuerst — wie jede
 * Angebotsliste Fullsize, Premium-Banner, Bigsize.
 */
export function Merkliste() {
  const navigate = useNavigate();
  const { bookmarks, isBookmarked } = usePortalState();
  const saved = [...bookmarks]
    .reverse()
    .map((id) => findOffer(id))
    .filter((offer): offer is Offer => Boolean(offer));
  const premiumSaved = isBookmarked(premiumDeal.id);
  const total = saved.length + (premiumSaved ? 1 : 0);
  // Gemerkt oder nicht: Sobald beide Formate gespeichert sind, trennt der Premium-Banner sie.
  const mixed = saved.some((offer) => offer.format === 'fullsize') && saved.some((offer) => offer.format === 'bigsize');

  return (
    <PageContainer className="pt-space-8 lg:pt-space-32">
      <div className="flex flex-col gap-space-32">
        <header className="flex flex-col gap-space-8">
          <h1 className="font-headline text-type-heading-h3 text-text-primary sm:text-type-heading-h2">Merkliste</h1>
          <p className="cdx-type-body-medium text-text-secondary">
            {total > 0
              ? `${countLabel(total, 'gespeichertes Angebot', 'gespeicherte Angebote')}, zuletzt gemerkte zuerst.`
              : 'Ihre Lieblingsangebote auf einen Blick.'}
          </p>
        </header>

        {total === 0 ? (
          <EmptyState
            icon="bookmark/outline"
            title="Ihre Merkliste ist noch leer"
            action={<Button onClick={() => navigate(paths.offers)}>Angebote entdecken</Button>}
          >
            Tippen Sie bei einem Angebot auf das Lesezeichen. Gemerkte Angebote finden Sie dann hier.
          </EmptyState>
        ) : (
          <OfferResults
            offers={saved}
            wide
            separator={premiumSaved || mixed ? <PremiumDealBanner className="lg:max-w-[736px]" /> : undefined}
          />
        )}
      </div>
    </PageContainer>
  );
}
