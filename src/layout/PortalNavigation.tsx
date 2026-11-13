import { useEffect, useRef, useState } from 'react';
import { useLocation, useMatch, useNavigate, useSearchParams } from 'react-router-dom';
import { GroupNavigation, Icon, type GroupProduct } from '@cb/ui';
import { categories, findCategory } from '../data/categories';
import { productWorlds, searchPlaceholder } from '../data/portal';
import { hashHref, paths } from '../lib/paths';
import { useAuth } from '../state/auth';
import { useDialogs } from '../state/dialogs';
import { usePortalState } from '../state/portal';

/** Produkte der Gruppe: das Vorteilsportal zuerst, dann die Produktwelten. */
const PRODUCTS: (GroupProduct & { path: string })[] = [
  {
    id: 'vorteilsportal',
    company: 'benefits',
    label: 'Vorteilsportal',
    description: 'Rabatte bei über 1.500 Marken',
    path: paths.home,
  },
  ...productWorlds.map((world) => ({
    id: world.id,
    company: world.company,
    label: world.label,
    description: world.claim,
    path: paths.world(world.id),
  })),
];

/**
 * Gruppen-Navigation (`group-navigation`, Regelwerk §4.11d) – seit @cb/ui 0.5.0 die eine Navigation für alle
 * Produkte, Desktop und Mobil. Das Portal gehört corporate benefits selbst, deshalb Fokus `cb`
 * (nur das cb-Logo, kein Unternehmens-Logo). Zeile 1: Logo, Suche, Merkliste, Hilfe & Kontakt,
 * Profil mit Namen. Zeile 2: die 13 Kategorien und dahinter die Produktwelten cb-experience,
 * cb-mystay+ und cb-cars. In einer Produktwelt stehen links ihr Lock-up und als Navigationspunkte
 * ihre Kategorien. Die Loginseite hat keine Navigation.
 */
export function PortalNavigation() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { bookmarks } = usePortalState();
  const { openDialog } = useDialogs();
  const categoryMatch = useMatch('/angebote/:kategorie');
  const worldMatch = useMatch('/welt/:id');
  const bookmarksMatch = useMatch(paths.bookmarks);
  const [params] = useSearchParams();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Das Logo der Navigation führt zur Startseite. `GroupNavigation` rendert es als Grafik ohne Link,
  // deshalb bekommt es hier Rolle, Fokus und Tastaturbedienung eines Links.
  // Klick und Enter laufen über den Header, weil die Bibliothek das Logo je nach Breite neu rendert
  // (ganzes Logo oder Signet).
  const headerRef = useRef<HTMLElement>(null);
  const LOGO_LABEL = 'corporate benefits – zur Startseite';
  useEffect(() => {
    // Alle Logos der Kopfzeile (Desktop- und Mobil-Ausführung), nicht die Signets in den Produktlinks.
    const logos = headerRef.current?.querySelectorAll<HTMLElement>('[role="img"], [data-home-logo]') ?? [];
    logos.forEach((logo) => {
      if (logo.closest('a, button')) return;
      logo.dataset.homeLogo = '';
      logo.setAttribute('role', 'link');
      logo.setAttribute('tabindex', '0');
      logo.setAttribute('aria-label', LOGO_LABEL);
      logo.style.cursor = 'pointer';
    });
  });
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const go = (event: Event) => {
      if (event instanceof KeyboardEvent && event.key !== 'Enter') return;
      if ((event.target as Element).closest('[data-home-logo]')) navigate(paths.home);
    };
    header.addEventListener('click', go);
    header.addEventListener('keydown', go);
    return () => {
      header.removeEventListener('click', go);
      header.removeEventListener('keydown', go);
    };
  }, [navigate]);

  // Das Vollbildmenü schließt bei jedem Seitenwechsel (Kategorie, Produktwelt, Merkliste, Profil).
  useEffect(() => setMenuOpen(false), [location.pathname, location.search]);

  const products = PRODUCTS.map(({ path, ...product }) => ({
    ...product,
    href: hashHref(path),
    onClick: (event: React.MouseEvent) => {
      event.preventDefault();
      navigate(path);
    },
  }));

  const world = productWorlds.find((entry) => entry.id === worldMatch?.params.id);
  const items = world
    ? world.categories.map((id) => ({ id, label: findCategory(id)?.label ?? id, href: hashHref(`${paths.world(world.id)}?kategorie=${id}`) }))
    : categories.map((category) => ({ id: category.id, label: category.label, href: hashHref(paths.category(category.id)) }));
  const activeItemId = world ? (params.get('kategorie') ?? undefined) : categoryMatch?.params.kategorie;
  const userName = user ? [user.firstName, user.lastName].filter(Boolean).join(' ') : undefined;

  return (
    <GroupNavigation
      ref={headerRef}
      products={products}
      activeProductId={world?.id ?? 'vorteilsportal'}
      focus="cb"
      search="text"
      menuOpen={menuOpen}
      onMenuOpenChange={setMenuOpen}
      items={items}
      activeItemId={activeItemId}
      onItemChange={(id) => navigate(world ? `${paths.world(world.id)}?kategorie=${id}` : paths.category(id))}
      searchPlaceholder={searchPlaceholder}
      onSearch={(query) => {
        if (query.trim()) navigate(paths.search(query.trim()));
      }}
      actions={[
        {
          id: 'hilfe',
          label: 'Hilfe & Kontakt',
          icon: <Icon name="headset" size="md" />,
          onClick: () => {
            setMenuOpen(false);
            openDialog('faq');
          },
        },
      ]}
      bookmarkActive={bookmarks.length > 0 || Boolean(bookmarksMatch)}
      onBookmarkClick={() => navigate(paths.bookmarks)}
      onProfileClick={() => navigate(paths.profile)}
      userName={userName}
    />
  );
}
