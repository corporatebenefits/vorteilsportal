import { useEffect, useRef, useState } from 'react';
import { Icon, IconButton } from '@cb/ui';
import { useMediaQuery } from '../lib/useMediaQuery';

const INTERVAL_MS = 5000;

/**
 * Bildergalerie der Detailseite über die ganze Inhaltsbreite: links das gewählte Bild groß, rechts daneben alle
 * Bilder des Angebots als Vorschau in einer Spalte so hoch wie das Hauptbild – ab vier Bildern scrollbar (mobil
 * als Reihe darunter). Unter dem Hauptbild steht die Pagination als Fortschrittsanzeige – der aktive
 * Abschnitt füllt sich, danach wechselt das Bild wie in einem Karussell zum nächsten. Überfahren, Fokus und
 * „Bewegung reduzieren" halten den Wechsel an; daneben ein Knopf für Pause und Wiedergabe. Für die Galerie gibt es in @cb/ui noch keine Komponente – sie
 * ist aus Tokens und Bibliotheks-Bausteinen gebaut. Bilder füllen ihre Fläche immer ganz aus (beschnitten, nicht eingepasst).
 */
export function OfferGallery({
  images,
  brand,
}: {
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
    const listBox = list.getBoundingClientRect();
    const itemBox = item.getBoundingClientRect();
    if (itemBox.top < listBox.top || itemBox.bottom > listBox.bottom) {
      list.scrollTo({ top: list.scrollTop + itemBox.top - listBox.top - (listBox.height - itemBox.height) / 2 });
    }
    if (itemBox.left < listBox.left || itemBox.right > listBox.right) {
      list.scrollTo({ left: list.scrollLeft + itemBox.left - listBox.left - (listBox.width - itemBox.width) / 2 });
    }
  }, [index]);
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
        {/* Gibt es nur ein Bild, steht es kleiner (höchstens 400 breit) links – rechts bleibt Weißraum. So nimmt es nicht
            die ganze Breite ein und wird nicht über seine Auflösung hinaus vergrößert. */}
        <figure className={`relative m-0 aspect-[16/9] min-w-0 overflow-hidden rounded-24 bg-bg-surface ${many ? '' : 'w-full max-w-[400px]'}`}>
          {images.map((src, position) => (
            <img
              key={src}
              src={src}
              alt={position === current ? `Bild ${position + 1} von ${images.length} zum Angebot von ${brand}` : ''}
              aria-hidden={position === current ? undefined : true}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-standard ease-standard ${
                position === current ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ))}
        </figure>

        {many ? (
          <div role="group" aria-label="Bild wählen" className="flex items-center justify-center gap-space-8 sm:row-start-2">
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
                  <span className={`block h-space-4 overflow-hidden rounded-pill bg-neutral-300 ${active ? 'w-space-48' : 'w-space-16'}`}>
                    {active ? (
                      <span
                        // `key`: Der Fortschritt beginnt mit jedem Bild neu; an seinem Ende wechselt das Bild.
                        key={`${position}-${reducedMotion}`}
                        className="cb-gallery-progress block h-full rounded-pill bg-text-primary"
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
              <IconButton
                variant="tertiary"
                size="sm"
                label={stopped ? 'Bildwechsel fortsetzen' : 'Bildwechsel anhalten'}
                aria-pressed={stopped}
                icon={<Icon name={stopped ? 'play' : 'pause'} size="sm" />}
                onClick={() => setStopped((value) => !value)}
                className="ml-space-4"
              />
            )}
          </div>
        ) : null}

      {many ? (
        // Die Spalte ist so hoch wie das Hauptbild; mehr als drei Vorschauen lassen sich darin scrollen.
        <div className="relative min-w-0 sm:col-start-2 sm:row-start-1">
        <ul
          ref={listRef}
          aria-label="Alle Bilder"
          className="m-0 flex list-none gap-space-8 overflow-x-auto p-0 sm:absolute sm:inset-0 sm:flex-col sm:overflow-y-auto sm:overflow-x-hidden cb-thin-scroll"
        >
          {images.map((src, position) => {
            const active = position === current;
            return (
              <li
                key={src}
                className={`w-[96px] shrink-0 sm:w-auto ${images.length > 3 ? 'sm:h-[calc((100%-16px)/3)]' : 'sm:min-h-0 sm:flex-1'}`}
              >
                <button
                  type="button"
                  aria-label={`Bild ${position + 1} anzeigen`}
                  aria-pressed={active}
                  onClick={() => setIndex(position)}
                  className={`block aspect-[16/9] w-full cursor-pointer overflow-hidden rounded-12 border-2 sm:aspect-auto sm:h-full border-solid bg-bg-surface p-space-0 ${
                    active ? 'border-text-primary' : 'border-transparent hover:border-border-strong'
                  }`}
                >
                  <img src={src} alt="" loading="lazy" className="block h-full w-full object-cover" />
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
