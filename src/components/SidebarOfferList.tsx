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
 * ist ein einzeiliger Link zum Angebot, durch feine Linien getrennt, mit Pfeil rechts. Die
 * Komponente der Bibliothek kennt nur Textzeilen, deshalb steht die Liste hier selbst.
 */
export function SidebarOfferList({ title, items, link }: { title: string; items: string[]; link?: { label: string; href: string } }) {
  return (
    // Überschrift eine Stufe größer (20/24 statt 14) – wie „Angebot nutzen" auf der Detailseite –, damit sie zu den
    // Einträgen darunter (14, Zeilenhöhe 44) passt.
    <SidenavSection title={title} className="py-space-8 [&_h3]:!text-[20px] [&_h3]:!leading-[24px]">
      {/* Überschrift, Liste und Button rücken zusammen (Text zu Text je 16), nach außen bleibt mehr Luft (32) – so ist die
          Liste als ein Abschnitt zu erkennen. Die Zeilen sind 44 hoch, ihr Text sitzt 12 von der Zeilenkante. */}
      <div className="-mt-space-8 flex flex-col gap-space-4">
        {/* Ruhige Liste: jede Zeile gleich hoch (44), einzeilig (lange Namen enden mit „…"), feine Trennlinie zwischen
            den Zeilen und ein stets sichtbarer Pfeil rechts – so ist klar, wo ein Angebot beginnt und endet. */}
        <ul className="m-0 flex list-none flex-col p-0">
          {items.slice(0, 5).map((name, index) => (
            <li key={name} className={`border-0 border-solid border-divider-default ${index > 0 ? 'border-t' : ''}`}>
              <Link
                to={targetOf(name)}
                title={name}
                className="group flex h-space-44 items-center justify-between gap-space-12 cdx-type-body-medium text-text-primary no-underline focus-visible:underline"
              >
                <span className="min-w-0 truncate group-hover:underline">{name}</span>
                <Icon name="chevron-right" size="sm" className="shrink-0 text-text-secondary transition-transform duration-standard ease-standard group-hover:translate-x-[2px] group-hover:text-text-primary" />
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
