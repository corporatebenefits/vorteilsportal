import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CategoryNavigationContent, Icon, IconButton, ProductMark } from '@cb/ui';
import ticketsLogo from '../assets/brand/cb-tickets-short.svg';
import mystayLogo from '../assets/brand/cb-mystay-short.svg';
import autohausLogo from '../assets/brand/cb-mitarbeiterautohaus-short.svg';

/**
 * Kurzlogos der Produkte als Artwork aus Figma (CDX-Token, Set `logo/cb` 410:1797, `short-logo=yes`, `Design=dark`):
 * cb-Signet mit der Wortmarke des Produkts. Die Vorgabe dort: „Artwork aus Figma, nie als Text nachgebaut".
 */
const PRODUCT_LOGOS: Record<string, { src: string; name: string }> = {
  tickets: { src: ticketsLogo, name: 'corporate benefits tickets' },
  'mystay+': { src: mystayLogo, name: 'corporate benefits mystay+' },
  mitarbeiterautohaus: { src: autohausLogo, name: 'corporate benefits Mitarbeiterautohaus' },
};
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
  products: { id: string; label: string; company?: string | undefined; color?: string | undefined; onSelect: () => void }[];
}

/**
 * Kategorie-Menü für Tablet und kleiner (hinter „Alle Kategorien" neben der Suche) – Vorschlag des Portals statt des
 * Vollbild-Menüs der Bibliothek. Die Hauptkategorien sind die Einstiege (ohne Anzahl der Angebote):
 * – Tablet (ab 760): zwei Spalten. Links alle Hauptkategorien, rechts die zweite Stufe zur gewählten Kategorie.
 * – Smartphone: zwei Ebenen. Erst nur die Hauptkategorien; ein Tipp auf eine Kategorie öffnet die zweite Stufe,
 *   „Zurück" führt wieder zur Liste.
 * Die zweite Stufe ist der Aufbau des Desktop-Menüs (`CategoryNavigationContent` der Bibliothek): Name der Kategorie mit
 * „Alle Angebote in …", Unterkategorien, beliebte Marken, Angebote des Monats – auf grauer Fläche über die ganze Breite.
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
  // `joined`: Zeile der zweispaltigen Ansicht – die aktive Zeile läuft ohne rechte Rundung in die Fläche der zweiten
  // Stufe über und trägt deren Farbe, damit die Fläche sichtbar aus der Hauptkategorie hervorgeht.
  const rowClass = (active: boolean, joined = false) =>
    cn(
      'flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-space-12 rounded-12 border-0 px-space-16 text-left text-text-primary',
      joined && active && 'rounded-r-none bg-bg-hover',
      joined && !active && 'bg-transparent hover:bg-neutral-50',
      !joined && (active ? 'bg-brand-light-sky-200' : 'bg-transparent hover:bg-bg-hover')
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
              {product.company && PRODUCT_LOGOS[product.company] ? (
                <img src={PRODUCT_LOGOS[product.company]!.src} alt={PRODUCT_LOGOS[product.company]!.name} className="block h-[28px] w-auto" />
              ) : (
                <ProductMark name={product.label} color={product.color} height={20} tone="light" />
              )}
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
            Alle Kategorien
          </h2>
        </div>
        <IconButton ref={closeRef} variant="tertiary" size="md" label="Menü schließen" icon={<Icon name="close" size="md" />} onClick={onClose} />
      </header>
      {isTablet ? (
        <div className="grid min-h-0 flex-1 grid-cols-[300px_minmax(0,1fr)]">
          <nav aria-label="Hauptkategorien" className="flex min-h-0 flex-col gap-space-16 overflow-y-auto pb-space-16 pl-space-16 pt-[40px]">
            <ul className="m-0 flex list-none flex-col gap-space-4 p-space-0">
              {items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className={rowClass(item.id === current?.id, true)}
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
          <div
            className="!my-space-16 !ml-space-0 !mr-space-16 min-h-0 min-w-0 overflow-y-auto rounded-24 bg-bg-hover [&_.cdx-category-content]:!border-0 [&_.cdx-category-content]:!bg-transparent"
            aria-live="polite"
          >
            {current ? <CategoryNavigationContent item={current} onSelect={onSelectCategory} roomy /> : null}
          </div>
        </div>
      ) : current ? (
        <div className="min-h-0 flex-1 overflow-y-auto bg-neutral-50">
          <CategoryNavigationContent item={current} onSelect={onSelectCategory} roomy />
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
