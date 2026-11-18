import { Button, Icon } from '@cb/ui';
import adventImage from '../assets/kampagnen/adventskalender-kachel.jpg';

/**
 * Special-Teaser „Adventskalender" in der Sidenav: Das Kampagnenbild (grüner Adventskalender vor dunkelgrünem Grund)
 * füllt die ganze Kachel im Format des Bildes. Überschrift und Text stehen oben in der ruhigen, dunklen Fläche über dem
 * Kalender, der Button unten auf der Tischkante – so bleibt der Kalender in der Mitte frei. Leichte Abdunklungen oben
 * und unten sichern die Lesbarkeit; der Button ist der Primary im dunklen Theme.
 */
export function AdventTeaser({ href }: { href: string }) {
  return (
    <section
      aria-labelledby="advent-teaser-titel"
      className="relative isolate flex aspect-[575/780] flex-col justify-between overflow-hidden rounded-24 bg-brand-jet-black-300 p-space-16 text-text-inverse"
    >
      <img src={adventImage} alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover" />
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgba(8,20,14,0.72)_0%,rgba(8,20,14,0.35)_30%,rgba(8,20,14,0)_42%,rgba(8,20,14,0)_78%,rgba(8,20,14,0.7)_100%)]"
      />
      <div className="flex flex-col gap-space-4">
        <p id="advent-teaser-titel" className="m-0 cdx-type-heading-h2 text-balance">
          24 Türchen, 24 Vorteile
        </p>
        <p className="m-0 cdx-type-body-medium">Adventskalender zu Ihren Mitarbeiterkonditionen.</p>
      </div>
      <Button asChild variant="primary" theme="dark" size="md" className="w-full justify-center" iconRight={<Icon name="arrow-right" size="md" />}>
        <a href={href}>Adventskalender entdecken</a>
      </Button>
    </section>
  );
}
