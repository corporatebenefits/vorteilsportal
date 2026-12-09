import { useSyncExternalStore } from 'react';

/** Reagiert auf eine CSS-Media-Query (z. B. `(min-width: 1100px)`). */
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
 * Ab `lg` (1100, Screen `lg` von @cb/ui) gilt das zweispaltige Desktop-Layout (Inhalt + Sidenav 340);
 * darunter steht alles in einer Spalte. Die `GroupNavigation` wechselt eigenständig bei 1000.
 */
export const useIsDesktop = () => useMediaQuery('(min-width: 1100px)');

/** Ab `md` (768) liegen Bigsize-Karten im vertikalen Desktop-Aufbau nebeneinander. */
export const useIsTablet = () => useMediaQuery('(min-width: 768px)');
