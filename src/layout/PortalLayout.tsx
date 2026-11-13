import { Outlet, useLocation, matchPath } from 'react-router-dom';
import { useIsDesktop } from '../lib/useMediaQuery';
import { paths } from '../lib/paths';
import { DesktopHeader } from './DesktopHeader';
import { MobileHeader } from './MobileHeader';
import { ProductWorldBar } from './ProductWorldBar';
import { PortalFooter } from './PortalFooter';
import { GlobalDialogs } from '../components/GlobalDialogs';

/**
 * Level-1-Seiten der Website: Startseite (Logo) und die Ziele der Kategorie-Zeile. Sie zeigen mobil
 * keinen Zurück-Button; alle anderen (Detail, Karte, Merkliste, Profil, Info) sind Level-2-Seiten.
 */
const ROOT_PAGES = [paths.home, paths.offers, '/angebote/:kategorie', '/welt/:id'];

/**
 * Rahmen aller Portalseiten nach dem Login — eine responsive Website, keine App-Ansicht:
 * oben die Produktwelten-Leiste, dann Desktop (ab 1024) `navigation/desktop`, darunter `navigation/mobile` mit Suchpille und
 * Kategorie-Zeile; darunter der Content und auf allen Größen der `footer`.
 */
export function PortalLayout() {
  const isDesktop = useIsDesktop();
  const { pathname } = useLocation();
  const isRootPage = ROOT_PAGES.some((pattern) => matchPath(pattern, pathname));

  return (
    <div className="flex min-h-screen flex-col bg-bg-surface">
      <a
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById('main')?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:left-space-16 focus:top-space-16 focus:z-toast focus:rounded-pill focus:bg-bg-surface focus:px-space-16 focus:py-space-8 focus:text-text-primary"
      >
        Zum Inhalt springen
      </a>
      <ProductWorldBar />
      {isDesktop ? <DesktopHeader /> : <MobileHeader showBack={!isRootPage} />}
      <div className="flex-1">
        <Outlet />
      </div>
      <PortalFooter className={isDesktop ? 'mt-space-64' : 'mt-space-48'} />
      <GlobalDialogs />
    </div>
  );
}
