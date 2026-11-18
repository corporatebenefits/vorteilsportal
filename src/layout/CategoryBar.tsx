import { type MouseEvent as ReactMouseEvent, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "react-router-dom";
import {
  Button,
  Chip,
  Icon,
  IconButton,
  KatNavBanner,
  type LogoCompany,
} from "@cb/ui";
import { hasProductMark, ProductLockup, ProductMark } from "../components/ProductMark";
import { useMediaQuery } from "../lib/useMediaQuery";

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
      () => {
        setProductFly(null);
        setFlyoutId(id);
      },
      flyoutId ? 60 : 150,
    );
  };
  const hideFlyout = () => {
    cancelFlyout();
    flyoutTimer.current = window.setTimeout(() => setFlyoutId(null), 200);
  };
  useEffect(() => cancelFlyout, []);
  // Hover-Fenster eines Produkt-Chips: klein, unter dem Chip verankert (nicht über die ganze Breite).
  const [productFly, setProductFly] = useState<{
    id: string;
    left: number;
    top: number;
  } | null>(null);
  const showProduct = (id: string, chip: HTMLElement) => {
    cancelFlyout();
    const rect = chip.getBoundingClientRect();
    const width = 320;
    const left = Math.max(16, Math.min(rect.left, window.innerWidth - width - 16));
    flyoutTimer.current = window.setTimeout(
      () => {
        setFlyoutId(null);
        setProductFly({ id, left, top: rect.bottom + 12 });
      },
      flyoutId || productFly ? 60 : 150,
    );
  };
  const hideProduct = () => {
    cancelFlyout();
    flyoutTimer.current = window.setTimeout(() => setProductFly(null), 200);
  };
  const flyProduct = productFly
    ? products.find((product) => product.id === productFly.id)
    : undefined;
  const flyout = flyoutId
    ? items.find((item) => item.id === flyoutId)
    : undefined;
  const rowClass = (highlighted: boolean) =>
    `flex w-full cursor-pointer items-center justify-between gap-space-8 rounded-12 border-0 px-space-16 py-space-12 text-left cdx-type-label-button-l text-text-primary hover:bg-bg-hover ${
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
    setProductFly(null);
  }, [location.pathname, location.search]);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointer = (event: PointerEvent) => {
      // Das Menü liegt als Vollbild außerhalb der Zeile (Portal) – Klicks darin schließen es nicht.
      if ((event.target as Element).closest?.("[data-mega-menu]")) return;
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
  // Vollbild-Menü nur mobil (unter 760 px), dort zweistufig (ohne Hover) – erst die Kategorien, ein Tipp öffnet die Kategorie als
  // zweite Ebene mit „Zurück". `level` ist die geöffnete Kategorie der zweiten Ebene.
  const compactMenu = useMediaQuery("(max-width: 999px)");
  const [level, setLevel] = useState<string | null>(null);
  useEffect(() => {
    if (!open) {
      setLevel(null);
      return;
    }
    if (!compactMenu) return;
    // Solange das Vollbild-Menü offen ist, scrollt die Seite dahinter nicht.
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open, compactMenu]);
  const levelItem = level ? items.find((item) => item.id === level) : undefined;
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
  // Der Knopf „Alle Kategorien" erscheint nur, wenn die Chips (Kategorien und Produkte) nicht mehr nebeneinander in die
  // Content-Breite (höchstens 1400 px) passen. Gemessen wird die natürliche Breite der Chip-Reihe.
  const [chipsFit, setChipsFit] = useState(false);
  useEffect(() => {
    const root = rootRef.current;
    const scroller = scrollerRef.current;
    if (!root || !scroller) return;
    const update = () => {
      // Natürliche Breite der Reihe in der engen Ausführung (Innenabstand 10, Abstand 4) –
      // unabhängig davon, welche Ausführung gerade gezeigt wird.
      const chips = [...scroller.querySelectorAll<HTMLElement>("[data-category-chip] .cdx-chip")];
      if (chips.length === 0) return;
      const needed =
        chips.reduce((sum, chip) => {
          const style = getComputedStyle(chip);
          return sum + chip.getBoundingClientRect().width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) + 20;
        }, 0) +
        (chips.length - 1) * 4;
      const content = root.clientWidth - 2 * parseFloat(getComputedStyle(root).paddingLeft);
      setChipsFit(needed <= content);
    };
    update();
    const resize = new ResizeObserver(update);
    resize.observe(root);
    void document.fonts?.ready.then(update);
    return () => resize.disconnect();
  }, [items.length, products.length]);
  useEffect(() => {
    if (chipsFit) setOpen(false);
  }, [chipsFit]);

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
  // `roomy`: im Flyout der Chips ist mehr Platz – Listeneinträge dort höher (44 px) und mit Abstand zueinander.
  // Höchstens acht Unterkategorien pro Spalte: Mehr brechen in die zweite Spalte um, die beliebten Marken
  // beginnen dann erst darunter (zwei Spalten à drei). So bleibt die Höhe des Menüs in allen Kategorien gleich.
  const SUB_ROWS = 8;
  const pane = (item: CategoryBarItem, className: string, roomyFlyout = false) => {
    const subs = item.sub ?? [];
    const wraps = subs.length > SUB_ROWS;
    const roomy = roomyFlyout && !wraps;
    const brands = (item.top ?? []).slice(0, 8);
    // Mobil größere Tippfläche und Schrift (Zeile 48, 16 px).
    const entryClass = `w-full cursor-pointer rounded-8 border-0 bg-transparent px-space-12 text-left cdx-type-body-medium text-text-primary max-sm:min-h-[48px] max-sm:!text-[16px] max-sm:!leading-[22px] hover:bg-neutral-200 focus-visible:bg-neutral-200 ${
      roomy ? "py-space-12" : "py-space-8"
    }`;
    const titleClass =
      "cdx-type-heading-h3 border-0 border-b border-solid border-divider-default pb-space-12 text-text-primary";
    // Liste mit fester Zeilenzahl je Spalte; `columns` > 1 füllt spaltenweise von oben nach unten.
    const block = (
      title: string,
      entries: { key: string; label: string; onSelect: () => void }[],
      rows: number,
      columns: 1 | 2,
    ) =>
      entries.length ? (
        <div className="flex min-w-0 flex-col gap-space-12 max-lg:order-3">
          <p className={titleClass}>{title}</p>
          <ul
            className={`-mx-space-12 m-0 grid list-none auto-cols-fr grid-flow-col content-start gap-x-space-24 p-0 ${roomy ? "gap-y-space-4" : ""} ${columns === 2 ? "max-sm:!grid-flow-row max-sm:!grid-rows-none" : ""}`}
            style={{ gridTemplateRows: `repeat(${Math.min(rows, entries.length)}, auto)` }}
          >
            {entries.map((entry) => (
              <li key={entry.key} className="min-w-0">
                <button type="button" onClick={entry.onSelect} className={entryClass}>
                  {entry.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div />
      );
    const subEntries = subs.map((entry) => ({ key: entry.label, ...entry }));
    const brandEntries = brands.map((entry) => ({ key: entry.id, label: entry.label, onSelect: entry.onSelect }));
    return (
    <section
      aria-label={item.label}
      className={`flex min-w-0 flex-col gap-space-24 bg-neutral-50 p-space-16 md:p-space-32 ${className}`}
    >
      {/* Drei Spalten: links die Unterkategorien als Liste, daneben die beliebten Marken als Namensliste (ohne Logo;
          bei mehr als acht Unterkategorien erst unter diesen),
          rechts die vier Kat-Nav-Teaser als Block aus zwei mal zwei – ihre Überschrift steht auf einer Linie mit den
          Spaltenüberschriften daneben. */}
      <div className="grid grid-cols-1 gap-space-24 lg:grid-rows-[auto_1fr] sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,min(424px,46%))]">
        {/* Kopf: Kategoriename, direkt daneben der Verweis auf alle Angebote. */}
        <div className="flex flex-wrap items-baseline gap-x-space-32 gap-y-space-4 max-lg:order-1 sm:col-span-2 lg:col-span-3">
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
        {wraps ? (
          <div className="flex min-w-0 flex-col gap-space-24 max-lg:order-3 sm:col-span-2">
            {block("Unterkategorien", subEntries, SUB_ROWS, 2)}
            {block("Beliebte Marken", brandEntries.slice(0, 6), 3, 2)}
          </div>
        ) : (
          <>
            {block("Unterkategorien", subEntries, SUB_ROWS, 1)}
            {block("Beliebte Marken", brandEntries, SUB_ROWS, 1)}
          </>
        )}
        {item.teasers?.length ? (
          // Auf dem Tablet (760–1099) stehen die vier Kat-Nav-Teaser klein in einer Reihe statt groß zu zweit – wie mobil direkt
          // unter Kategoriename und „Alle Angebote", vor den Unterkategorien.
          // Mobil stehen die Kat-Nav-Teaser in einer Reihe direkt unter Kategoriename und „Alle Angebote" (seitlich
          // wischen, der nächste im Anschnitt); die Unterkategorien folgen darunter.
          <div className="flex min-w-0 flex-col gap-space-12 max-lg:order-2 sm:col-span-2 lg:col-span-1 lg:col-start-3 lg:row-start-2">
          {/* Kleine Überschrift über den Kat-Nav-Teasern, in der Form der Spaltenüberschriften daneben. */}
          <p className={titleClass}>Angebote des Monats in {item.label}</p>
          <ul className="m-0 grid list-none grid-cols-2 content-start gap-space-12 p-0 sm:max-lg:grid-cols-4 max-sm:-mx-space-16 max-sm:flex max-sm:overflow-x-auto max-sm:px-space-16 max-sm:[scrollbar-width:none] max-sm:[&::-webkit-scrollbar]:hidden">
            {item.teasers.map((teaser) => (
              <li key={teaser.id} className="max-sm:w-[30%] max-sm:shrink-0">
                <KatNavBanner
                  fluid
                  imageSrc={teaser.image}
                  imageAlt={teaser.alt}
                  onClick={teaser.onSelect}
                />
              </li>
            ))}
          </ul>
          </div>
        ) : null}
      </div>
    </section>
    );
  };

  return (
    <div
      ref={rootRef}
      // Angedockt unter der Kopfzeile – der Inhalt läuft darunter durch. Desktop: weiße Fläche wie die Kopfzeile,
      // oben eine dezente Trennlinie über die Content-Breite (`after`). Mobil und Tablet: Seitenfläche.
      // `before`: Seitenfläche hinter den runden Unterkanten der mobilen Kopfzeile, damit dort kein Inhalt durchscheint.
      className={`cb-category-row sticky z-[calc(var(--cdx-z-sticky)-1)] bg-bg-canvas before:absolute before:inset-x-0 before:bottom-full before:h-space-40 before:bg-bg-canvas before:content-[''] md:bg-bg-surface md:before:bg-bg-surface md:after:absolute md:after:inset-x-[max(32px,calc((100%-var(--cdx-layout-container-max))/2))] md:after:top-0 md:after:h-px md:after:bg-neutral-100 md:after:content-[''] ${PAGE_CONTAINER} ${chipsFit ? "" : "!pr-space-0"}`}
      style={{ top: stickyTop }}
    >
      {/* Die Chip-Reihe läuft rechts bis an den Bildschirmrand und darüber hinaus (seitlich wischen). */}
      <nav
        aria-label="Kategorien"
        {...(chipsFit ? { "data-fit": "" } : {})}
        {...(chipsFit && items.length < 8 ? { "data-few": "" } : {})}
        className="cb-category-chips flex items-center gap-space-12 py-space-12"
      >
        {chipsFit ? null : (
          <>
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
          </>
        )}
        {hasMouse && !chipsFit && canScroll.left ? (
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
          className="m-0 flex min-w-0 flex-1 list-none gap-space-12 overflow-x-auto p-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((item) => {
            const selected = item.id === activeId;
            return (
              <li
                key={item.id}
                data-category-chip
                className="shrink-0"
                {...(selected ? { "data-active-chip": "" } : {})}
                // Solange das Dropdown dieser Kategorie offen ist (auch wenn die Maus schon im Dropdown steht), bleibt
                // der Chip hervorgehoben.
                {...(!open && flyout?.id === item.id ? { "data-flyout-chip": "" } : {})}
                {...(hasMouse && !compactMenu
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
                  // Ohne Hover (mobil und Touch): Der Tipp auf einen Chip öffnet zuerst die Kategorie mit ihren
                  // Unterkategorien – mobil als zweite Ebene im Vollbild, auf dem Tablet im Menü darunter. Von dort führt
                  // „Alle Angebote in …" oder eine Unterkategorie weiter (ein Tipp mehr). Mit Maus bleibt es beim Flyout
                  // beim Überfahren und dem direkten Klick zur Kategorie.
                  onClick={() => {
                    // Unter 1000 px (Tablet und Smartphone) gibt es weder Hover-Flyout noch Menü am Chip: Der Chip führt
                    // direkt zur Kategorie, das Vollbild-Menü öffnet ausschließlich „Alle Kategorien".
                    if (compactMenu) {
                      onSelect(item.id);
                    } else if (!hasMouse) {
                      setPreviewId(item.id);
                      setOpen(true);
                    } else {
                      onSelect(item.id);
                    }
                  }}
                >
                  {item.label}
                </Chip>
              </li>
            );
          })}
          {products.map((product) => (
            <li
              key={product.id}
              data-category-chip
              data-product-chip
              className="shrink-0"
              {...(hasMouse && !compactMenu
                ? {
                    onMouseEnter: (event: ReactMouseEvent<HTMLLIElement>) =>
                      showProduct(product.id, event.currentTarget),
                    onMouseLeave: hideProduct,
                  }
                : {})}
            >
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
          {chipsFit ? null : <li aria-hidden="true" className="w-space-16 shrink-0" />}
        </ul>
        {hasMouse && !chipsFit && canScroll.right ? (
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

      {!open && productFly && flyProduct ? (
        <div
          data-product-flyout
          onMouseEnter={cancelFlyout}
          onMouseLeave={hideProduct}
          className="fixed z-overlay w-[320px] rounded-24 border border-solid border-border-subtle bg-bg-surface p-space-8 shadow-elevation-overlay"
          style={{ left: productFly.left, top: productFly.top }}
        >
          <button
            type="button"
            onClick={flyProduct.onSelect}
            className="group flex w-full cursor-pointer flex-col items-start gap-space-12 rounded-16 border-0 bg-transparent p-space-16 text-left hover:bg-bg-hover"
          >
            <ProductLockup id={flyProduct.id} company={flyProduct.company} height={40} />
            <span className="cdx-type-body-small text-text-secondary">
              {flyProduct.description}
            </span>
            <span className="inline-flex items-center gap-space-4 self-end cdx-type-label-button-m text-text-primary group-hover:underline group-hover:underline-offset-4">
              Zur Produktseite
              <Icon name="arrow-right" size="sm" />
            </span>
          </button>
        </div>
      ) : null}

      {!open && flyout ? (
        <div
          // Verlängerung der Navigation: weiße Fläche über die ganze Breite, bündig unter der Kategorie-Zeile, ohne eigene
          // Karte (kein Radius, kein Rahmen) – nur unten ein Schatten.
          className={`cb-mega absolute inset-x-0 top-full z-overlay border-0 border-t border-solid border-neutral-100 bg-bg-surface shadow-[0_28px_32px_-20px_rgba(15,15,20,0.28)] ${PAGE_CONTAINER}`}
        >
          <div
            data-category-flyout
            onMouseEnter={cancelFlyout}
            onMouseLeave={hideFlyout}
            className="max-h-[calc(100dvh-140px)] overflow-y-auto"
          >
            {pane(flyout, "!bg-bg-surface !px-space-0", true)}
          </div>
        </div>
      ) : null}

      {open && compactMenu
        ? createPortal(
            // Mega-Menü im Vollbild über dem ganzen Viewport: Kopf mit Titel und Schließen, darunter der Inhalt.
            <div
              data-mega-menu
              id={menuId}
              role="dialog"
              aria-modal="true"
              aria-label="Alle Kategorien"
              className="fixed inset-0 z-overlay flex flex-col bg-bg-surface text-text-primary"
            >
              <div className={`flex h-[72px] shrink-0 items-center justify-between gap-space-12 border-0 border-b border-solid border-divider-default ${PAGE_CONTAINER}`}>
                {levelItem ? (
                  <Button variant="tertiary" size="md" iconLeft={<Icon name="arrow-left" size="md" />} onClick={() => setLevel(null)}>
                    Alle Kategorien
                  </Button>
                ) : (
                  <p className="m-0 cdx-type-heading-h2">Alle Kategorien</p>
                )}
                <IconButton variant="secondary" size="md" label="Menü schließen" icon={<Icon name="close" size="md" />} onClick={() => setOpen(false)} />
              </div>
                {/* Dezente Scrollbar: 4 px schmal, helles Grau, ohne Spur. */}
                <div className={`cb-thin-scroll min-h-0 flex-1 overflow-y-auto ${levelItem ? "bg-neutral-100" : ""}`}>
                  {levelItem ? (
                    // Zweite Ebene: die gewählte Kategorie mit Unterkategorien, Marken und Highlights.
                    // Die Fläche unter der weißen Kopfzeile ist durchgehend etwas dunkler (`neutral/100`) und reicht bis zum unteren Rand.
                    pane(levelItem, "min-h-full !bg-neutral-100")
                  ) : (
                    <>
            {/* Mobil: Die Kategorien stehen groß im Vordergrund (Montserrat 20, Zeile 60, Trennlinien); die Produkte
                darunter in denselben Zeilen. */}
            <div className="flex flex-col px-space-16 pb-space-16 pt-space-8">
              <ul className="m-0 flex list-none flex-col p-0">
                {items.map((item) => (
                  <li key={item.id} className="border-0 border-b border-solid border-divider-default">
                    <button
                      type="button"
                      className="flex h-[60px] w-full cursor-pointer items-center justify-between gap-space-12 border-0 bg-transparent px-space-4 text-left font-headline text-[20px] font-bold leading-[24px] text-text-primary active:bg-bg-hover"
                      aria-current={item.id === activeId ? "page" : undefined}
                      onClick={() => setLevel(item.id)}
                    >
                      <span className="min-w-0">{item.label}</span>
                      <Icon name="chevron-right" size="md" className="shrink-0 text-icon-primary" />
                    </button>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="flex h-[60px] w-full cursor-pointer items-center justify-between gap-space-12 border-0 bg-transparent px-space-4 text-left cdx-type-label-button-l text-text-primary active:bg-bg-hover"
                onClick={onSelectAll}
              >
                <span className="min-w-0">
                  {allLabel} <span className="tabular-nums text-text-secondary">({allCount})</span>
                </span>
                <Icon name="arrow-right" size="md" className="shrink-0 text-icon-primary" />
              </button>
            </div>

            {products.length > 0 ? (
              // Die Produkte stehen wie die Kategorien: gleiche Zeile (60 hoch, Montserrat 20 fett, Trennlinie), unter
              // einer kleinen Überschrift; der Pfeil nach rechts zeigt den Wechsel in ein anderes Produkt.
              <div className="flex flex-col px-space-16 pb-space-24 pt-space-8">
                <p className="m-0 px-space-4 pb-space-4 cdx-type-meta-strong text-text-secondary">Weitere Produkte</p>
                <ul className="m-0 flex list-none flex-col p-0">
                  {products.map((product) => (
                    <li key={product.id} className="border-0 border-b border-solid border-divider-default">
                      <button
                        type="button"
                        onClick={product.onSelect}
                        className="flex h-[60px] w-full cursor-pointer items-center justify-between gap-space-12 border-0 bg-transparent px-space-4 text-left font-headline text-[20px] font-bold leading-[24px] text-text-primary active:bg-bg-hover"
                      >
                        {/* Wie das Logo: cb-Signet vorangestellt, der Produktname in Versalien und in der Produktfarbe. */}
                        {hasProductMark(product.id) ? (
                          <span className="inline-flex min-w-0 [&_.cb-produkt-appendix]:!text-[18px] [&_.cb-produkt-appendix]:!leading-[24px]">
                            <ProductMark id={product.id} height={24} />
                          </span>
                        ) : (
                          <span className="min-w-0">{product.label}</span>
                        )}
                        <Icon name="arrow-right" size="md" className="shrink-0 text-icon-primary" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
                    </>
                  )}
                </div>
            </div>,
            document.body,
          )
        : null}
      {/* Tablet und Desktop: Menü als Fläche unter der Kategorie-Zeile (kein Vollbild). */}
      {open && !compactMenu ? (
        <div
          // Verlängerung der Navigation: weiße Fläche über die ganze Breite, bündig unter der Kategorie-Zeile, ohne eigene
          // Karte (kein Radius, kein Rahmen) – nur unten ein Schatten.
          className={`cb-mega absolute inset-x-0 top-full z-overlay border-0 border-t border-solid border-neutral-100 bg-bg-surface shadow-[0_28px_32px_-20px_rgba(15,15,20,0.28)] ${PAGE_CONTAINER}`}
        >
          <div
            id={menuId}
            role="region"
            aria-label="Alle Kategorien"
            // Höhe: was unter Kopf- und Kategorie-Zeile frei ist – bei üblichen Fensterhöhen passt alles ohne Scrollen.
            className="grid max-h-[calc(100dvh-140px)] grid-cols-1 overflow-y-auto bg-bg-surface md:grid-cols-[minmax(240px,1fr)_3fr]"
          >
            {/* Links: alle Kategorien untereinander (Montserrat, Pfeil rechts), die gewählte fett auf heller Fläche.
                Ein kurzes Verweilen (60 ms) oder der Fokus wählt die Vorschau rechts. */}
            <div className="flex flex-col gap-space-8 p-space-16 md:p-space-24">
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
                      // Touch: Der erste Tipp wählt die Vorschau, der zweite öffnet die Kategorie.
                      onClick={() => (!hasMouse && preview?.id !== item.id ? setPreviewId(item.id) : onSelect(item.id))}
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

            {/* Fuß über die ganze Breite: die übrigen Produkte nebeneinander, ohne Karten und Trennlinien. Je Produkt
                oben das Original-Logo, darunter die Erklärung, unten rechts der Hinweis – die ganze Fläche führt zur Produktseite. */}
            {products.length > 0 ? (
              <div className="border-0 border-t border-solid border-divider-default p-space-16 md:col-span-2 md:px-space-24 md:py-space-16">
                <ul className="m-0 grid list-none grid-cols-1 gap-space-8 p-0 md:grid-cols-3 md:gap-space-24">
                  {products.map((product) => (
                    <li key={product.id} className="flex">
                      <button
                        type="button"
                        onClick={product.onSelect}
                        className="group flex w-full cursor-pointer flex-col items-start gap-space-12 rounded-12 border-0 bg-transparent px-space-16 py-space-12 text-left hover:bg-bg-hover"
                      >
                        <ProductLockup id={product.id} company={product.company} height={40} />
                        <span className="cdx-type-body-small text-text-secondary">
                          {product.description}
                        </span>
                        <span className="mt-auto inline-flex items-center gap-space-4 self-end cdx-type-label-button-m text-text-primary group-hover:underline group-hover:underline-offset-4">
                          Zur Produktseite
                          <Icon name="arrow-right" size="sm" />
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
