import { useSyncExternalStore } from 'react';

/** Reagiert auf eine CSS-Media-Query (z. B. `(min-width: 1024px)`). */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}

/**
 * Ab `lg` (1024) gilt das Desktop-Layout aus Figma (`navigation/desktop`, Sidebar 340, Footer);
 * darunter die mobile Website (`navigation/mobile` mit Suchpille und Kategorie-Zeile, Footer).
 */
export const useIsDesktop = () => useMediaQuery('(min-width: 1024px)');

/** Ab `md` (768) liegen Bigsize-Karten im vertikalen Desktop-Aufbau nebeneinander. */
export const useIsTablet = () => useMediaQuery('(min-width: 768px)');
