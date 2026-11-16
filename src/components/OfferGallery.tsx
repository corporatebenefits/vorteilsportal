import { useEffect, useState } from 'react';
import { Icon, IconButton } from '@cb/ui';
import { useMediaQuery } from '../lib/useMediaQuery';

const INTERVAL_MS = 5000;

/**
 * Bildergalerie der Detailseite: links das gewählte Bild groß, rechts daneben alle Bilder des Angebots als
 * Vorschau (mobil darunter). Unter dem Hauptbild steht die Pagination als Fortschrittsanzeige – der aktive
 * Abschnitt füllt sich, danach wechselt das Bild wie in einem Karussell zum nächsten. Überfahren, Fokus und
 * „Bewegung reduzieren" halten den Wechsel an. Für die Galerie gibt es in @cb/ui noch keine Komponente – sie
 * ist aus Tokens und Bibliotheks-Bausteinen gebaut. Bilder werden nie beschnitten.
 */
export function OfferGallery({
  images,
  brand,
  bookmarked,
  onToggleBookmark,
}: {
  images: string[];
  brand: string;
  bookmarked: boolean;
  onToggleBookmark: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  useEffect(() => setIndex(0), [images]);
  if (images.length === 0) return null;
  const many = images.length > 1;
  const current = Math.min(index, images.length - 1);
  const next = () => setIndex((value) => (value + 1) % images.length);

  return (
    <div
      className={`grid max-w-[820px] gap-space-12 ${many ? 'sm:grid-cols-[minmax(0,1fr)_112px]' : ''}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="flex min-w-0 flex-col gap-space-12">
        <figure className="relative m-0 aspect-[16/9] overflow-hidden rounded-24 bg-bg-surface">
          {images.map((src, position) => (
            <img
              key={src}
              src={src}
              alt={position === current ? `Bild ${position + 1} von ${images.length} zum Angebot von ${brand}` : ''}
              aria-hidden={position === current ? undefined : true}
              className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-standard ease-standard ${
                position === current ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ))}
          <IconButton
            variant="glass"
            size="sm"
            label={bookmarked ? 'Von der Merkliste entfernen' : 'Auf die Merkliste'}
            aria-pressed={bookmarked}
            icon={<Icon name={bookmarked ? 'bookmark/filled' : 'bookmark/outline'} size="md" />}
            onClick={onToggleBookmark}
            className="absolute right-space-16 top-space-16"
          />
        </figure>

        {many ? (
          <div role="group" aria-label="Bild wählen" className="flex items-center justify-center gap-space-8">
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
          </div>
        ) : null}
      </div>

      {many ? (
        <ul aria-label="Alle Bilder" className="m-0 flex list-none gap-space-8 overflow-x-auto p-0 sm:flex-col sm:overflow-visible">
          {images.map((src, position) => {
            const active = position === current;
            return (
              <li key={src} className="w-[96px] shrink-0 sm:w-auto">
                <button
                  type="button"
                  aria-label={`Bild ${position + 1} anzeigen`}
                  aria-pressed={active}
                  onClick={() => setIndex(position)}
                  className={`block aspect-[16/9] w-full cursor-pointer overflow-hidden rounded-12 border-2 border-solid bg-bg-surface p-space-0 ${
                    active ? 'border-text-primary' : 'border-transparent hover:border-border-strong'
                  }`}
                >
                  <img src={src} alt="" loading="lazy" className="block h-full w-full object-contain" />
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
