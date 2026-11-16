import { useEffect, useId, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  Button,
  Chip,
  Icon,
  IconButton,
  KatNavBanner,
  Logo,
  type LogoCompany,
} from "@cb/ui";
import { hasProductMark, ProductMark } from "../components/ProductMark";
import { useMediaQuery } from "../lib/useMediaQuery";

export interface CategoryBarItem {
  id: string;
  label: string;
  /** Anzahl der Angebote, steht im Mega-Menü unter dem Namen. */
  count: number;
  /** `kat-nav-banner` der Kategorie (höchstens vier), erscheinen im Mega-Menü. */
  teasers?: CategoryBarTeaser[];
  /** Beliebte Marken der Kategorie (Chips am Fuß des Mega-Menüs). */
  top?: { id: string; label: string; logo?: string; onSelect: () => void }[];
  /** Unterkategorien, sofern die Kategorie gegliedert ist. */
  sub?: { label: string; onSelect: () => void }[];
}

export interface CategoryBarTeaser {
  id: string;
  image: string;
  alt: string;
  onSelect: () => void;
}

export interface CategoryBarProduct {
  id: string;
  /** Logo-Lock-up des Produkts (`logo`, Achse company). */
  company: LogoCompany;
  label: string;
  description: string;
  onSelect: () => void;
}

