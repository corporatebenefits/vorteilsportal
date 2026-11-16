import { useEffect, useId, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Button, Chip, Icon, KatNavBanner, Logo } from '@cb/ui';

export interface CategoryBarItem {
  id: string;
  label: string;
  /** Anzahl der Angebote, steht im Mega-Menü unter dem Namen. */
  count: number;
  /** `kat-nav-banner` der Kategorie (höchstens zwei), erscheinen im Mega-Menü. */
  teasers?: CategoryBarTeaser[];
}

export interface CategoryBarTeaser {
  id: string;
  image: string;
  alt: string;
  onSelect: () => void;
}

export interface CategoryBarProduct {
  id: string;
  label: string;
  description: string;
  onSelect: () => void;
}

/** Seitencontainer wie `PAGE_CONTAINER` in @cb/ui (dort nicht exportiert): bündig mit Navigation und Seitenraster. */
const PAGE_CONTAINER =
  'mx-auto w-full px-[max(16px,calc((100%-var(--cdx-layout-container-max))/2))] md:px-[max(32px,calc((100%-var(--cdx-layout-container-max))/2))]';

/**
 * Kategorie-Zeile unter der Gruppen-Navigation. Sie steht dort, sobald die Bibliothek ihre
 * Hauptnavigation in den Menü-Knopf klappt (unter etwa 1290 px und mobil) – die Kategorien bleiben
 * so immer sichtbar: Knopf „Alle Kategorien" · Trenner · je Kategorie ein `chip` (horizontal
 * scrollbar). Der Knopf öffnet ein Mega-Menü über die Content-Breite, das sich über den Inhalt legt
 * und alle Kategorien mit Angebotszahl sowie die übrigen Produkte (Produktwelten) listet. Die Produkte
 * stehen auch als Chips hinter den Kategorien. Rechts im Mega-Menü stehen die `kat-nav-banner` der
 * Kategorie, auf die man zeigt. In @cb/ui gibt es dafür noch keine Komponente.
 */
