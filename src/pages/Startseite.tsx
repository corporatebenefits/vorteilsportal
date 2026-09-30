import { PageContainer } from '../layout/PageContainer';
import { OfferFullsizeGrid, OfferGrid } from '../components/OfferCards';
import { PremiumDealBanner } from '../components/PremiumDealBanner';
import { StartSidebar } from '../components/StartSidebar';
import { extraVorteilIds, pickOffers, startAngebotIds } from '../data/offers';
import { company } from '../data/portal';
import { useAuth } from '../state/auth';

/**
 * Vorteilsportal | Startseite (Figma „Vorteilsportal | Startseite · Desktop 1440" und „APP_Startseite").
 * Content-Spalte: Begrüßung → 2×2 Extra Vorteile (`fullsize-banner`) → Premium Deal
 * (`premium-banner`) → 3×2 Angebote (`bigsize-banner`). Rechts die Sidebar (Kartenvorschau,
 * Neue Angebote, Specials, Top 5). Mobil stapelt alles in einer Spalte, die Sidebar folgt am Ende.
 */
export function Startseite() {
  const { user } = useAuth();

  return (
    <PageContainer
      className="pt-space-8 lg:pt-space-32"
      aside={<StartSidebar className="w-full lg:w-[340px]" />}
    >
      <div className="flex flex-col gap-space-44">
        <header className="flex flex-col gap-space-8">
          <h1 className="font-headline text-type-heading-h3 text-text-primary sm:text-type-heading-h2">
            Willkommen auf Ihrem cb-Vorteilsportal für{' '}
            <span className="whitespace-nowrap underline">{company.slug}</span>
          </h1>
          {user ? (
            <p className="cdx-type-body-medium text-text-secondary">
              Schön, dass Sie da sind, {user.firstName}. Hier sind die Vorteile der Woche.
            </p>
          ) : null}
        </header>

        <section aria-labelledby="extra-vorteile" className="flex flex-col gap-space-16">
          <h2 id="extra-vorteile" className="sr-only">
            Extra Vorteile
          </h2>
          <OfferFullsizeGrid offers={pickOffers(extraVorteilIds)} />
        </section>

        <PremiumDealBanner />

        <section aria-labelledby="angebote" className="flex flex-col gap-space-24">
          <h2 id="angebote" className="cdx-type-heading-h3 text-text-primary">
            Angebote für Sie
          </h2>
          <OfferGrid offers={pickOffers(startAngebotIds)} />
        </section>
      </div>
    </PageContainer>
  );
}
