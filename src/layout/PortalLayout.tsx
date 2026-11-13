import { Outlet } from 'react-router-dom';
import { PortalNavigation } from './PortalNavigation';
import { PortalFooter } from './PortalFooter';
import { GlobalDialogs } from '../components/GlobalDialogs';

/**
 * Rahmen aller Portalseiten nach dem Login: Gruppen-Navigation oben (schwebend), der Seiteninhalt
 * im `PageLayout` der jeweiligen Seite, unten die Footer-Banner und der `footer`. Eine responsive
 * Website – Navigation, Seitenraster und Footer teilen sich den Seitencontainer (max. 1280).
 */
export function PortalLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-bg-canvas text-text-primary">
      <a
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          const main = document.getElementById('main');
          main?.setAttribute('tabindex', '-1');
          main?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:left-space-16 focus:top-space-16 focus:z-toast focus:rounded-pill focus:bg-bg-surface focus:px-space-16 focus:py-space-8 focus:text-text-primary"
      >
        Zum Inhalt springen
      </a>
      <PortalNavigation />
      <div className="flex-1">
        <Outlet />
      </div>
      <PortalFooter className="mt-space-32" />
      <GlobalDialogs />
    </div>
  );
}
