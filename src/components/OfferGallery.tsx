import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useMediaQuery } from '../lib/useMediaQuery';

const INTERVAL_MS = 5000;

/**
 * Bildergalerie der Detailseite über die ganze Inhaltsbreite: links das gewählte Bild groß, rechts daneben alle
 * Bilder des Angebots als Vorschau in einer Spalte so hoch wie das Hauptbild – ab vier Bildern scrollbar (mobil
 * als Reihe darunter). Unten auf dem Hauptbild liegt die Pagination als Fortschrittsanzeige – der aktive
 * Abschnitt füllt sich, danach wechselt das Bild wie in einem Karussell zum nächsten. Überfahren, Fokus und
 * „Bewegung reduzieren" halten den Wechsel an; daneben ein Knopf für Pause und Wiedergabe. Für die Galerie gibt es in @cb/ui noch keine Komponente – sie
 * ist aus Tokens und Bibliotheks-Bausteinen gebaut. Bilder füllen ihre Fläche immer ganz aus (beschnitten, nicht eingepasst).
 */
export function OfferGallery({
  images,
  brand,
  badge,
  bleed = false,
}: {
  /** Mobil (unter 760): Hauptbild randlos über die ganze Breite, direkt unter dem Header (dessen Rundung liegt oben
   *  darüber), zum Wischen als Karussell mit Einrasten. Die Vorschauen stehen darunter im Seitenrand. */
  bleed?: boolean;
  /** Discount-Badge: sitzt oben rechts im Anschnitt des Hauptbilds (zur Hälfte über der Oberkante), wie am Fullsize-Banner. */
  badge?: ReactNode;
  images: string[];
  brand: string;
}) {
  const [index, setIndex] = useState(0);
  // `hovering`: Überfahren oder Fokus hält den Wechsel kurz an; `stopped`: mit dem Pause-Knopf dauerhaft angehalten.
  const [hovering, setPaused] = useState(false);
  const [stopped, setStopped] = useState(false);
  const paused = hovering || stopped;
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  useEffect(() => setIndex(0), [images]);
  // Die Vorschau des gewählten Bilds rückt in den sichtbaren Bereich der Liste (ohne die Seite zu bewegen).
  const listRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const list = listRef.current;
    const item = list?.children[index] as HTMLElement | undefined;
    if (!list || !item) return;
    // Die Liste gleitet zum gewählten Bild, damit der Wechsel sichtbar wird.
    const behavior = reducedMotion ? 'auto' : 'smooth';
    const listBox = list.getBoundingClientRect();
    const itemBox = item.getBoundingClientRect();
    if (itemBox.top < listBox.top || itemBox.bottom > listBox.bottom) {
      list.scrollTo({ top: list.scrollTop + itemBox.top - listBox.top - (listBox.height - itemBox.height) / 2, behavior });
    }
    if (itemBox.left < listBox.left || itemBox.right > listBox.right) {
      list.scrollTo({ left: list.scrollLeft + itemBox.left - listBox.left - (listBox.width - itemBox.width) / 2, behavior });
    }
  }, [index, reducedMotion]);
  // Weicher Auslauf der Vorschauliste an der Seite, an der Bilder abgeschnitten sind (oben/unten, mobil links/rechts).
  const [fade, setFade] = useState({ start: false, end: false });
  const updateFade = () => {
    const list = listRef.current;
    if (!list) return;
    const vertical = list.scrollHeight > list.clientHeight + 1;
    const position = vertical ? list.scrollTop : list.scrollLeft;
    const rest = vertical ? list.scrollHeight - list.clientHeight : list.scrollWidth - list.clientWidth;
    const next = { start: position > 2, end: position < rest - 2 };
    setFade((value) => (value.start === next.start && value.end === next.end ? value : next));
  };
  useEffect(() => {
    updateFade();
    window.addEventListener('resize', updateFade);
    return () => window.removeEventListener('resize', updateFade);
  }, [images]);
  // Mobil: Die Bildspur folgt dem gewählten Bild (Pagination, Vorschau, automatischer Wechsel); Wischen wählt umgekehrt das Bild.
  const trackRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const track = trackRef.current;
    if (!track || !track.clientWidth) return;
    if (Math.round(track.scrollLeft / track.clientWidth) !== index) {
      track.scrollTo({ left: index * track.clientWidth, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  }, [index, reducedMotion, bleed]);
  const onTrackScroll = () => {
    const track = trackRef.current;
    if (!track || !track.clientWidth) return;
    const position = Math.round(track.scrollLeft / track.clientWidth);
    setIndex((value) => (value === position ? value : position));
  };
  if (images.length === 0) return null;
  const many = images.length > 1;
  const current = Math.min(index, images.length - 1);
  const next = () => setIndex((value) => (value + 1) % images.length);

  return (
    <div
      // Über die ganze Inhaltsbreite: Hauptbild drei Viertel, Vorschau-Spalte ein Viertel (drei Vorschauen füllen die Höhe).
      className={`grid gap-space-12 ${many ? 'sm:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]' : ''}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
        {/* Gibt es nur ein Bild, steht es links und nimmt mindestens die halbe Breite ein (mobil die ganze) – rechts
            bleibt Weißraum. */}
        <div className={`relative min-w-0 ${bleed ? 'cb-galerie-randlos' : many ? '' : 'w-full sm:w-1/2 sm:min-w-[400px]'}`}>
        {/* Mobil (randlos) sitzt das Badge wie am Fullsize-Banner unten rechts in der Ecke, zum Teil unter der Bildkante. */}
        {badge ? (
          <div className={`absolute z-10 ${bleed ? 'bottom-space-0 right-space-0 translate-y-space-20' : 'right-space-16 top-space-0 -translate-y-1/2 sm:right-space-24'}`}>{badge}</div>
        ) : null}
        {bleed ? (
          <div
            ref={trackRef}
            data-galerie-spur
            onScroll={onTrackScroll}
            onTouchStart={() => setPaused(true)}
            onTouchEnd={() => setPaused(false)}
            className="flex items-start snap-x snap-mandatory overflow-x-auto overscroll-x-contain bg-bg-canvas [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {images.map((src, position) => (
              // Ein Bild der Spur: Das Motiv beginnt erst unter dem Header. Darüber liegt ein 40 px hoher, gespiegelter
              // Anschluss der Oberkante – er verschwindet unter der Rundung des Headers, in den Ecken wirkt es, als liege
              // der Header auf dem Bild.
              <div key={src} className="w-full shrink-0 snap-center snap-always">
                <div aria-hidden="true" className="cb-galerie-anschluss">
                  <img src={src} alt="" draggable={false} className="cb-galerie-bild" />
                </div>
                <img
                  src={src}
                  alt={`Bild ${position + 1} von ${images.length} zum Angebot von ${brand}`}
                  aria-hidden={position === current ? undefined : true}
                  draggable={false}
                  // Alle Bilder einheitlich im Format 402 × 243,67 (wie im Entwurf), Motiv füllt die Fläche.
                  className="cb-galerie-bild block w-full object-cover"
                />
              </div>
            ))}
          </div>
        ) : (
          <figure className="relative m-0 aspect-[16/9] overflow-hidden rounded-24 bg-bg-surface">
            {images.map((src, position) => (
              <img
                key={src}
                src={src}
                alt={position === current ? `Bild ${position + 1} von ${images.length} zum Angebot von ${brand}` : ''}
                aria-hidden={position === current ? undefined : true}
                // Bildwechsel: weiche Überblendung, das neue Bild kommt dabei aus leichter Vergrößerung zur Ruhe.
                className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-[700ms] ease-out motion-reduce:transition-none ${
                  position === current ? 'scale-100 opacity-100' : 'scale-[1.04] opacity-0'
                }`}
              />
            ))}
          </figure>
        )}

        {many ? (
          // Pagination liegt unten mittig auf dem Hauptbild, auf einer dunklen, halbtransparenten Fläche (lesbar auf jedem Motiv).
          <div
            role="group"
            aria-label="Bild wählen"
            // Mobil links unten – rechts unten sitzt dort das Discount-Badge.
            className={`absolute bottom-space-12 flex items-center ${bleed ? 'left-space-16' : 'left-1/2 -translate-x-1/2'} gap-space-8 rounded-pill bg-black/50 px-space-12 backdrop-blur-sm`}
          >
            {images.map((src, position) => {
              const active = position === current;
              return (
                <button
                  key={src}
                  type="button"
                  aria-label={`Bild ${position + 1} von ${images.length}`}
                  aria-current={active ? 'true' : undefined}
                  onClick={() => setIndex(position)}
                  className="flex h-space-24 cursor-pointer items-center border-0 bg-transparent p-space-0"
                >
                  <span className={`block h-space-4 overflow-hidden rounded-pill bg-white/40 transition-[width] duration-300 ease-out motion-reduce:transition-none ${active ? 'w-space-48' : 'w-space-16'}`}>
                    {active ? (
                      <span
                        // `key`: Der Fortschritt beginnt mit jedem Bild neu; an seinem Ende wechselt das Bild.
                        key={`${position}-${reducedMotion}`}
                        className="cb-gallery-progress block h-full rounded-pill bg-white"
                        style={
                          reducedMotion
                            ? { width: '100%' }
                            : { animationDuration: `${INTERVAL_MS}ms`, animationPlayState: paused ? 'paused' : 'running' }
                        }
                        onAnimationEnd={next}
                      />
                    ) : null}
                  </span>
                </button>
              );
            })}
            {/* Pause/Wiedergabe des automatischen Wechsels; entfällt, wenn das System Bewegung reduziert. */}
            {reducedMotion ? null : (
              <button
                type="button"
                aria-label={stopped ? 'Bildwechsel fortsetzen' : 'Bildwechsel anhalten'}
                aria-pressed={stopped}
                onClick={() => setStopped((value) => !value)}
                className="flex h-space-24 w-space-24 cursor-pointer items-center justify-center rounded-pill border-0 bg-transparent p-space-0 text-white"
              >
                {/* Gefüllte Symbole der Material Icons („play_arrow", „pause") – schlichter als die Outline-Icons. */}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d={stopped ? 'M8 5v14l11-7z' : 'M6 19h4V5H6v14zm8-14v14h4V5h-4z'} />
                </svg>
              </button>
            )}
          </div>
        ) : null}
        </div>

      {/* Mobil (randlos) entfallen die Vorschaubilder: Gewechselt wird per Wischen oder über die Pagination. */}
      {many && !bleed ? (
        // Die Spalte ist so hoch wie das Hauptbild; ab vier Vorschauen ist die vierte angeschnitten – man sieht, dass es weitergeht.
        <div className="relative min-w-0 sm:col-start-2 sm:row-start-1">
        <ul
          ref={listRef}
          aria-label="Alle Bilder"
          onScroll={updateFade}
          style={{ '--fade-start': fade.start ? 'transparent' : '#000', '--fade-end': fade.end ? 'transparent' : '#000' } as React.CSSProperties}
          // 4 px Innenabstand rundum (außen wieder abgezogen): Der Fokusrahmen liegt außen um die Vorschau und würde
          // sonst an der Kante der Liste abgeschnitten. Der Auslauf ist lang und flach (bis 96 px), keine harte Kante.
          className="-m-space-4 flex list-none gap-space-8 overflow-x-auto p-space-4 [scrollbar-width:none] [mask-image:linear-gradient(to_right,var(--fade-start),#000_72px,#000_calc(100%-72px),var(--fade-end))] sm:absolute sm:-inset-space-4 sm:m-space-0 sm:flex-col sm:overflow-y-auto sm:overflow-x-hidden sm:[mask-image:linear-gradient(to_bottom,var(--fade-start),#000_96px,#000_calc(100%-96px),var(--fade-end))] [&::-webkit-scrollbar]:hidden"
        >
          {images.map((src, position) => {
            const active = position === current;
            return (
              <li
                key={src}
                className={`w-[96px] shrink-0 sm:w-auto ${images.length > 3 ? 'sm:h-[calc((100%-32px)/3.4)]' : 'sm:min-h-0 sm:flex-1'}`}
              >
                <button
                  type="button"
                  aria-label={`Bild ${position + 1} anzeigen`}
                  aria-pressed={active}
                  onClick={() => setIndex(position)}
                  // Ohne Rahmen; der gewählte Zustand ist ein kräftiger Rahmen, der nach innen auf dem Bild liegt –
                  // Bild und Fläche behalten ihre Größe, nichts springt.
                  // Der Rahmen ist eine eigene Ebene über dem Bild – der Fokusrahmen des Systems bleibt davon unberührt.
                  className={`relative block aspect-[16/9] w-full cursor-pointer rounded-12 border-0 bg-bg-surface p-space-0 after:pointer-events-none after:absolute after:inset-0 after:rounded-12 after:border-2 after:border-solid after:transition-[border-color,box-shadow] after:duration-200 after:content-[''] sm:aspect-auto sm:h-full ${
                    active ? 'after:border-text-primary after:shadow-[inset_0_0_0_2px_var(--cdx-color-bg-surface)]' : 'after:border-transparent hover:after:border-border-strong'
                  }`}
                >
                  <img src={src} alt="" loading="lazy" className="block h-full w-full rounded-12 object-cover" />
                </button>
              </li>
            );
          })}
        </ul>
        </div>
      ) : null}
    </div>
  );
}
