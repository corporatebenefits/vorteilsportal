import { Button, Icon } from '@cb/ui';

/** Feine Bildkörnung wie im CI-Hintergrundbild (wie im Karten- und im Newsletter-Teaser). */
const GRAIN = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.5 0"/></filter><rect width="160" height="160" filter="url(#n)"/></svg>',
)}")`;

/**
 * Special-Teaser „Adventskalender" in der Sidenav – gleicher Aufbau wie Karten- und Newsletter-Teaser, in der dritten
 * CI-Farbe: Fläche in Jet Black mit zwei großen Wellenflächen und feiner Körnung, oben ein rundes Outline-Icon (Kalender
 * mit der 24 in Weiß, Sterne in Gold-Beige), darunter Überschrift, Text und Button. Ersetzt das Bild-Banner des Specials.
 */
export function AdventTeaser({ href }: { href: string }) {
  const gold = 'var(--cdx-color-brand-gold-beige-300)';
  return (
    <section aria-labelledby="advent-teaser-titel" className="relative isolate flex flex-col overflow-hidden rounded-24 bg-brand-jet-black-300 text-text-inverse">
      <svg aria-hidden="true" viewBox="0 0 308 132" preserveAspectRatio="xMidYMid slice" className="block h-[132px] w-full">
        {/* Hintergrund: zwei große Flächen mit Wellenkante (oben heller, unten dunkler). */}
        <path d="M-10-10h328v46c-58-20-98 30-164 12S60 6-10 40z" fill="#fff" opacity="0.1" />
        <path d="M-10 142V98c60-26 106 20 164 4s96-40 164-14v54z" fill="#000" opacity="0.28" />
        {/* Deckende Fläche hinter dem Icon */}
        <rect x="104" y="30" width="100" height="88" rx="12" fill="var(--cdx-color-brand-jet-black-300)" />
        {/* Kalender als rundes Outline-Icon: Blatt mit Kopfzeile und zwei Ringen, darauf die 24 */}
        <g fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="104" y="30" width="100" height="88" rx="12" />
          <path d="M104 54h100" />
          <path d="M128 20v20M180 20v20" />
        </g>
        <text x="154" y="102" textAnchor="middle" fontFamily="Montserrat, sans-serif" fontWeight="800" fontSize="40" fill="#fff">
          24
        </text>
        {/* Sterne als Outline in Gold-Beige, in den freien Flächen links und rechts */}
        <g fill="none" stroke={gold} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M58 46l4.5 10.5L73 61l-10.5 4.5L58 76l-4.5-10.5L43 61l10.5-4.5z" />
          <path d="M250 46l4.5 10.5L265 61l-10.5 4.5L250 76l-4.5-10.5L235 61l10.5-4.5z" />
          <circle cx="28" cy="92" r="4" />
          <circle cx="280" cy="92" r="4" />
        </g>
      </svg>
      {/* Körnung über der ganzen Fläche; Text und Button liegen darüber. */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.12] mix-blend-screen" style={{ backgroundImage: GRAIN }} />
      <div className="relative flex flex-col gap-space-12 p-space-16 pt-space-12">
        <div className="flex flex-col gap-space-4">
          <p id="advent-teaser-titel" className="m-0 cdx-type-heading-h2 text-balance">
            24 Türchen, 24 Vorteile
          </p>
          <p className="m-0 cdx-type-body-medium">Adventskalender für Genuss, Beauty und Spielspaß – große Auswahl zu Ihren Mitarbeiterkonditionen.</p>
        </div>
        <Button asChild variant="primary" theme="dark" size="md" className="w-full justify-center" iconRight={<Icon name="arrow-right" size="md" />}>
          <a href={href}>Adventskalender entdecken</a>
        </Button>
      </div>
    </section>
  );
}
