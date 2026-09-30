import { NavLink } from 'react-router-dom';
import { Icon, type IconName } from '@cb/ui';
import { cn } from '../lib/cn';
import { paths } from '../lib/paths';

const TABS: { to: string; label: string; icon: IconName; activeIcon: IconName; end?: boolean }[] = [
  { to: paths.home, label: 'Start', icon: 'home', activeIcon: 'home/filled', end: true },
  { to: paths.offers, label: 'Angebote', icon: 'discount', activeIcon: 'discount' },
  { to: paths.map, label: 'Karte', icon: 'card', activeIcon: 'card' },
  { to: paths.bookmarks, label: 'Merkliste', icon: 'bookmark/outline', activeIcon: 'bookmark/filled' },
];

/**
 * APP-Tab-Bar (Regelwerk §4.11): eine Variante — `bg/header`, Höhe 85 + Safe-Area, Icon 32,
 * aktiv gefüllt + Beau Blue, Label `body/caption`. Beau Blue 300 (`accent/interactive`) ist laut Token
 * „nicht für Text" und erreicht auf `bg/header` nur 4,4:1 — aktiv deshalb die helle Stufe
 * `brand/beau-blue/200` (7,7:1).
 * Hinweis: In @cb/ui gibt es noch keine Tab-Bar-Komponente; der Aufbau folgt den Figma-Frames der App.
 */
export function TabBar() {
  return (
    <nav
      aria-label="Hauptnavigation"
      className="fixed inset-x-0 bottom-0 z-sticky bg-bg-header pb-[env(safe-area-inset-bottom,0px)]"
    >
      <ul className="mx-auto flex h-[85px] max-w-container items-start px-space-8 pt-space-12">
        {TABS.map((tab) => (
          <li key={tab.to} className="flex flex-1 justify-center">
            <NavLink
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                cn(
                  'flex min-w-space-64 flex-col items-center gap-space-4 rounded-8 px-space-4 py-space-4 no-underline',
                  isActive ? 'text-brand-beau-blue-200' : 'text-text-inverse'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon name={isActive ? tab.activeIcon : tab.icon} size="xl" />
                  <span className="cdx-type-body-caption">{tab.label}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
