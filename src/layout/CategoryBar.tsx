import { useEffect, useId, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Button, Chip, Icon, IconButton, KatNavBanner, Logo } from '@cb/ui';
import { useMediaQuery } from '../lib/useMediaQuery';

export interface CategoryBarItem {
  id: string;
  label: string;
  /** Anzahl der Angebote, steht im Mega-Menü unter dem Namen. */
  count: number;
  /** `kat-nav-banner` der Kategorie (höchstens vier), erscheinen im Mega-Menü. */
  teasers?: CategoryBarTeaser[];
  /** Beliebteste Angebote der Kategorie als Liste im Mega-Menü. */
  top?: { id: string; label: string; discount: string; onSelect: () => void }[];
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
    `flex w-full cursor-pointer items-center justify-between gap-space-8 rounded-8 border-0 px-space-12 py-space-8 text-left hover:bg-bg-hover ${
      highlighted ? 'bg-bg-hover' : 'bg-transparent'
    }`;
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

  const tileClass =
    'flex w-full cursor-pointer flex-col gap-space-4 rounded-16 border-0 bg-transparent p-space-12 text-left hover:bg-bg-hover';

  return (
    <div
      ref={rootRef}
      // Angedockt unter der Kopfzeile, auf der Seitenfläche – der Inhalt läuft darunter durch.
      // `before`: Seitenfläche hinter den runden Unterkanten der mobilen Kopfzeile, damit dort kein Inhalt durchscheint.
      className={`sticky z-[calc(var(--cdx-z-sticky)-1)] bg-bg-canvas before:absolute before:inset-x-0 before:bottom-full before:h-space-40 before:bg-bg-canvas before:content-[''] ${PAGE_CONTAINER} !pr-space-0`}
      style={{ top: stickyTop }}
    >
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
              <Chip size="md" icon={<span aria-hidden="true" className="inline-flex"><Logo signetOnly design="dark" height={16} /></span>} onClick={product.onSelect}>
                {product.label}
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
            className="max-h-[75vh] overflow-y-auto rounded-24 border border-border-subtle bg-bg-surface p-space-16 shadow-elevation-overlay sm:p-space-24"
          >
            <div className="grid grid-cols-1 gap-space-24 md:grid-cols-[220px_minmax(0,1fr)]">
              {/* Links: alle Kategorien untereinander. Von hier geht es waagerecht zu den Bannern – ohne
                  andere Kategorien zu überfahren; ein kurzes Verweilen (150 ms) wählt die Vorschau. */}
              <ul className="m-0 grid list-none grid-cols-2 content-start gap-space-4 p-0 md:grid-cols-1">
                <li>
                  <button type="button" className={rowClass(false)} onClick={onSelectAll}>
                    <span className="cdx-type-label-strong text-text-primary">{allLabel}</span>
                    <span className="cdx-type-body-small tabular-nums text-text-secondary">{allCount}</span>
                  </button>
                </li>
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
                      <span className="cdx-type-label-strong text-text-primary">{item.label}</span>
                      <span className="cdx-type-body-small tabular-nums text-text-secondary">{item.count}</span>
                    </button>
                  </li>
                ))}
              </ul>

              {/* Rechts: Kat-Nav-Banner (bis zu vier) und die beliebtesten Angebote der gewählten Kategorie. */}
              {preview ? (
                <section aria-label={preview.label} className="flex min-w-0 flex-col gap-space-16">
                  <div className="flex flex-wrap items-center justify-between gap-space-12">
                    <h2 className="cdx-type-heading-h2 text-text-primary">{preview.label}</h2>
                    <Button variant="secondary" size="sm" iconRight={<Icon name="arrow-right" size="sm" />} onClick={() => onSelect(preview.id)}>
                      Alle {preview.count} Angebote
                    </Button>
                  </div>
                  {preview.teasers?.length ? (
                    <ul className="m-0 grid list-none grid-cols-2 gap-space-12 p-0 sm:grid-cols-4">
                      {preview.teasers.map((teaser) => (
                        <li key={teaser.id}>
                          <KatNavBanner fluid imageSrc={teaser.image} imageAlt={teaser.alt} onClick={teaser.onSelect} />
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {preview.top?.length ? (
                    <div className="flex flex-col gap-space-4">
                      <h3 className="cdx-type-heading-h4 text-text-primary">Beliebteste Angebote in {preview.label}</h3>
                      <ul className="m-0 grid list-none grid-cols-1 gap-x-space-24 p-0 sm:grid-cols-2">
                        {preview.top.map((entry) => (
                          <li key={entry.id} className="border-0 border-b border-solid border-divider-default">
                            <button
                              type="button"
                              onClick={entry.onSelect}
                              className="flex w-full cursor-pointer items-center justify-between gap-space-12 border-0 bg-transparent px-space-0 py-space-8 text-left hover:underline"
                            >
                              <span className="cdx-type-body-medium min-w-0 truncate text-text-primary">{entry.label}</span>
                              <span className="cdx-type-meta-strong shrink-0 text-text-primary">{entry.discount}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </section>
              ) : null}
            </div>

            {products.length > 0 ? (
              <div className="mt-space-24 border-0 border-t border-solid border-divider-default pt-space-16">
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
