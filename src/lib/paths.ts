/** Alle Routen des Portals an einer Stelle. */
export const paths = {
  home: '/',
  login: '/login',
  portal: '/portal',
  offers: '/angebote',
  category: (id: string) => `/angebote/${id}`,
  search: (query: string) => `/angebote?q=${encodeURIComponent(query)}`,
  offer: (id: string) => `/angebot/${id}`,
  map: '/karte',
  bookmarks: '/merkliste',
  profile: '/profil',
  info: (slug: string) => `/info/${slug}`,
  world: (id: string) => `/welt/${id}`,
  special: (id: string) => `/special/${id}`,
} as const;

/**
 * `href` für Bibliotheks-Komponenten, die echte Anker rendern (Footer, Sidebar-Bausteine).
 * Der Klick wird in `useInternalLinks` abgefangen und über den Router geführt.
 */
export const hashHref = (path: string) => `#${path}`;
