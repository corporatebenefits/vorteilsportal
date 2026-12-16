import { Button, Icon } from '@cb/ui';
import adventImage from '../assets/kampagnen/adventskalender-kachel.jpg';

/**
 * Special-Teaser „Adventskalender" in der Sidenav: Das Kampagnenbild (grüner Adventskalender vor dunkelgrünem Grund)
 * füllt die ganze Kachel (etwas flacher als das Bildformat, mittig beschnitten). Überschrift und Text stehen oben in der ruhigen, dunklen Fläche über dem
 * Kalender, der Button unten auf der Tischkante – so bleibt der Kalender in der Mitte frei. Kräftige Abdunklungen oben
 * und unten sichern die Lesbarkeit; der Button ist der Primary im dunklen Theme.
 */
export function AdventTeaser({ href }: { href: string }) {
  return (
    <section
      aria-labelledby="advent-teaser-titel"
      className="cb-light relative isolate flex aspect-[575/620] flex-col justify-between overflow-hidden rounded-24 bg-brand-jet-black-300 p-space-16 text-text-inverse"
    >
      <img src={adventImage} alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover" />
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgba(6,16,11,0.92)_0%,rgba(6,16,11,0.8)_26%,rgba(6,16,11,0.35)_44%,rgba(6,16,11,0)_56%,rgba(6,16,11,0)_72%,rgba(6,16,11,0.85)_100%)]"
      />
      <div className="flex flex-col gap-space-4">
        <p id="advent-teaser-titel" className="m-0 cdx-type-heading-h2 text-balance !text-neutral-0">
          24 Türchen, 24 Vorteile
        </p>
        <p className="m-0 cdx-type-body-medium !text-neutral-0">Adventskalender zu Ihren Mitarbeiterkonditionen.</p>
      </div>
      <Button asChild variant="primary" theme="dark" size="md" className="w-full justify-center" iconRight={<Icon name="arrow-right" size="md" />}>
        <a href={href}>Adventskalender entdecken</a>
      </Button>
    </section>
  );
}
