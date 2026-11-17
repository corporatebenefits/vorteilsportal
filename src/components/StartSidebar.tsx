import { useNavigate } from 'react-router-dom';
import { Sidenav, SidebarSpecial } from '@cb/ui';
import { localOffers } from '../data/offers';
import { sidebarLists, sidebarSpecials } from '../data/portal';
import { hashHref, paths } from '../lib/paths';
import { MapTeaser } from './MapTeaser';
import { SidebarOfferList } from './SidebarOfferList';
import { NewsletterTeaser } from './NewsletterTeaser';

/**
 * Sidenav der Start- und Kategorieseiten (Figma `sidenav`, Konfiguration „Startseite Vorteilsportal"):
 * Die Abschnitte stehen ohne Trennlinien untereinander; das Special-Banner hat keine Überschrift.
 * Karten-Teaser (illustrierte Karte) · Neue Angebote · Newsletter-Teaser (Startseite) bzw. Special · Top 5. Die Kategorie Mode zeigt ihre eigenen Listen
 * und das Adventskalender-Special.
 */
export function StartSidebar({ variant = 'start', className }: { variant?: 'start' | 'mode'; className?: string }) {
  const navigate = useNavigate();
  const isMode = variant === 'mode';
  const special = isMode ? sidebarSpecials.mode : sidebarSpecials.start;
  return (
    <Sidenav aria-label="Entdecken" role="region" className={`[&>div]:!border-0 [&>div]:shadow-[0_8px_16px_-4px_rgba(0,0,0,0.22)] [&>div>div>hr]:hidden [&>div>div:nth-child(3)_:is(h2,h3,h4)]:hidden ${className ?? 'w-full md:w-full lg:w-[340px]'}`}>
      <MapTeaser count={localOffers().length} onOpenMap={() => navigate(paths.map)} />
      <SidebarOfferList
        title="Neue Angebote"
        items={isMode ? sidebarLists.modeNew : sidebarLists.startNew}
        link={{
          label: 'Alle neuen Angebote',
          href: hashHref(`${isMode ? paths.category('mode') : paths.offers}?sortierung=neu`),
        }}
      />
      {/* Startseite: Newsletter-Teaser anstelle des Special-Banners; die Kategorie Mode behält ihr Special. */}
      {isMode ? <SidebarSpecial title={special.title} imageSrc={special.image} imageAlt={special.imageAlt} href={special.href} /> : <NewsletterTeaser />}
      {/* Die Liste „Top 5 Angebote Ihrer Kolleg:innen" entfällt auf der Startseite; die Kategorie Mode behält sie. */}
      {isMode ? <SidebarOfferList title="Top 5 Angebote Ihrer Kolleg:innen" items={sidebarLists.modeTop} /> : null}
    </Sidenav>
  );
}
