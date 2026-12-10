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
}: {
  children: ReactNode;
  aside?: ReactNode;
  skyscraper?: ReactNode;
}) {
  return (
    // Seitenspalte: eine Breite für alle Seiten (`--cb-sidebar`, siehe styles.css) – `PageLayout` kennt nur 340.
    // Oben 24: etwas Luft zwischen Navigation bzw. Kategorie-Zeile und Inhalt.
    <PageLayout className={`!pt-space-24 ${aside ? 'cb-aside' : ''} ${aside && skyscraper ? 'cb-aside-sky' : ''}`} aside={aside} skyscraper={aside ? skyscraper : undefined}>
      {children}
    </PageLayout>
  );
}
