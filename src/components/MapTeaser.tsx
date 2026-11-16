import { Button, Icon } from '@cb/ui';
import mapIllustration from '../assets/maps/karte-illustration.png';

/**
 * Karten-Teaser ganz oben in der Sidenav: illustrierte Karte mit Standort-Pins als Fläche, links oben die Zahl der
 * Angebote in der Nähe, unten der Knopf zur Karte. Ersetzt die Kartenvorschau der Bibliothek (`sidebar/karten-vorschau`)
 * durch das illustrative Motiv; die ganze Fläche führt zur Karte.
 */
export function MapTeaser({ count, onOpenMap }: { count: number; onOpenMap: () => void }) {
  return (
    <section aria-label="Angebote in Ihrer Nähe" className="relative isolate flex h-[340px] flex-col overflow-hidden rounded-24 bg-neutral-800 text-text-inverse">
      <img src={mapIllustration} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover object-bottom" />
      <p className="m-0 flex flex-col p-space-16">
        <span className="cdx-type-heading-h3">Entdecken Sie</span>
        <span className="cdx-type-heading-h1 tabular-nums">{count}</span>
        <span className="cdx-type-heading-h3">Angebote in Ihrer Nähe</span>
      </p>
      <div className="mt-auto p-space-12">
        <Button variant="primary" size="md" className="w-full" iconRight={<Icon name="location-pin/outline" size="md" />} onClick={onOpenMap}>
          Karte öffnen
        </Button>
      </div>
    </section>
  );
}
