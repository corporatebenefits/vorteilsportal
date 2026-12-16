import { useNavigate } from 'react-router-dom';
import { Sidenav } from '@cb/ui';
import { sidebarLists, sidebarSpecials } from '../data/portal';
import { hashHref, paths } from '../lib/paths';
import { MapTeaser } from './MapTeaser';
import { SidebarOfferList } from './SidebarOfferList';
import { NewsletterTeaser } from './NewsletterTeaser';
import { AdventTeaser } from './AdventTeaser';

/**
 * Sidenav der Start- und Kategorieseiten (Figma `sidenav`, Konfiguration „Startseite Vorteilsportal"):
 * Die Abschnitte stehen ohne Trennlinien untereinander; Innenabstand 24 wie auf der Angebotsdetailseite; das Special-Banner hat keine Überschrift.
 * Karten-Teaser (illustrierte Karte) · Neue Angebote · Newsletter-Teaser (Startseite) bzw. Special · Top 5 der Kollegen. Die Kategorie Mode zeigt ihre eigenen Listen
 * und das Adventskalender-Special.
 */
export function StartSidebar({ variant = 'start', className }: { variant?: 'start' | 'mode'; className?: string }) {
  const navigate = useNavigate();
  const isMode = variant === 'mode';
  const special = isMode ? sidebarSpecials.mode : sidebarSpecials.start;
  // Mobil (unter 760) steht die Seitenleiste am Ende über die ganze Breite – ohne Rand und Rundung.
  return (
    <Sidenav aria-label="Entdecken" role="region" className={`max-sm:!-mx-space-16 max-sm:!w-[calc(100%+32px)] max-sm:!max-w-none max-sm:[&>div]:!rounded-none [&>div]:!border-0 [&>div]:!p-space-24 [&>div]:shadow-[0_8px_16px_-4px_rgba(0,0,0,0.22)] [&>div>div>hr]:hidden [&>div>div:nth-child(3)_:is(h2,h3,h4)]:hidden ${className ?? 'w-full md:w-full lg:w-[340px]'}`}>
      <MapTeaser onOpenMap={() => navigate(paths.map)} />
      <SidebarOfferList
        title="Neue Angebote"
        items={isMode ? sidebarLists.modeNew : sidebarLists.startNew}
        link={{
          label: 'Alle neuen Angebote',
          href: hashHref(`${isMode ? paths.category('mode') : paths.offers}?sortierung=neu`),
        }}
      />
      {/* Startseite: Newsletter-Teaser anstelle des Special-Banners; die Kategorie Mode zeigt ihr Special als Teaser-Kachel. */}
      {isMode ? <AdventTeaser href={special.href} /> : <NewsletterTeaser />}
      {/* Unter dem Newsletter bzw. Special: die Top 5 der Kollegen – auf der Startseite wie in der Kategorie Mode. */}
      <SidebarOfferList title="Top 5 Angebote Ihrer Kollegen" items={isMode ? sidebarLists.modeTop : sidebarLists.startTop} />
    </Sidenav>
  );
}
