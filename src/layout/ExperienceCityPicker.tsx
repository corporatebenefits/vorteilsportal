import { useEffect, useRef, useState } from 'react';
import { Button, Icon } from '@cb/ui';
import { experienceCityChoices } from '../data/experiences';

/**
 * Stadt-Anzeige der Kopfzeile in cb Experiences (anstelle der Suche): zeigt die gewählte Stadt; ein Klick öffnet
 * die Liste der Städte, um sie zu ändern. Erscheint erst, wenn eine Stadt gewählt ist.
 */
export function ExperienceCityPicker({ city, stage, onChange, className = '' }: { city: string; stage: boolean; onChange: (name: string) => void; className?: string }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);
  useEffect(() => setOpen(false), [city]);

  return (
    <div ref={rootRef} data-city-picker className={`relative ${className}`}>
      <Button
        variant={stage ? 'glass' : 'secondary'}
        {...(stage ? { theme: 'dark' as const } : {})}
        size="md"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Gewählte Stadt: ${city}. Stadt ändern`}
        iconLeft={<Icon name="location-pin/outline" size="md" />}
        iconRight={<Icon name={open ? 'chevron-up' : 'chevron-down'} size="sm" />}
        onClick={() => setOpen((value) => !value)}
        className="w-full justify-between"
      >
        <span className="flex min-w-0 items-baseline gap-space-8">
          <span className="truncate">{city}</span>
          <span className="cdx-type-body-small font-normal opacity-80">Stadt ändern</span>
        </span>
      </Button>
      {open ? (
        <ul
          role="listbox"
          aria-label="Stadt wählen"
          className="cb-thin-scroll absolute left-1/2 top-full z-overlay m-0 mt-space-8 flex max-h-[320px] w-full min-w-[260px] -translate-x-1/2 list-none flex-col overflow-y-auto rounded-16 bg-bg-surface p-space-8 text-left shadow-elevation-overlay"
        >
          {experienceCityChoices.map((entry) => (
            <li key={entry.name} role="option" aria-selected={entry.name === city}>
              <button
                type="button"
                onClick={() => onChange(entry.name)}
                className={`flex w-full cursor-pointer items-center justify-between gap-space-12 rounded-12 border-0 px-space-12 py-space-8 text-left hover:bg-neutral-100 ${
                  entry.name === city ? 'bg-neutral-100' : 'bg-transparent'
                }`}
              >
                <span className="cdx-type-label-strong text-text-primary">{entry.name}</span>
                <span className="cdx-type-body-small text-text-secondary">{entry.total} Angebote</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
