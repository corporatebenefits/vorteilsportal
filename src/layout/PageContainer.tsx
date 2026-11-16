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
    // Oben 16 statt 32: Der Inhalt schließt enger an Navigation bzw. Kategorie-Zeile an.
    <PageLayout className="!pt-space-16" aside={aside} skyscraper={aside ? skyscraper : undefined}>
      {children}
    </PageLayout>
  );
}
