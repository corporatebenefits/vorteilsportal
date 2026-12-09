import { Outlet, useLocation, matchPath } from 'react-router-dom';
import { BackLink } from '@cb/ui';
import { useIsDesktop } from '../lib/useMediaQuery';
import { hashHref, paths } from '../lib/paths';
import { useBack } from '../lib/useBack';
import { PortalHeader } from './PortalHeader';
import { PortalFooter } from './PortalFooter';
import { GlobalDialogs } from '../components/GlobalDialogs';

/**
 * Level-1-Seiten der Website: Startseite (Logo) und die Ziele der Kategorie-Zeile. Sie zeigen
 * keinen Zurück-Link; alle anderen (Detail, Karte, Merkliste, Profil, Info) sind Level-2-Seiten.
 */
const ROOT_PAGES = [paths.home, paths.offers, '/angebote/:kategorie'];

/**
 * Rahmen aller Portalseiten nach dem Login — eine responsive Website, keine App-Ansicht:
 * `GroupNavigation` (Desktop und Mobil), darunter der Content und auf allen Größen der `footer`.
 * Level-2-Seiten zeigen unter 1100 px über dem Content einen `BackLink` (früher der Zurück-Button
 * der mobilen Navigation); ab 1100 hat die Angebotsdetailseite ihren eigenen „Zurück"-Button.
 */
export function PortalLayout() {
  const isDesktop = useIsDesktop();
  const back = useBack();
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
      <PortalHeader />
      {!isDesktop && !isRootPage ? (
        <div className="px-space-16 pt-space-16 md:px-space-32">
          <div className="mx-auto w-full max-w-container">
            <BackLink href={hashHref(paths.home)} onBack={back} />
          </div>
        </div>
      ) : null}
      <div className="flex-1">
        <Outlet />
      </div>
      <PortalFooter className={isDesktop ? 'mt-space-64' : 'mt-space-48'} />
      <GlobalDialogs />
    </div>
  );
}
