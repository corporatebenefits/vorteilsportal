import { Logo, OfferSpecial, PremiumBanner, SectionHeader } from '@cb/ui';
import { PageContainer } from '../layout/PageContainer';
import { OfferFullsizeGrid, OfferGrid } from '../components/OfferCards';
import { StartSidebar } from '../components/StartSidebar';
import { PortalSkyscraper } from '../components/PortalSkyscraper';
import { pickOffers, startBigsizeIds, startFullsizeIds } from '../data/offers';
import { adventSpecial, unternehmen } from '../data/portal';
import { hashHref, paths } from '../lib/paths';
import { useAuth } from '../state/auth';

/**
 * Vorteilsportal | Startseite nach der Seitenvorlage von @cb/ui (Figma 1026:2):
 * `PageLayout` (Content · Sidenav · Skyscraper) → `SectionHeader` (h1) → Fullsize-Raster
 * (`BannerGrid` 2 Spalten) → `PremiumBanner` mit dem Special → Bigsize-Raster (3 Spalten).
 * Sektionsabstand `space/44`. Unter 1100 fällt die Sidenav unter den Content.
 */
export function Startseite() {
  const { user } = useAuth();

  return (
    <PageContainer aside={<StartSidebar />} skyscraper={<PortalSkyscraper />}>
      <div className="flex flex-col gap-space-44">
        {/* Begrüßung und erstes Raster stehen enger zusammen als die übrigen Sektionen. */}
        <div className="flex flex-col gap-space-16">
          <SectionHeader
            as="h1"
            title={user ? `Willkommen, ${user.firstName}!` : 'Willkommen!'}
            lead={`Ihre Mitarbeiterangebote bei ${unternehmen.name} – hier sind die aktuellen Vorteile.`}
            className="mb-0"
          />

          <OfferFullsizeGrid offers={pickOffers(startFullsizeIds)} label="Aktuelle Angebote" />
        </div>

        <PremiumBanner
          brandName="corporate benefits"
          brandLogo={<Logo design="light" height={32} />}
          title={adventSpecial.title}
          period={adventSpecial.period}
          category={adventSpecial.category}
          exclusivity={adventSpecial.exclusivity}
          description={adventSpecial.description}
          imageSrc={adventSpecial.image}
          offerSpecial={<OfferSpecial level="high">Premium-Deal</OfferSpecial>}
          cta={adventSpecial.cta}
          href={hashHref(paths.special('adventskalender'))}
          bookmark={false}
        />

        <OfferGrid offers={pickOffers(startBigsizeIds)} label="Weitere Angebote" />
      </div>
    </PageContainer>
  );
}
