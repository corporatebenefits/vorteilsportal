import { useNavigate } from 'react-router-dom';
import { Sidebar, SidebarAngebotsliste, SidebarKartenVorschau, SidebarSpecial } from '@cb/ui';
import { localOffers, newestOffers, offerLabel, topOffers } from '../data/offers';
import { special } from '../data/portal';
import { hashHref, paths } from '../lib/paths';
import mapImage from '../assets/maps/duesseldorf.jpg';

/**
 * Sidebar der Startseite (Figma `sidebar`, Konfiguration „Startseite Vorteilsportal"):
 * Kartenvorschau · Neue Angebote · Specials · Top 5 Angebote Ihrer Kolleg:innen.
 */
export function StartSidebar({ className }: { className?: string }) {
  const navigate = useNavigate();
  return (
    <Sidebar aria-label="Entdecken" className={className}>
      <SidebarKartenVorschau
        count={localOffers().length}
        imageSrc={mapImage}
        buttonLabel="Angebote entdecken"
        onOpenMap={() => navigate(paths.map)}
      />
      <SidebarAngebotsliste
        title="Neue Angebote"
        items={newestOffers().map(offerLabel)}
        link={{ label: 'Alle neuen Angebote', href: hashHref(`${paths.offers}?sortierung=neu`) }}
      />
      <SidebarSpecial
        title={special.title}
        imageSrc={special.image}
        imageAlt={special.imageAlt}
        href={hashHref(`${paths.offers}?special=geschenke`)}
      />
      <SidebarAngebotsliste title="Top 5 Angebote Ihrer Kolleg:innen" items={topOffers().map((offer) => offer.brand)} />
    </Sidebar>
  );
}