export function CategoryBar({
  items,
  activeId,
  allLabel,
  allCount,
  onSelect,
  onSelectAll,
  products,
}: {
  items: CategoryBarItem[];
  activeId?: string | undefined;
  /** Eintrag „Alle Angebote" im Mega-Menü. */
  allLabel: string;
  allCount: number;
  onSelect: (id: string) => void;
  onSelectAll: () => void;
  /** Die übrigen Produkte der Gruppe: hinter den Kategorien und im Mega-Menü. */
  products: CategoryBarProduct[];
}) {
  const [open, setOpen] = useState(false);
  // Kategorie, deren Kat-Nav-Banner das Mega-Menü zeigt: die zuletzt überfahrene bzw. fokussierte,
  // sonst die aktive, sonst die erste mit Bannern.
  const [previewId, setPreviewId] = useState<string | null>(null);
  const preview =
    items.find((item) => item.id === previewId && item.teasers?.length) ??
    items.find((item) => item.id === activeId && item.teasers?.length) ??
    items.find((item) => item.teasers?.length);
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLUListElement>(null);
  const menuId = useId();
  const location = useLocation();

  // Schließt bei Seitenwechsel, Escape und Klick außerhalb.
  useEffect(() => setOpen(false), [location.pathname, location.search]);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  // Die aktive Kategorie rückt in den sichtbaren Bereich der Chip-Reihe.
  useEffect(() => {
    const scroller = scrollerRef.current;
    const chip = scroller?.querySelector<HTMLElement>('[data-active-chip]');
    if (!scroller || !chip) return;
    scroller.scrollLeft = chip.offsetLeft - (scroller.clientWidth - chip.offsetWidth) / 2;
  }, [activeId]);

  const tileClass =
    'flex w-full cursor-pointer flex-col gap-space-4 rounded-16 border-0 bg-transparent p-space-12 text-left hover:bg-bg-hover';

  return (
    <div ref={rootRef} className={`relative ${PAGE_CONTAINER} !pr-space-0`}>
      {/* Die Chip-Reihe läuft rechts bis an den Bildschirmrand und darüber hinaus (seitlich wischen). */}
      <nav aria-label="Kategorien" className="flex items-center gap-space-12 py-space-12">
        <Button
          size="md"
          className="shrink-0"
          iconLeft={<Icon name={open ? 'close' : 'menu'} size="md" />}
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((value) => !value)}
        >
          Alle Kategorien
        </Button>
        <span aria-hidden="true" className="h-space-24 w-px shrink-0 bg-divider-default" />
        <ul
          ref={scrollerRef}
          className="m-0 flex min-w-0 flex-1 list-none gap-space-8 overflow-x-auto p-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((item) => {
            const selected = item.id === activeId;
            return (
              <li key={item.id} className="shrink-0" {...(selected ? { 'data-active-chip': '' } : {})}>
                <Chip size="md" selected={selected} aria-current={selected ? 'page' : undefined} onClick={() => onSelect(item.id)}>
                  {item.label}
                </Chip>
              </li>
            );
          })}
          {products.length > 0 ? (
            <li aria-hidden="true" className="flex shrink-0 items-center px-space-4">
              <span className="h-space-24 w-px bg-divider-default" />
            </li>
          ) : null}
          {products.map((product) => (
            <li key={product.id} className="shrink-0">
              <Chip size="md" icon={<span aria-hidden="true" className="inline-flex"><Logo signetOnly design="dark" height={16} /></span>} onClick={product.onSelect}>
                {product.label}
              </Chip>
            </li>
          ))}
          {/* Abstand am Ende der Reihe, damit der letzte Chip nicht am Bildschirmrand klebt. */}
          <li aria-hidden="true" className="w-space-16 shrink-0" />
        </ul>
      </nav>

      {open ? (
        <div className={`absolute inset-x-0 top-full z-overlay ${PAGE_CONTAINER}`}>
          <div
            id={menuId}
            role="region"
            aria-label="Alle Kategorien"
            className="max-h-[70vh] overflow-y-auto rounded-24 border border-border-subtle bg-bg-surface p-space-16 shadow-elevation-overlay sm:p-space-24"
          >
            <div className="grid grid-cols-1 gap-space-16 md:grid-cols-[minmax(0,1fr)_auto] md:gap-space-24">
            <ul className="m-0 grid list-none grid-cols-2 content-start gap-space-4 p-0 sm:grid-cols-3">
              <li>
                <button type="button" className={tileClass} onClick={onSelectAll}>
                  <span className="cdx-type-heading-h3 text-text-primary">{allLabel}</span>
                  <span className="cdx-type-body-small text-text-secondary">{allCount} Angebote</span>
                </button>
              </li>
              {items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className={tileClass}
                    aria-current={item.id === activeId ? 'page' : undefined}
                    onMouseEnter={() => setPreviewId(item.id)}
                    onFocus={() => setPreviewId(item.id)}
                    onClick={() => onSelect(item.id)}
                  >
                    <span className="cdx-type-heading-h3 text-text-primary">{item.label}</span>
                    <span className="cdx-type-body-small text-text-secondary">
                      {item.count} {item.count === 1 ? 'Angebot' : 'Angebote'}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            {preview?.teasers?.length ? (
              <section aria-label={`Aktuell in ${preview.label}`} className="flex flex-col gap-space-8 md:w-[364px]">
                <p className="cdx-type-label-kicker text-text-secondary">Aktuell in {preview.label}</p>
                <ul className="m-0 flex list-none gap-space-12 overflow-x-auto p-0">
                  {preview.teasers.map((teaser) => (
                    <li key={teaser.id} className="shrink-0">
                      <KatNavBanner imageSrc={teaser.image} imageAlt={teaser.alt} onClick={teaser.onSelect} />
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
            </div>
            {products.length > 0 ? (
              <div className="mt-space-16 border-0 border-t border-solid border-divider-default pt-space-16">
                <p className="cdx-type-label-kicker px-space-12 pb-space-4 text-text-secondary">Weitere Produkte</p>
                <ul className="m-0 grid list-none grid-cols-1 gap-space-4 p-0 sm:grid-cols-3">
                  {products.map((product) => (
                    <li key={product.id}>
                      <button type="button" className={tileClass} onClick={product.onSelect}>
                        <span className="flex items-center gap-space-8 cdx-type-heading-h3 text-text-primary">
                          <span aria-hidden="true" className="inline-flex"><Logo signetOnly design="dark" height={16} /></span>
                          {product.label}
                        </span>
                        <span className="cdx-type-body-small text-text-secondary">{product.description}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
