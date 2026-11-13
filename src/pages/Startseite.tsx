import { PageContainer } from '../layout/PageContainer';
import { OfferFullsizeGrid, OfferGrid } from '../components/OfferCards';
import { SpecialTeaser } from '../components/SpecialTeaser';
import { StartSidebar } from '../components/StartSidebar';
import { PortalSkyscraper } from '../components/PortalSkyscraper';
import { pickOffers, startBigsizeIds, startFullsizeIds } from '../data/offers';
import { useAuth } from '../state/auth';

/**
 * Vorteilsportal | Startseite (Raster nach Figma „Vorteilsportal | Startseite · Desktop 1440"):
 * Begrüßung → `fullsize-banner` in zwei Spalten → Special → `bigsize-banner` in drei Spalten.
 * Rechts die Sidebar (Kartenvorschau, Neue Angebote, Specials, Top 5). Mobil stapelt alles in
 * einer Spalte, die Sidebar folgt am Ende.
 */
export function Startseite() {
  const { user } = useAuth();

  return (
    <PageContainer
      className="pt-space-8 lg:pt-space-32"
      aside={<StartSidebar className="w-full lg:w-[340px]" />}
      skyscraper={<PortalSkyscraper />}
    >
      <div className="flex flex-col gap-space-44">
        <header className="flex flex-col gap-space-8">
          <h1 className="font-headline text-type-heading-h3 text-text-primary sm:text-type-heading-h2">
            {user ? `Willkommen, ${user.firstName}!` : 'Willkommen!'}
          </h1>
          <p className="cdx-type-body-medium text-text-secondary">
            Ihre Mitarbeiterangebote bei corporate benefits – hier sind die aktuellen Vorteile.
          </p>
        </header>

        <section aria-labelledby="aktuelle-angebote" className="flex flex-col gap-space-16">
          <h2 id="aktuelle-angebote" className="sr-only">
            Aktuelle Angebote
          </h2>
          <OfferFullsizeGrid offers={pickOffers(startFullsizeIds)} />
        </section>

        <SpecialTeaser />

        <section aria-labelledby="weitere-angebote" className="flex flex-col gap-space-24">
          <h2 id="weitere-angebote" className="cdx-type-heading-h3 text-text-primary">
            Weitere Angebote für Sie
          </h2>
          <OfferGrid offers={pickOffers(startBigsizeIds)} />
        </section>
      </div>
    </PageContainer>
  );
}
