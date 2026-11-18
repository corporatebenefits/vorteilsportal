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
 * Karten-Teaser ganz oben in der Sidenav, in der Bildsprache des CI-Hintergrundbilds – nur hell: Fläche in Light Sky mit
 * weichen Verläufen, einer großen Kreisform mit scharfer Kante (wie der Bogen im CI-Bild), welligen Bändern und feiner
 * Körnung. Darauf die gezeichnete Karte (Straßen in Weiß) mit Standort-Pins in Jet Black; der Pin „in Ihrer Nähe" ist in
 * Gold-Beige hervorgehoben. Zahl, Satz und Button stehen auf einer Glasfläche (weiß, durchscheinend, weichgezeichnet),
 * hinter der die Karte weiterläuft.
 */
export function MapTeaser({ count, onOpenMap }: { count: number; onOpenMap: () => void }) {
  const ink = 'var(--cdx-color-brand-jet-black-300)';
  const gold = 'var(--cdx-color-brand-gold-beige-400)';
  return (
    <section aria-labelledby="karten-teaser-titel" className="relative isolate flex flex-col overflow-hidden rounded-24 bg-brand-light-sky-300 text-text-primary">
      {/* Fläche: weiche Verläufe (hell unten links, dunkleres Blau oben rechts) und die große Kreisform mit Kante. */}
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-30"
        style={{
          background:
            'radial-gradient(110% 80% at 0% 100%, rgba(255,255,255,0.7), rgba(255,255,255,0) 62%), radial-gradient(95% 85% at 100% 0%, rgba(92,120,168,0.6), rgba(92,120,168,0) 66%), radial-gradient(70% 60% at 55% 55%, rgba(255,255,255,0.28), rgba(255,255,255,0) 70%)',
        }}
      />
      <span
        aria-hidden="true"
        className="absolute -left-[38%] -top-[52%] -z-30 aspect-square w-[125%] rounded-full"
        style={{ background: 'linear-gradient(140deg, rgba(58,78,124,0.42) 10%, rgba(58,78,124,0.16) 55%, rgba(58,78,124,0) 82%)' }}
      />
      {/* Karte über die ganze Kachel: wellige Bänder, Straßen, Pins. */}
      <svg aria-hidden="true" viewBox="0 0 308 320" preserveAspectRatio="xMidYMin slice" className="absolute inset-0 -z-20 h-full w-full">
        <g fill="none" strokeLinecap="round">
          <path d="M-20 118C30 92 66 132 116 112s72-62 124-54 58 34 92 24" stroke="#fff" strokeWidth="26" opacity="0.28" />
          <path d="M-20 118C30 92 66 132 116 112s72-62 124-54 58 34 92 24" stroke="rgba(70,96,146,0.55)" strokeWidth="14" />
          <path d="M-20 214c46-26 84 14 136-6s74-52 122-42 56 30 90 22" stroke="#fff" strokeWidth="34" opacity="0.2" />
          <path d="M-20 292c52-22 90 10 140-8s70-44 120-36 54 26 88 20" stroke="rgba(70,96,146,0.3)" strokeWidth="22" />
        </g>
        <g fill="none" stroke="#fff" strokeLinecap="round" opacity="0.82">
          <path d="M-10 36h110l46 30h172" strokeWidth="7" />
          <path d="M52-10v64l-58 150" strokeWidth="7" />
          <path d="M196-10l-24 72 46 150" strokeWidth="7" />
          <path d="M100 36l-22 150" strokeWidth="4" />
          <path d="M146 66l110-76" strokeWidth="4" />
          <path d="M240 66v120" strokeWidth="4" />
          <path d="M-10 74h40" strokeWidth="4" />
          <path d="M270 22h48" strokeWidth="4" />
        </g>
        <Pin x={62} y={64} scale={0.7} fill={ink} dot="#fff" />
        <Pin x={236} y={46} scale={0.7} fill={ink} dot="#fff" />
        <Pin x={274} y={118} scale={0.6} fill={ink} dot="#fff" />
        <Pin x={108} y={128} scale={0.6} fill={ink} dot="#fff" />
        <ellipse cx="160" cy="92" rx="28" ry="10" fill={ink} opacity="0.14" />
        <ellipse cx="160" cy="92" rx="13" ry="4.5" fill={ink} opacity="0.24" />
        <Pin x={160} y={92} scale={1.25} fill={gold} dot={ink} />
      </svg>
      {/* Körnung über Fläche und Karte (nicht über der Glasfläche mit dem Text). */}
      <span aria-hidden="true" className="absolute inset-0 -z-10 opacity-40 mix-blend-multiply" style={{ backgroundImage: GRAIN }} />
      {/* Glasfläche: weiß durchscheinend mit Weichzeichner und heller Kante – die Karte läuft dahinter weiter. */}
      <div className="m-space-12 mt-[132px] flex flex-col gap-space-12 rounded-16 border border-solid border-[rgba(255,255,255,0.7)] bg-[rgba(255,255,255,0.42)] p-space-12 shadow-[0_8px_24px_-12px_rgba(30,40,70,0.45),inset_0_1px_0_rgba(255,255,255,0.8)] backdrop-blur-[10px]">
        <div className="flex flex-col gap-space-4">
          {/* Die Zahl steht groß vor dem Satz – sie ist das Argument, die Karte zu öffnen. */}
          <p id="karten-teaser-titel" className="m-0 cdx-type-heading-h2 text-balance">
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
