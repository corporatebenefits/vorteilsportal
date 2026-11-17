import { Button, Icon } from '@cb/ui';
import mapIllustration from '../assets/maps/karte-illustration.png';

/**
 * Karten-Teaser ganz oben in der Sidenav: illustrierte Karte mit Standort-Pins als Fläche, links oben die Zahl der
 * Angebote in der Nähe, unten der Knopf zur Karte. Ersetzt die Kartenvorschau der Bibliothek (`sidebar/karten-vorschau`)
 * durch das illustrative Motiv; die ganze Fläche führt zur Karte.
 */
export function MapTeaser({ count, onOpenMap }: { count: number; onOpenMap: () => void }) {
  return (
    <section aria-label="Angebote in Ihrer Nähe" className="relative isolate flex h-[248px] flex-col overflow-hidden rounded-24 bg-neutral-800 text-text-inverse">
      <img src={mapIllustration} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover object-[center_78%]" />
      {/* Abdunklung hinter dem Text, damit er über Karte und Pins lesbar bleibt. */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[45%] bg-gradient-to-b from-neutral-800 from-55% to-transparent" />
      {/* Eine Schriftgröße für den ganzen Satz; die Zahl der Angebote ist in Light Sky hervorgehoben. */}
      <p className="m-0 p-space-16 cdx-type-heading-h3 !text-[18px] !leading-[24px]">
        Entdecken Sie <span className="tabular-nums text-brand-light-sky-300">{count}</span>
        <br />
        Angebote in Ihrer Nähe
      </p>
      <div className="mt-auto p-space-12">
        {/* Secondary-Button (Outline, dunkle Schrift) – auf der Karte mit weißer Fläche hinterlegt, damit er über Straßen
            und Pins lesbar bleibt; beim Überfahren die Hover-Fläche der Variante. */}
        <Button
          variant="secondary"
          size="md"
          className="w-full !bg-bg-surface hover:!bg-action-secondary-hover"
          iconRight={<Icon name="arrow-right" size="md" />}
          onClick={onOpenMap}
        >
          Karte öffnen
        </Button>
      </div>
    </section>
  );
}
