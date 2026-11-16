import { useEffect, useId, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Button, Chip, Icon, IconButton } from '@cb/ui';
import { hasProductMark, ProductLockup, ProductMark } from '../components/ProductMark';
import { useMediaQuery } from '../lib/useMediaQuery';

export interface CategoryBarItem {
  id: string;
  label: string;
  /** Anzahl der Angebote, steht im Mega-Menü unter dem Namen. */
  count: number;
  /** `kat-nav-banner` der Kategorie (höchstens vier), erscheinen im Mega-Menü. */
  teasers?: CategoryBarTeaser[];
  /** Beliebte Marken der Kategorie (Chips am Fuß des Mega-Menüs). */
  top?: { id: string; label: string; onSelect: () => void }[];
  /** Unterkategorien, sofern die Kategorie gegliedert ist. */
  sub?: { label: string; onSelect: () => void }[];
}

export interface CategoryBarTeaser {
  id: string;
  image: string;
  /** Marke und Kurztext der Karte. */
  brand: string;
  text: string;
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
  stickyTop,
  products,
}: {
  items: CategoryBarItem[];
  activeId?: string | undefined;
  /** Eintrag „Alle Angebote" im Mega-Menü. */
  allLabel: string;
  allCount: number;
  onSelect: (id: string) => void;
  onSelectAll: () => void;
  /** Höhe der angedockten Kopfzeile: Die Zeile dockt beim Scrollen direkt darunter an. */
  stickyTop: number;
  /** Die übrigen Produkte der Gruppe: hinter den Kategorien und im Mega-Menü. */
  products: CategoryBarProduct[];
}) {
  const [open, setOpen] = useState(false);
  // Kategorie, deren Banner und Top-Angebote das Mega-Menü rechts zeigt: die zuletzt gewählte
  // (Verweilen oder Fokus), sonst die aktive, sonst die erste.
  const [previewId, setPreviewId] = useState<string | null>(null);
  const preview = items.find((item) => item.id === previewId) ?? items.find((item) => item.id === activeId) ?? items[0];
  const hoverTimer = useRef<number | undefined>(undefined);
  const cancelHover = () => window.clearTimeout(hoverTimer.current);
  const hoverPreview = (id: string) => {
    cancelHover();
    hoverTimer.current = window.setTimeout(() => setPreviewId(id), 150);
  };
  useEffect(() => cancelHover, []);
  useEffect(() => {
    if (!open) setPreviewId(null);
  }, [open]);
  const rowClass = (highlighted: boolean) =>
    `flex w-full cursor-pointer items-center justify-between gap-space-8 rounded-12 border-0 px-space-12 py-space-8 text-left cdx-type-label-button-l text-text-primary hover:bg-bg-hover ${
      highlighted ? 'bg-neutral-100 font-extrabold' : 'bg-transparent'
    }`;
  const linkClass =
    'inline-flex cursor-pointer items-center gap-space-4 border-0 bg-transparent p-space-0 text-text-primary hover:underline hover:underline-offset-4';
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

  // Geräte mit Maus (Desktop) bekommen Pfeil-Knöpfe, sobald die Reihe nicht in die Breite passt; auf
  // Touch-Geräten (Smartphone, Tablet) wird gewischt. Erkannt wird das Eingabegerät, nicht die Breite.
  const hasMouse = useMediaQuery('(hover: hover) and (pointer: fine)');
  const [canScroll, setCanScroll] = useState({ left: false, right: false });
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const update = () =>
      setCanScroll({
        left: scroller.scrollLeft > 4,
        right: scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 4,
      });
    update();
    scroller.addEventListener('scroll', update, { passive: true });
    const resize = new ResizeObserver(update);
    resize.observe(scroller);
    return () => {
      scroller.removeEventListener('scroll', update);
      resize.disconnect();
    };
  }, [items.length, products.length]);
  const scrollBy = (direction: -1 | 1) => {
    const scroller = scrollerRef.current;
    scroller?.scrollBy({ left: direction * Math.max(160, scroller.clientWidth * 0.7), behavior: 'smooth' });
  };

  // Die aktive Kategorie rückt in den sichtbaren Bereich der Chip-Reihe.
  useEffect(() => {
    const scroller = scrollerRef.current;
    const chip = scroller?.querySelector<HTMLElement>('[data-active-chip]');
    if (!scroller || !chip) return;
    const offset = chip.getBoundingClientRect().left - scroller.getBoundingClientRect().left + scroller.scrollLeft;
    scroller.scrollLeft = offset - (scroller.clientWidth - chip.offsetWidth) / 2;
  }, [activeId]);

  return (
    <div
      ref={rootRef}
      // Angedockt unter der Kopfzeile, auf der Seitenfläche – der Inhalt läuft darunter durch.
      // `before`: Seitenfläche hinter den runden Unterkanten der mobilen Kopfzeile, damit dort kein Inhalt durchscheint.
      className={`sticky z-[calc(var(--cdx-z-sticky)-1)] bg-bg-canvas before:absolute before:inset-x-0 before:bottom-full before:h-space-40 before:bg-bg-canvas before:content-[''] ${PAGE_CONTAINER} !pr-space-0`}
      style={{ top: stickyTop }}
    >
      {/* Die Chip-Reihe läuft rechts bis an den Bildschirmrand und darüber hinaus (seitlich wischen). */}
      <nav aria-label="Kategorien" className="cb-category-chips flex items-center gap-space-12 py-space-12">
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
        {hasMouse && canScroll.left ? (
          <IconButton
            variant="secondary"
            size="sm"
            className="shrink-0"
            label="Kategorien zurückblättern"
            icon={<Icon name="chevron-left" size="sm" />}
            onClick={() => scrollBy(-1)}
          />
        ) : null}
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
              <Chip size="md" onClick={product.onSelect}>
                {hasProductMark(product.id) ? <ProductMark id={product.id} /> : product.label}
              </Chip>
            </li>
          ))}
          {/* Abstand am Ende der Reihe, damit der letzte Chip nicht am Bildschirmrand klebt. */}
          <li aria-hidden="true" className="w-space-16 shrink-0" />
        </ul>
        {hasMouse && canScroll.right ? (
          <IconButton
            variant="secondary"
            size="sm"
            className="mr-space-16 shrink-0 md:mr-space-32"
            label="Kategorien weiterblättern"
            icon={<Icon name="chevron-right" size="sm" />}
            onClick={() => scrollBy(1)}
          />
        ) : null}
      </nav>

      {open ? (
        <div className={`absolute inset-x-0 top-full z-overlay ${PAGE_CONTAINER}`}>
          <div
            id={menuId}
            role="region"
            aria-label="Alle Kategorien"
            className="grid max-h-[80vh] grid-cols-1 overflow-y-auto rounded-24 border border-border-subtle bg-bg-surface shadow-elevation-overlay md:grid-cols-[minmax(240px,1fr)_2fr]"
          >
            {/* Links: alle Kategorien untereinander (Montserrat, Pfeil rechts), die gewählte fett auf heller Fläche.
                Ein kurzes Verweilen (150 ms) oder der Fokus wählt die Vorschau rechts. */}
            <div className="flex flex-col gap-space-12 p-space-16 md:p-space-24">
              <p className="cdx-type-label-badge uppercase tracking-[0.08em] px-space-12 text-text-secondary">Alle Kategorien</p>
              <ul className="m-0 grid list-none grid-cols-2 content-start gap-space-4 p-0 md:grid-cols-1">
                {items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={rowClass(item.id === preview?.id)}
                      aria-current={item.id === activeId ? 'page' : undefined}
                      onMouseEnter={() => hoverPreview(item.id)}
                      onMouseLeave={cancelHover}
                      onFocus={() => setPreviewId(item.id)}
                      onClick={() => onSelect(item.id)}
                    >
                      <span className="min-w-0">{item.label}</span>
                      <Icon name="chevron-right" size="sm" className="shrink-0 text-icon-secondary" />
                    </button>
                  </li>
                ))}
              </ul>
              <button type="button" className={rowClass(false)} onClick={onSelectAll}>
                <span className="min-w-0">
                  {allLabel} <span className="tabular-nums text-text-secondary">({allCount})</span>
                </span>
                <Icon name="arrow-right" size="sm" className="shrink-0 text-icon-secondary" />
              </button>
            </div>

            {/* Rechts: gewählte Kategorie – Unterkategorien, Partner-Highlights (`kat-nav-banner` als Karten), beliebte Marken. */}
            {preview ? (
              <section
                aria-label={preview.label}
                className="flex min-w-0 flex-col gap-space-24 border-0 border-t border-solid border-divider-default bg-neutral-50 p-space-16 md:border-l md:border-t-0 md:p-space-32"
              >
                <div className="flex flex-wrap items-center justify-between gap-space-12">
                  <h2 className="cdx-type-heading-h2 text-text-primary">{preview.label}</h2>
                  <button type="button" className={`${linkClass} cdx-type-label-button-m`} onClick={() => onSelect(preview.id)}>
                    Alle Angebote in {preview.label}
                    <Icon name="arrow-right" size="sm" />
                  </button>
                </div>

                {preview.sub?.length ? (
                  <ul className="m-0 grid list-none grid-cols-1 gap-x-space-24 gap-y-space-12 p-0 sm:grid-cols-2 lg:grid-cols-3">
                    {preview.sub.map((entry) => (
                      <li key={entry.label}>
                        <button type="button" className={`${linkClass} cdx-type-body-medium text-left`} onClick={entry.onSelect}>
                          {entry.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}

                {preview.teasers?.length ? (
                  <div className="flex flex-col gap-space-12 border-0 border-t border-solid border-divider-default pt-space-24">
                    <div className="flex items-center justify-between gap-space-12">
                      <p className="cdx-type-label-badge uppercase tracking-[0.08em] text-text-secondary">Partner-Highlights in {preview.label}</p>
                      <p className="cdx-type-body-small text-text-secondary">Gesponsert</p>
                    </div>
                    <ul className="m-0 grid list-none grid-cols-2 gap-space-12 p-0 lg:grid-cols-4">
                      {preview.teasers.map((teaser) => (
                        <li key={teaser.id} className="flex">
                          <button
                            type="button"
                            onClick={teaser.onSelect}
                            className="flex w-full cursor-pointer flex-col gap-space-8 rounded-16 border border-solid border-border-subtle bg-bg-surface p-space-8 text-left hover:border-border-strong"
                          >
                            <span className="relative block w-full overflow-hidden rounded-8">
                              <img src={teaser.image} alt="" loading="lazy" className="block aspect-[8/5] w-full object-cover" />
                              <span className="absolute left-space-8 top-space-8 rounded-pill bg-neutral-900 px-space-8 py-[2px] cdx-type-label-badge text-text-inverse">
                                Anzeige
                              </span>
                            </span>
                            <span className="flex flex-col gap-space-4 px-space-4 pb-space-4">
                              <span className="cdx-type-heading-h4 text-text-primary">{teaser.brand}</span>
                              <span className="cdx-type-body-small text-text-secondary">{teaser.text}</span>
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {preview.top?.length ? (
                  <div className="flex flex-wrap items-center gap-space-8 border-0 border-t border-solid border-divider-default pt-space-16">
                    <p className="cdx-type-label-badge uppercase tracking-[0.08em] pr-space-8 text-text-secondary">Beliebte Marken</p>
                    {preview.top.map((entry) => (
                      <Chip key={entry.id} size="sm" onClick={entry.onSelect}>
                        {entry.label}
                      </Chip>
                    ))}
                  </div>
                ) : null}
              </section>
            ) : null}

            {/* Fuß über die ganze Breite: die übrigen Produkte nebeneinander, je mit großem Logo und Appendix. */}
            {products.length > 0 ? (
              <div className="flex flex-col gap-space-12 border-0 border-t border-solid border-divider-default p-space-16 md:col-span-2 md:px-space-32 md:py-space-24">
                <p className="cdx-type-label-badge uppercase tracking-[0.08em] text-text-secondary">Weitere Produkte</p>
                <ul className="m-0 grid list-none grid-cols-1 gap-space-12 p-0 sm:grid-cols-3">
                  {products.map((product) => (
                    <li key={product.id} className="flex">
                      <button
                        type="button"
                        onClick={product.onSelect}
                        className="flex w-full cursor-pointer flex-col items-start gap-space-8 rounded-16 border border-solid border-border-subtle bg-bg-surface p-space-16 text-left hover:border-border-strong"
                      >
                        {hasProductMark(product.id) ? (
                          <ProductLockup id={product.id} />
                        ) : (
                          <span className="cdx-type-heading-h3 text-text-primary">{product.label}</span>
                        )}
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
