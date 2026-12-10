import type { ReactNode } from 'react';
import { PageLayout } from '@cb/ui';

/**
 * Seitenraster des Portals = `PageLayout` aus @cb/ui (Regelwerk §3.3/§4.17): Seitencontainer max.
 * 1280, Content fluid + Sidenav 340 (Gap 24), mit `skyscraper` ab 1440 dreispaltig. Unter 1100
 * fällt die Sidenav unter den Content. Das `main`-Landmark (`#main`) bringt `PageLayout` mit.
 */
export function PageContainer({
  children,
  aside,
  skyscraper,
  wideAside = false,
}: {
  children: ReactNode;
  aside?: ReactNode;
  skyscraper?: ReactNode;
  /** Detailseite: Sidebar 420 statt 340 breit (Anpassung per Stylesheet, `PageLayout` kennt nur 340). */
  wideAside?: boolean;
}) {
  return (
    // Oben 24: etwas Luft zwischen Navigation bzw. Kategorie-Zeile und Inhalt.
    <PageLayout className={wideAside ? '!pt-space-24 cb-wide-aside' : '!pt-space-24'} aside={aside} skyscraper={aside ? skyscraper : undefined}>
      {children}
    </PageLayout>
  );
}
