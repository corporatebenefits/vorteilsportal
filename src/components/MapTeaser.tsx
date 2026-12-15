import { Button, Icon } from '@cb/ui';

/** Standort-Pin der Illustration (Tropfenform mit Punkt), Spitze auf (x, y). */
function Pin({ x, y, scale = 1, fill, dot }: { x: number; y: number; scale?: number; fill: string; dot: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M0 0C-9-11-14-17-14-25a14 14 0 0128 0c0 8-5 14-14 25z" fill={fill} />
      <circle cx="0" cy="-25" r="5" fill={dot} />
    </g>
  );
}

/** Feine Bildkörnung wie im CI-Hintergrundbild: Rauschen als SVG-Filter, als Kachel über die Fläche gelegt. */
const GRAIN = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0.1  0 0 0 0 0.12  0 0 0 0 0.2  0 0 0 0.55 0"/></filter><rect width="160" height="160" filter="url(#n)"/></svg>',
)}")`;

/**
 * Karten-Teaser ganz oben in der Sidenav, in den Farben des CI: helle Fläche in Light Sky, darauf eine gezeichnete
 * Karte (Straßen in Weiß, Fluss in einem dunkleren Blau) mit Standort-Pins in Jet Black – der Pin „in Ihrer Nähe" ist
 * in Gold-Beige hervorgehoben und trägt einen Ring. Darunter Zahl der Angebote, ein Satz zur Karte und der Button.
 * Die Farben stehen als `--cb-teaser-*` in styles.css; im Dark Design ist die Fläche eine ruhige dunkle Fläche mit
 * zurückgenommener Zeichnung, damit der Teaser dort genauso leise bleibt wie im hellen Design.
 * Ersetzt das fotorealistische Kartenmotiv; es gibt kein Bild, nur die Illustration (skaliert verlustfrei).
 */
export function MapTeaser({ count, onOpenMap }: { count: number; onOpenMap: () => void }) {
  const ink = 'var(--cb-teaser-ink)';
  const dot = 'var(--cb-teaser-dot)';
  const gold = 'var(--cdx-color-brand-gold-beige-400)';
  return (
    <section aria-labelledby="karten-teaser-titel" className="cb-map-teaser relative isolate flex flex-col overflow-hidden rounded-24 bg-[var(--cb-teaser-bg)] text-text-primary">
      <svg aria-hidden="true" viewBox="0 0 308 132" preserveAspectRatio="xMidYMid slice" className="block h-[132px] w-full">
        {/* Fluss */}
        <path d="M-10 104C40 84 70 118 118 100s70-58 120-52 60 30 90 22" fill="none" stroke="var(--cb-teaser-river)" strokeWidth="18" strokeLinecap="round" opacity="0.7" />
        {/* Straßen */}
        <g fill="none" stroke="var(--cb-teaser-road)" strokeLinecap="round" opacity="0.75">
          <path d="M-10 34h110l46 30h172" strokeWidth="7" />
          <path d="M52-10v62l-40 90" strokeWidth="7" />
          <path d="M196-10l-24 70 30 82" strokeWidth="7" />
          <path d="M100 34l-18 108" strokeWidth="4" />
          <path d="M146 64l110-74" strokeWidth="4" />
          <path d="M240 64v78" strokeWidth="4" />
          <path d="M-10 70h44" strokeWidth="4" />
          <path d="M270 20h48" strokeWidth="4" />
        </g>
        {/* Angebote in der Umgebung */}
        <Pin x={62} y={62} scale={0.7} fill={ink} dot={dot} />
        <Pin x={236} y={44} scale={0.7} fill={ink} dot={dot} />
        <Pin x={270} y={112} scale={0.6} fill={ink} dot={dot} />
        <Pin x={112} y={122} scale={0.6} fill={ink} dot={dot} />
        {/* Ihr Standort: Ring auf der Karte, darüber der hervorgehobene Pin */}
        <ellipse cx="160" cy="88" rx="26" ry="9" fill={ink} opacity="0.12" />
        <ellipse cx="160" cy="88" rx="13" ry="4.5" fill={ink} opacity="0.2" />
        <Pin x={160} y={88} scale={1.25} fill={gold} dot="var(--cdx-color-brand-jet-black-300)" />
      </svg>
      {/* Körnung über der ganzen Fläche (Karte und Textbereich); Text und Button liegen darüber und bleiben klar. */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-40 mix-blend-multiply" style={{ backgroundImage: GRAIN }} />
      <div className="relative flex flex-col gap-space-12 p-space-16 pt-space-12">
        <div className="flex flex-col gap-space-4">
          {/* Die Zahl steht groß vor dem Satz – sie ist das Argument, die Karte zu öffnen. */}
          <p id="karten-teaser-titel" className="m-0 cdx-type-heading-h3 !text-[20px] !leading-[24px] text-balance">
            <span className="tabular-nums">{count}</span> Angebote in Ihrer Nähe
          </p>
          <p className="m-0 cdx-type-body-medium">Restaurants, Läden und Freizeit gleich um die Ecke – auf der Karte sehen Sie, was am nächsten liegt.</p>
        </div>
        <Button variant="primary" size="md" className="w-full justify-center" iconRight={<Icon name="arrow-right" size="md" />} onClick={onOpenMap}>
          Karte öffnen
        </Button>
      </div>
    </section>
  );
}
