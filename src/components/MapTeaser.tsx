import { Button, Icon } from '@cb/ui';
import mapIllustration from '../assets/maps/karte-illustration.png';

/**
 * Karten-Teaser ganz oben in der Sidenav: illustrierte Karte mit Standort-Pins als Fläche, links oben die Zahl der
 * Angebote in der Nähe, unten der Knopf zur Karte. Ersetzt die Kartenvorschau der Bibliothek (`sidebar/karten-vorschau`)
 * durch das illustrative Motiv; die ganze Fläche führt zur Karte.
 */
export function MapTeaser({ count, onOpenMap }: { count: number; onOpenMap: () => void }) {
  return (
    <section aria-label="Angebote in Ihrer Nähe" className="relative isolate flex h-[272px] flex-col overflow-hidden rounded-24 bg-neutral-800 text-text-inverse">
      <img src={mapIllustration} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover object-[center_78%]" />
      {/* Abdunklung hinter dem Text, damit er über Karte und Pins lesbar bleibt. */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[62%] bg-gradient-to-b from-neutral-800 from-55% to-transparent" />
      <p className="m-0 flex flex-col p-space-16">
        <span className="cdx-type-heading-h2">Entdecken Sie</span>
        <span className="cdx-type-heading-h1 !text-[56px] !leading-[56px] tabular-nums">{count}</span>
        <span className="whitespace-nowrap cdx-type-heading-h2 !text-[20px] !leading-[24px]">Angebote in Ihrer Nähe</span>
      </p>
      <div className="mt-auto p-space-12">
        <Button variant="primary" size="md" className="w-full" iconRight={<Icon name="arrow-right" size="md" />} onClick={onOpenMap}>
          Karte öffnen
        </Button>
      </div>
    </section>
  );
}
