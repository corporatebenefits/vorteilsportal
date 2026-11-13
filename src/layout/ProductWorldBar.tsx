import { NavLink, useMatch } from 'react-router-dom';
import { productWorlds } from '../data/portal';
import { paths } from '../lib/paths';
import { cn } from '../lib/cn';

/**
 * Produktwelten-Leiste über der Hauptnavigation: Vorteilsportal · cb-experience · cb-mystay+ ·
 * cb-cars. Fläche `neutral/900` wie der Eck-Tab der Navigation, der damit aus der Leiste
 * herauswächst; Einträge `body/medium` in `text/inverse`, der aktive in `label/strong` mit
 * 3px-Indikator in `accent/interactive` (wie `tab-item`). Mobil scrollt die Leiste horizontal.
 * In @cb/ui gibt es dafür noch keine Komponente — Kandidat für die Bibliothek.
 */
export function ProductWorldBar() {
  const worldMatch = useMatch('/welt/:id');
  const items = [
    { id: 'vorteilsportal', label: 'Vorteilsportal', to: paths.home, active: !worldMatch },
    ...productWorlds.map((world) => ({
      id: world.id,
      label: world.label,
      to: paths.world(world.id),
      active: worldMatch?.params.id === world.id,
    })),
  ];

  return (
    <nav aria-label="Produktwelten" className="bg-neutral-900">
      <div className="mx-auto w-full max-w-container overflow-x-auto px-space-16 [scrollbar-width:none] md:px-space-32 xl:px-space-0 [&::-webkit-scrollbar]:hidden">
        <ul className="flex w-max items-stretch gap-space-24">
          {items.map((item) => (
            <li key={item.id}>
              <NavLink
                to={item.to}
                aria-current={item.active ? 'page' : undefined}
                className={cn(
                  'flex h-space-40 items-center whitespace-nowrap border-0 border-b-[3px] border-solid pt-[3px] text-text-inverse no-underline',
                  item.active
                    ? 'cdx-type-label-strong border-accent-interactive'
                    : 'cdx-type-body-medium border-transparent hover:underline hover:underline-offset-4'
                )}
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
