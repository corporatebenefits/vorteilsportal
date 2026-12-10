import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button, Icon, IconButton } from '@cb/ui';
import { useIsTablet } from '../lib/useMediaQuery';
import { cn } from '../lib/cn';

export interface KategorieMenueItem {
  id: string;
  label: string;
  subcategories: { label: string; onSelect: () => void }[];
  brands: { id: string; label: string; onSelect: () => void }[];
  teasers: { id: string; imageSrc: string; imageAlt: string; onSelect: () => void }[];
}

interface KategorieMenueProps {
  open: boolean;
  onClose: () => void;
  items: KategorieMenueItem[];
  activeId?: string | undefined;
  onSelectCategory: (id: string) => void;
  allLabel: string;
  onSelectAll: () => void;
  products: { id: string; label: string; color?: string | undefined; onSelect: () => void }[];
}

/** Inhalt einer Hauptkategorie: Einstieg in die ganze Kategorie, Unterkategorien, beliebte Marken, Angebote des Monats. */
function Panel({ item, onSelectCategory, headingId }: { item: KategorieMenueItem; onSelectCategory: (id: string) => void; headingId?: string }) {
  const listClass = 'm-0 grid list-none grid-cols-1 gap-x-space-24 p-space-0 sm:grid-cols-2';
  const entryClass =
    'flex min-h-[44px] w-full cursor-pointer items-center rounded-8 border-0 bg-transparent px-space-8 text-left cdx-type-body-medium text-text-primary hover:bg-bg-hover';
  return (
    <div className="flex flex-col gap-space-24">
      <div className="flex flex-wrap items-center justify-between gap-space-12">
        {headingId ? (
          <h3 id={headingId} className="m-0 cdx-type-heading-h2 text-text-primary">
            {item.label}
          </h3>
        ) : null}
        <Button variant="primary" size="md" iconRight={<Icon name="arrow-right" size="md" />} onClick={() => onSelectCategory(item.id)}>
          Alle Angebote in {item.label}
        </Button>
      </div>
      {item.subcategories.length > 0 ? (
        <section className="flex flex-col gap-space-8">
          <h4 className="m-0 cdx-type-label-strong text-text-secondary">Unterkategorien</h4>
          <ul className={cn(listClass, '-mx-space-8')}>
            {item.subcategories.map((sub) => (
              <li key={sub.label}>
                <button type="button" className={entryClass} onClick={sub.onSelect}>
                  {sub.label}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {item.brands.length > 0 ? (
        <section className="flex flex-col gap-space-8">
          <h4 className="m-0 cdx-type-label-strong text-text-secondary">Beliebte Marken</h4>
          <ul className={cn(listClass, '-mx-space-8')}>
            {item.brands.map((brand) => (
              <li key={brand.id}>
                <button type="button" className={entryClass} onClick={brand.onSelect}>
                  {brand.label}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {item.teasers.length > 0 ? (
        <section className="flex flex-col gap-space-12">
          <h4 className="m-0 cdx-type-label-strong text-text-secondary">Angebote des Monats in {item.label}</h4>
          <ul className="m-0 grid list-none grid-cols-2 gap-space-12 p-space-0 sm:grid-cols-4">
            {item.teasers.map((teaser) => (
              <li key={teaser.id}>
                <button
                  type="button"
                  className="block w-full cursor-pointer overflow-hidden rounded-12 border-0 bg-transparent p-space-0"
                  onClick={teaser.onSelect}
                >
                  <img src={teaser.imageSrc} alt={teaser.imageAlt} loading="lazy" className="block aspect-[3/2] w-full object-cover" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

/**
 * Kategorie-Menü für Tablet und kleiner (hinter „Alle Kategorien" neben der Suche) – Vorschlag des Portals statt des
 * Vollbild-Menüs der Bibliothek. Die Hauptkategorien sind die Einstiege (ohne Anzahl der Angebote):
 * – Tablet (ab 760): zwei Spalten. Links alle Hauptkategorien, rechts zur gewählten Kategorie der Einstieg
 *   „Alle Angebote in …", die Unterkategorien, die beliebten Marken und die Angebote des Monats.
 * – Smartphone: zwei Ebenen. Erst nur die Hauptkategorien; ein Tipp auf eine Kategorie öffnet ihr Untermenü mit
 *   denselben Inhalten, „Zurück" führt wieder zur Liste.
 * Unter der Liste „Alle Angebote" und die weiteren Produkte.
 */
export function KategorieMenue({ open, onClose, items, activeId, onSelectCategory, allLabel, onSelectAll, products }: KategorieMenueProps) {
  const isTablet = useIsTablet();
  const closeRef = useRef<HTMLButtonElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const lastRef = useRef<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    // Tablet: Es ist immer eine Kategorie gewählt (die aktive, sonst die erste). Smartphone: Einstieg ist die Liste.
    setSelected(isTablet ? (activeId ?? null) : null);
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener('keydown', onKey);
      previous?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- nur beim Öffnen/Schließen
  }, [open]);

  // Smartphone: Beim Wechsel ins Untermenü liegt der Fokus auf „Zurück", beim Zurückgehen wieder auf der Kategorie.
  useEffect(() => {
    if (!open || isTablet) return;
    if (selected) {
      lastRef.current = selected;
      backRef.current?.focus();
    } else if (lastRef.current) {
      document.getElementById(`kategorie-menue-eintrag-${lastRef.current}`)?.focus();
      lastRef.current = null;
    }
  }, [selected, open, isTablet]);

  if (!open) return null;

  const current = items.find((item) => item.id === selected) ?? (isTablet ? items[0] : undefined);
  const rowClass = (active: boolean) =>
    cn(
      'flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-space-12 rounded-12 border-0 px-space-16 text-left text-text-primary',
      active ? 'bg-brand-light-sky-200' : 'bg-transparent hover:bg-bg-hover'
    );

  const footer = (
    <div className="flex flex-col gap-space-16 border-0 border-t border-solid border-border-subtle pt-space-16">
      <button type="button" className={rowClass(false)} onClick={onSelectAll}>
        <span className="cdx-type-label-strong">{allLabel}</span>
        <Icon name="arrow-right" size="md" className="shrink-0" />
      </button>
      {products.length > 0 ? (
        <div className="flex flex-col gap-space-4">
          <p className="m-0 px-space-16 cdx-type-body-small text-text-secondary">Weitere Produkte</p>
          {products.map((product) => (
            <button key={product.id} type="button" className={rowClass(false)} onClick={product.onSelect}>
              <span className="cdx-type-heading-h4 uppercase" style={product.color ? { color: product.color } : undefined}>
                {product.label}
              </span>
              <Icon name="arrow-right" size="md" className="shrink-0" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );

  return createPortal(
    <div role="dialog" aria-modal="true" aria-labelledby="kategorie-menue-titel" className="fixed inset-0 z-overlay flex flex-col bg-bg-surface">
      <header className="flex shrink-0 items-center justify-between gap-space-16 border-0 border-b border-solid border-border-subtle px-space-16 py-space-12 sm:px-space-32">
        <div className="flex min-w-0 items-center gap-space-8">
          {!isTablet && current ? (
            <IconButton
              ref={backRef}
              variant="tertiary"
              size="md"
              label="Zurück zu allen Kategorien"
              icon={<Icon name="arrow-left" size="md" />}
              className="-ml-space-8"
              onClick={() => setSelected(null)}
            />
          ) : null}
          <h2 id="kategorie-menue-titel" className="m-0 truncate cdx-type-heading-h2 text-text-primary">
            {!isTablet && current ? current.label : 'Alle Kategorien'}
          </h2>
        </div>
        <IconButton ref={closeRef} variant="tertiary" size="md" label="Menü schließen" icon={<Icon name="close" size="md" />} onClick={onClose} />
      </header>
      {isTablet ? (
        <div className="grid min-h-0 flex-1 grid-cols-[300px_minmax(0,1fr)]">
          <nav aria-label="Hauptkategorien" className="flex min-h-0 flex-col gap-space-16 overflow-y-auto bg-bg-canvas px-space-16 py-space-16">
            <ul className="m-0 flex list-none flex-col gap-space-4 p-space-0">
              {items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className={rowClass(item.id === current?.id)}
                    aria-current={item.id === current?.id ? 'true' : undefined}
                    onClick={() => setSelected(item.id)}
                  >
                    <span className="cdx-type-heading-h4">{item.label}</span>
                    <Icon name="chevron-right" size="sm" className="shrink-0 text-text-secondary" />
                  </button>
                </li>
              ))}
            </ul>
            {footer}
          </nav>
          <div className="min-h-0 overflow-y-auto px-space-32 py-space-24" aria-live="polite">
            {current ? <Panel item={current} onSelectCategory={onSelectCategory} headingId="kategorie-menue-auswahl" /> : null}
          </div>
        </div>
      ) : current ? (
        <div className="min-h-0 flex-1 overflow-y-auto px-space-16 py-space-16">
          <Panel item={current} onSelectCategory={onSelectCategory} />
        </div>
      ) : (
        <nav aria-label="Hauptkategorien" className="flex min-h-0 flex-1 flex-col gap-space-16 overflow-y-auto px-space-8 py-space-12">
          <ul className="m-0 flex list-none flex-col gap-space-4 p-space-0">
            {items.map((item) => (
              <li key={item.id}>
                <button id={`kategorie-menue-eintrag-${item.id}`} type="button" className={rowClass(false)} onClick={() => setSelected(item.id)}>
                  <span className="cdx-type-heading-h4">{item.label}</span>
                  <Icon name="chevron-right" size="sm" className="shrink-0 text-text-secondary" />
                </button>
              </li>
            ))}
          </ul>
          {footer}
        </nav>
      )}
    </div>,
    document.body
  );
}
