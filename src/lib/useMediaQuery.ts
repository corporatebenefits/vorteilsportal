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
 * Ab `lg` (1100, Breakpoints von @cb/ui 0.5.0) steht die Sidenav neben dem Content; darunter
 * fällt sie unter den Content.
 */
export const useIsDesktop = () => useMediaQuery('(min-width: 1100px)');

/** Ab `sm` (760) liegen die Banner im Raster nebeneinander (`BannerGrid`). */
export const useIsTablet = () => useMediaQuery('(min-width: 760px)');
