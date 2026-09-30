import { Outlet, useLocation, matchPath } from 'react-router-dom';
import { useIsDesktop } from '../lib/useMediaQuery';
import { paths } from '../lib/paths';
import { cn } from '../lib/cn';
import { DesktopHeader } from './DesktopHeader';
import { MobileHeader } from './MobileHeader';
import { TabBar } from './TabBar';
import { PortalFooter } from './PortalFooter';
import { GlobalDialogs } from '../components/GlobalDialogs';

/** Seiten der Tab-Bar zeigen mobil keinen Zurück-Button; alle anderen sind Level-2-Seiten. */
const TAB_ROOTS = [paths.home, paths.offers, '/angebote/:kategorie', paths.map, paths.bookmarks];

/**
 * Rahmen aller Portalseiten nach dem Login.
 * Desktop (ab 1024): `navigation/desktop` + Content + `footer`.
 * Mobil: `navigation/mobile` (v2) + Content + `footer` + fixe Tab-Bar. Die Karte läuft mobil
 * randlos zwischen Statusleiste und Tab-Bar (Figma APP_Karte_Angebote) — ohne Header und Footer.
 */
export function PortalLayout() {
  const isDesktop = useIsDesktop();
  const { pathname } = useLocation();
  const isMap = pathname === paths.map;
  const isTabRoot = TAB_ROOTS.some((pattern) => matchPath(pattern, pathname));
  const fullBleedMap = isMap && !isDesktop;
  // Detailseite mobil: fixe Aktionsleiste „Angebot nutzen" über der Tab-Bar.
  const hasActionBar = !isDesktop && Boolean(matchPath('/angebot/:id', pathname));

  return (
    <div
      className={cn(
        // Desktop-Frames in Figma stehen auf Weiß, die App-Frames auf `bg/canvas`.
        'flex min-h-screen flex-col',
        isDesktop ? 'bg-bg-surface' : 'bg-bg-canvas',
        !isDesktop &&
          (hasActionBar
            ? 'pb-[calc(85px+var(--cdx-space-68)+env(safe-area-inset-bottom,0px))]'
            : 'pb-[calc(85px+env(safe-area-inset-bottom,0px))]')
      )}
    >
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
      {isDesktop ? <DesktopHeader /> : fullBleedMap ? null : <MobileHeader showBack={!isTabRoot} />}
      <div className="flex-1">
        <Outlet />
      </div>
      {fullBleedMap ? null : <PortalFooter className={isDesktop ? 'mt-space-64' : 'mt-space-48'} />}
      {isDesktop ? null : <TabBar />}
      <GlobalDialogs />
    </div>
  );
}