/** Seitencontainer wie `PAGE_CONTAINER` in @cb/ui (dort nicht exportiert): bündig mit Navigation und Seitenraster. */
const PAGE_CONTAINER =
  "mx-auto w-full px-[max(16px,calc((100%-var(--cdx-layout-container-max))/2))] md:px-[max(32px,calc((100%-var(--cdx-layout-container-max))/2))]";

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
  const preview =
    items.find((item) => item.id === previewId) ??
    items.find((item) => item.id === activeId) ??
    items[0];
  const hoverTimer = useRef<number | undefined>(undefined);
  const cancelHover = () => window.clearTimeout(hoverTimer.current);
  const hoverPreview = (id: string) => {
    cancelHover();
    hoverTimer.current = window.setTimeout(() => setPreviewId(id), 60);
  };
  useEffect(() => cancelHover, []);
  useEffect(() => {
    if (!open) setPreviewId(null);
  }, [open]);
  // Flyout der Chip-Reihe (nur mit Maus): Überfahren eines Kategorie-Chips zeigt dessen Inhalt ohne die
  // Kategorieliste. Kurze Verzögerungen, damit der Weg vom Chip ins Flyout es nicht schließt.
  const [flyoutId, setFlyoutId] = useState<string | null>(null);
  const flyoutTimer = useRef<number | undefined>(undefined);
  const cancelFlyout = () => window.clearTimeout(flyoutTimer.current);
  const showFlyout = (id: string) => {
    cancelFlyout();
    flyoutTimer.current = window.setTimeout(
      () => setFlyoutId(id),
      flyoutId ? 60 : 150,
    );
  };
  const hideFlyout = () => {
    cancelFlyout();
    flyoutTimer.current = window.setTimeout(() => setFlyoutId(null), 200);
  };
  useEffect(() => cancelFlyout, []);
  const flyout = flyoutId
    ? items.find((item) => item.id === flyoutId)
    : undefined;
  const rowClass = (highlighted: boolean) =>
    `flex w-full cursor-pointer items-center justify-between gap-space-8 rounded-12 border-0 px-space-16 py-space-8 text-left cdx-type-label-button-l text-text-primary hover:bg-bg-hover ${
      highlighted ? "bg-neutral-100 font-extrabold" : "bg-transparent"
    }`;
  const linkClass =
    "inline-flex cursor-pointer items-center gap-space-4 border-0 bg-transparent p-space-0 text-text-primary hover:underline hover:underline-offset-4";
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLUListElement>(null);
  const menuId = useId();
  const location = useLocation();

  // Schließt bei Seitenwechsel, Escape und Klick außerhalb.
  useEffect(() => {
    setOpen(false);
    cancelFlyout();
    setFlyoutId(null);
  }, [location.pathname, location.search]);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  // Geräte mit Maus (Desktop) bekommen Pfeil-Knöpfe, sobald die Reihe nicht in die Breite passt; auf
  // Touch-Geräten (Smartphone, Tablet) wird gewischt. Erkannt wird das Eingabegerät, nicht die Breite.
  const hasMouse = useMediaQuery("(hover: hover) and (pointer: fine)");
  const [canScroll, setCanScroll] = useState({ left: false, right: false });
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const update = () =>
      setCanScroll({
        left: scroller.scrollLeft > 4,
        right:
          scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 4,
      });
    update();
    scroller.addEventListener("scroll", update, { passive: true });
    const resize = new ResizeObserver(update);
    resize.observe(scroller);
    return () => {
      scroller.removeEventListener("scroll", update);
      resize.disconnect();
    };
  }, [items.length, products.length]);
  const scrollBy = (direction: -1 | 1) => {
    const scroller = scrollerRef.current;
    scroller?.scrollBy({
      left: direction * Math.max(160, scroller.clientWidth * 0.7),
      behavior: "smooth",
    });
  };

  // Die aktive Kategorie rückt in den sichtbaren Bereich der Chip-Reihe.
  useEffect(() => {
    const scroller = scrollerRef.current;
    const chip = scroller?.querySelector<HTMLElement>("[data-active-chip]");
    if (!scroller || !chip) return;
    const offset =
      chip.getBoundingClientRect().left -
      scroller.getBoundingClientRect().left +
      scroller.scrollLeft;
    scroller.scrollLeft =
      offset - (scroller.clientWidth - chip.offsetWidth) / 2;
  }, [activeId]);

  // Inhalt zu einer Kategorie: Kat-Nav-Teaser, Unterkategorien, beliebte Marken. Steht rechts im Mega-Menü
  // und allein im Flyout, das beim Überfahren eines Kategorie-Chips aufgeht.
  const pane = (item: CategoryBarItem, className: string) => (
    <section
      aria-label={item.label}
      className={`flex min-w-0 flex-col gap-space-12 bg-neutral-50 p-space-16 md:px-space-32 md:py-space-12 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-space-12">
        <h2 className="cdx-type-heading-h2 text-text-primary">{item.label}</h2>
        <button
          type="button"
          className={`${linkClass} cdx-type-label-button-m`}
          onClick={() => onSelect(item.id)}
        >
          Alle Angebote in {item.label}
          <Icon name="arrow-right" size="sm" />
        </button>
      </div>

      {/* Kat-Nav-Teaser direkt unter Titel und „Alle Angebote": immer vier nebeneinander (mobil zwei pro Reihe). */}
      {item.teasers?.length ? (
        <ul className="m-0 grid list-none grid-cols-2 gap-space-12 p-0 lg:grid-cols-4">
          {item.teasers.map((teaser) => (
            <li key={teaser.id}>
              <KatNavBanner
                fluid
                imageSrc={teaser.image}
                imageAlt={teaser.alt}
                onClick={teaser.onSelect}
              />
            </li>
          ))}
        </ul>
      ) : null}

      {/* Unterkategorien spaltenweise in fester Reihenfolge; Hover und Fokus hinterlegen den Eintrag. */}
      {item.sub?.length ? (
        <ul className="-mx-space-12 m-0 list-none columns-1 gap-x-space-8 p-0 sm:columns-2 lg:columns-3">
          {item.sub.map((entry) => (
            <li key={entry.label} className="break-inside-avoid">
              <button
                type="button"
                onClick={entry.onSelect}
                className="w-full cursor-pointer rounded-8 border-0 bg-transparent px-space-12 py-space-8 text-left cdx-type-body-medium text-text-primary hover:bg-neutral-200 focus-visible:bg-neutral-200"
              >
                {entry.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {/* Beliebte Marken: die Markenlogos selbst über die ganze Breite (fünf pro Reihe, weitere darunter);
          ohne vorliegendes Logo der Name als Chip. */}
      {item.top?.length ? (
        <div className="flex flex-col gap-space-8">
          <p className="cdx-type-label-badge uppercase tracking-[0.08em] text-text-secondary">
            Beliebte Marken
          </p>
          <ul className="m-0 grid list-none grid-cols-3 gap-space-8 p-0 sm:grid-cols-5">
            {item.top.map((entry) => (
              <li key={entry.id}>
                {entry.logo ? (
                  <button
                    type="button"
                    onClick={entry.onSelect}
                    aria-label={entry.label}
                    className="flex h-space-64 w-full cursor-pointer items-center justify-center rounded-12 border border-solid border-border-subtle bg-bg-surface px-space-12 py-space-8 hover:border-border-strong"
                  >
                    <img
                      src={entry.logo}
                      alt=""
                      loading="lazy"
                      className="max-h-full max-w-full object-contain"
                    />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={entry.onSelect}
                    className="flex h-space-64 w-full cursor-pointer items-center justify-center rounded-12 border border-solid border-border-subtle bg-bg-surface px-space-12 py-space-8 text-center cdx-type-heading-h4 text-text-primary hover:border-border-strong"
                  >
                    {entry.label}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );

  return (
    <div
      ref={rootRef}
      // Angedockt unter der Kopfzeile, auf der Seitenfläche – der Inhalt läuft darunter durch.
      // `before`: Seitenfläche hinter den runden Unterkanten der mobilen Kopfzeile, damit dort kein Inhalt durchscheint.
      className={`sticky z-[calc(var(--cdx-z-sticky)-1)] bg-bg-canvas before:absolute before:inset-x-0 before:bottom-full before:h-space-40 before:bg-bg-canvas before:content-[''] ${PAGE_CONTAINER} !pr-space-0`}
      style={{ top: stickyTop }}
    >
      {/* Die Chip-Reihe läuft rechts bis an den Bildschirmrand und darüber hinaus (seitlich wischen). */}
      <nav
        aria-label="Kategorien"
        className="cb-category-chips flex items-center gap-space-12 py-space-12"
      >
        <Button
          size="md"
          className="shrink-0"
          iconLeft={<Icon name={open ? "close" : "menu"} size="md" />}
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => {
            cancelFlyout();
            setFlyoutId(null);
            setOpen((value) => !value);
          }}
        >
          Alle Kategorien
        </Button>
        <span
          aria-hidden="true"
          className="h-space-24 w-px shrink-0 bg-divider-default"
        />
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
              <li
                key={item.id}
                className="shrink-0"
                {...(selected ? { "data-active-chip": "" } : {})}
                {...(hasMouse
                  ? {
                      onMouseEnter: () => showFlyout(item.id),
                      onMouseLeave: hideFlyout,
                    }
                  : {})}
              >
                <Chip
                  size="md"
                  selected={selected}
                  aria-current={selected ? "page" : undefined}
                  onClick={() => onSelect(item.id)}
                >
                  {item.label}
                </Chip>
              </li>
            );
          })}
          {products.length > 0 ? (
            <li
              aria-hidden="true"
              className="flex shrink-0 items-center px-space-4"
            >
              <span className="h-space-24 w-px bg-divider-default" />
            </li>
          ) : null}
          {products.map((product) => (
            <li key={product.id} className="shrink-0">
              <Chip size="md" onClick={product.onSelect}>
                {hasProductMark(product.id) ? (
                  <ProductMark id={product.id} />
                ) : (
                  product.label
                )}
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

      {!open && flyout ? (
        <div
          className={`absolute inset-x-0 top-full z-overlay ${PAGE_CONTAINER}`}
        >
          <div
            data-category-flyout
            onMouseEnter={cancelFlyout}
            onMouseLeave={hideFlyout}
            className="max-h-[calc(100dvh-140px)] overflow-y-auto rounded-24 border border-solid border-border-subtle shadow-elevation-overlay"
          >
            {pane(flyout, "")}
          </div>
        </div>
      ) : null}

      {open ? (
        <div
          className={`absolute inset-x-0 top-full z-overlay ${PAGE_CONTAINER}`}
        >
          <div
            id={menuId}
            role="region"
            aria-label="Alle Kategorien"
            // Höhe: was unter Kopf- und Kategorie-Zeile frei ist – bei üblichen Fensterhöhen passt alles ohne Scrollen.
            className="grid max-h-[calc(100dvh-140px)] grid-cols-1 overflow-y-auto rounded-24 border border-border-subtle bg-bg-surface shadow-elevation-overlay md:grid-cols-[minmax(240px,1fr)_3fr]"
          >
            {/* Links: alle Kategorien untereinander (Montserrat, Pfeil rechts), die gewählte fett auf heller Fläche.
                Ein kurzes Verweilen (60 ms) oder der Fokus wählt die Vorschau rechts. */}
            <div className="flex flex-col gap-space-8 p-space-16 md:px-space-24 md:py-space-12">
              <ul className="m-0 grid list-none grid-cols-2 content-start gap-space-4 p-0 md:grid-cols-1 md:gap-space-0">
                {items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={rowClass(item.id === preview?.id)}
                      aria-current={item.id === activeId ? "page" : undefined}
                      onMouseEnter={() => hoverPreview(item.id)}
                      onMouseLeave={cancelHover}
                      onFocus={() => setPreviewId(item.id)}
                      onClick={() => onSelect(item.id)}
                    >
                      <span className="min-w-0">{item.label}</span>
                      <Icon
                        name="chevron-right"
                        size="sm"
                        className="shrink-0 text-icon-secondary"
                      />
                    </button>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className={rowClass(false)}
                onClick={onSelectAll}
              >
                <span className="min-w-0">
                  {allLabel}{" "}
                  <span className="tabular-nums text-text-secondary">
                    ({allCount})
                  </span>
                </span>
                <Icon
                  name="arrow-right"
                  size="sm"
                  className="shrink-0 text-icon-secondary"
                />
              </button>
            </div>

            {/* Rechts: gewählte Kategorie – Unterkategorien, Partner-Highlights (`kat-nav-banner` als Karten), beliebte Marken. */}
            {preview
              ? pane(
                  preview,
                  "border-0 border-t border-solid border-divider-default md:border-l md:border-t-0",
                )
              : null}

            {/* Fuß über die ganze Breite: die übrigen Produkte nebeneinander, je mit großem Logo und Appendix. */}
            {products.length > 0 ? (
              <div className="flex flex-col gap-space-8 border-0 border-t border-solid border-divider-default p-space-16 md:col-span-2 md:px-space-24 md:py-space-12">
                {/* Ohne Karten: Trennlinien zwischen den Produkten. Logo, kurze Erklärung und Hinweis – die ganze Fläche führt zur Produktseite. */}
                <ul className="m-0 grid list-none grid-cols-1 divide-y divide-divider-default p-0 md:grid-cols-3 md:divide-x md:divide-y-0">
                  {products.map((product) => (
                    <li key={product.id} className="flex">
                      <button
                        type="button"
                        onClick={product.onSelect}
                        className="group flex w-full cursor-pointer items-center gap-space-16 rounded-8 border-0 bg-transparent px-space-16 py-space-8 text-left hover:bg-bg-hover"
                      >
                        {/* Original-Logo des Produkts aus dem Logo-Set von @cb/ui. */}
                        <Logo
                          company={product.company}
                          design="dark"
                          height={32}
                        />
                        <span className="flex min-w-0 flex-col gap-space-4">
                          <span className="cdx-type-body-small text-text-secondary">
                            {product.description}
                          </span>
                          <span className="inline-flex items-center gap-space-4 cdx-type-label-button-m text-text-primary group-hover:underline group-hover:underline-offset-4">
                            Zur Produktseite
                            <Icon name="arrow-right" size="sm" />
                          </span>
                        </span>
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
