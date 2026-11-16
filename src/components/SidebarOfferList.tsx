import { Link } from 'react-router-dom';
import { Button, Icon, SidenavSection } from '@cb/ui';
import { offers } from '../data/offers';
import { paths } from '../lib/paths';

const normalize = (value: string) => value.trim().toLowerCase();

/** Ziel eines Listeneintrags: das Angebot der Marke, sonst die Suche nach dem Namen. */
function targetOf(name: string): string {
  const offer = offers.find((entry) => normalize(entry.brand) === normalize(name));
  return offer ? paths.offer(offer.id) : paths.search(name);
}

/**
 * Angebotsliste der Sidenav („Neue Angebote", „Top 5 …"), aufgebaut wie `sidebar/angebotsliste` – aber jede Zeile
 * ist ein Link zum Angebot, ohne Trennlinien, mit Hover: Fläche hinterlegt, Pfeil gleitet von links ein. Die
 * Komponente der Bibliothek kennt nur Textzeilen, deshalb steht die Liste hier selbst.
 */
export function SidebarOfferList({ title, items, link }: { title: string; items: string[]; link?: { label: string; href: string } }) {
  return (
    <SidenavSection title={title}>
      <div className="flex flex-col gap-space-16">
        <ul className="-mx-space-8 m-0 flex list-none flex-col gap-space-4 p-0">
          {items.slice(0, 5).map((name) => (
            <li key={name}>
              <Link
                to={targetOf(name)}
                className="group flex items-center justify-between gap-space-8 rounded-8 px-space-8 py-space-8 cdx-type-body-medium text-text-primary no-underline transition-colors duration-standard ease-standard hover:bg-neutral-100 focus-visible:bg-neutral-100"
              >
                <span className="min-w-0">{name}</span>
                <Icon
                  name="arrow-right"
                  size="sm"
                  className="shrink-0 -translate-x-space-8 text-icon-primary opacity-0 transition-[transform,opacity] duration-standard ease-standard group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
                />
              </Link>
            </li>
          ))}
        </ul>
        {link ? (
          <Button asChild variant="secondary" size="md" className="w-full" iconRight={<Icon name="arrow-right" size="sm" />}>
            <a href={link.href}>{link.label}</a>
          </Button>
        ) : null}
      </div>
    </SidenavSection>
  );
}
