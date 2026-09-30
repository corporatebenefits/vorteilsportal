import { useNavigate } from 'react-router-dom';
import { Button, Logo, OfferSpecial, PremiumBanner } from '@cb/ui';
import { PageContainer } from '../layout/PageContainer';
import { OfferGrid } from '../components/OfferCards';
import { EmptyState } from '../components/EmptyState';
import { findOffer, type Offer } from '../data/offers';
import { premiumDeal } from '../data/portal';
import { countLabel } from '../lib/format';
import { paths } from '../lib/paths';
import { usePortalState } from '../state/portal';

/** Merkliste (Tab „Merkliste" der App): gespeicherte Angebote, zuletzt gemerkte zuerst. */
export function Merkliste() {
  const navigate = useNavigate();
  const { bookmarks, isBookmarked, toggleBookmark, premiumReminder, setPremiumReminder } = usePortalState();
  const saved = [...bookmarks]
    .reverse()
    .map((id) => findOffer(id))
    .filter((offer): offer is Offer => Boolean(offer));
  const premiumSaved = isBookmarked(premiumDeal.id);
  const total = saved.length + (premiumSaved ? 1 : 0);

  return (
    <PageContainer className="pt-space-24 lg:pt-space-32">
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
          <>
            {premiumSaved ? (
              <PremiumBanner
                className="lg:max-w-[736px]"
                brandName={premiumDeal.brandName}
                brandLogo={<Logo design="light" height={32} />}
                offerSpecial={<OfferSpecial type="premium-deal">{premiumDeal.label}</OfferSpecial>}
                period={premiumDeal.period}
                category={premiumDeal.category}
                exclusivity={premiumDeal.exclusivity}
                description={premiumDeal.description}
                imageSrc={premiumDeal.image}
                cta={premiumReminder ? premiumDeal.ctaActive : premiumDeal.cta}
                onClick={() => setPremiumReminder(!premiumReminder)}
                isFavorited
                onFavoriteToggle={() => toggleBookmark(premiumDeal.id, 'Der Premium Deal')}
              />
            ) : null}
            {saved.length > 0 ? <OfferGrid offers={saved} columns={4} /> : null}
          </>
        )}
      </div>
    </PageContainer>
  );
}
