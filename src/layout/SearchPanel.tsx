import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { Icon } from "@cb/ui";
import type { Offer } from "../data/offers";
import { searchSuggest, type CategoryHit } from "../lib/searchSuggest";

const PANEL_ID = "cb-search-panel";
const MAX_WIDTH = 480;

interface SearchPanelProps {
  /** Kopfzeile – darin liegt das Suchfeld (Desktop- oder kompakte Variante). */
  header: HTMLElement | null;
  query: string;
  scope: Offer[];
  onOffer: (offer: Offer) => void;
  onCategory: (hit: CategoryHit) => void;
  onShowAll: (query: string) => void;
  onOpenChange?: (open: boolean) => void;
}

/** Logo-Fläche eines Angebots: Logo eingepasst, sonst das Bannerbild beschnitten. */
function OfferThumb({ offer }: { offer: Offer }) {
  return (
    <span className="flex h-[48px] w-[80px] shrink-0 items-center justify-center overflow-hidden rounded-8 border border-border-subtle bg-neutral-0">
      {offer.logo ? (
        <img
          src={offer.logo}
          alt=""
          className="max-h-[70%] max-w-[80%] object-contain"
        />
      ) : offer.image ? (
        <img src={offer.image} alt="" className="h-full w-full object-cover" />
      ) : null}
    </span>
  );
}

const rowClass =
  "cb-sugg flex w-full items-center gap-space-12 rounded-12 px-space-12 py-space-8 text-left text-text-primary outline-none transition-colors hover:bg-bg-hover focus-visible:bg-bg-hover focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-focus";

/**
 * Suchvorschläge der Kopfzeile: einfache Zeilen untereinander, etwas größer als die Liste der Bibliothek – die Marke
 * zuerst, dann passende bzw. ähnlich klingende Angebote, danach Kategorien und Unterkategorien. Die Box hängt 8 px unter
 * dem Suchfeld, mittig zu ihm, bis 480 breit (16 zum Fensterrand).
 */
export function SearchPanel({
  header,
  query,
  scope,
  onOffer,
  onCategory,
  onShowAll,
  onOpenChange,
}: SearchPanelProps) {
  const [anchor, setAnchor] = useState<HTMLInputElement | null>(null);
  const [active, setActive] = useState(false);
  const [rect, setRect] = useState<{
    top: number;
    left: number;
    width: number;
    maxHeight: number;
    mobile: boolean;
  } | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const result = useMemo(() => searchSuggest(query, scope), [query, scope]);
  const trimmed = query.trim();
  const open = active && trimmed.length >= 2 && Boolean(anchor);

  useEffect(() => onOpenChange?.(open), [open, onOpenChange]);

  // Fokus im Suchfeld der Kopfzeile öffnet die Box; Fokus oder Klick außerhalb (Feld und Box) schließt sie.
  useEffect(() => {
    if (!header) return;
    const isField = (node: EventTarget | null): node is HTMLInputElement =>
      node instanceof HTMLInputElement &&
      header.contains(node) &&
      Boolean(node.closest(".rounded-pill"));
    const inside = (node: EventTarget | null) =>
      node instanceof Node &&
      (panelRef.current?.contains(node) ||
        anchor?.closest(".rounded-pill")?.contains(node));
    const onFocusIn = (event: FocusEvent) => {
      if (isField(event.target)) {
        setAnchor(event.target);
        setActive(true);
      } else if (!inside(event.target)) setActive(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!inside(event.target) && !isField(event.target)) setActive(false);
    };
    const onInput = (event: Event) => {
      if (isField(event.target)) {
        setAnchor(event.target);
        setActive(true);
      }
    };
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("input", onInput, true);
    return () => {
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("input", onInput, true);
    };
  }, [header, anchor]);

  // Pfeil nach unten im Feld springt in die Box, Escape schließt sie.
  useEffect(() => {
    if (!anchor) return;
    anchor.setAttribute("aria-controls", PANEL_ID);
    anchor.setAttribute("aria-expanded", String(open));
    const onKey = (event: KeyboardEvent) => {
      if (!open) return;
      if (event.key === "ArrowDown") {
        const first = panelRef.current?.querySelector<HTMLElement>(".cb-sugg");
        if (first) {
          event.preventDefault();
          first.focus();
        }
      } else if (event.key === "Escape") setActive(false);
    };
    anchor.addEventListener("keydown", onKey);
    return () => anchor.removeEventListener("keydown", onKey);
  }, [anchor, open]);

  // Lage: unter dem Feld, mittig zu ihm, im Fenster gehalten; folgt Scrollen (angedockte Kopfzeile) und Größenänderung.
  useLayoutEffect(() => {
    if (!open || !anchor) return;
    const pill = anchor.closest<HTMLElement>(".rounded-pill") ?? anchor;
    const place = () => {
      const box = pill.getBoundingClientRect();
      const vw = document.documentElement.clientWidth;
      // Unterkante des sichtbaren Bereichs – mobil endet er über der eingeblendeten Tastatur (visualViewport).
      const viewport = window.visualViewport;
      const bottom = viewport
        ? viewport.offsetTop + viewport.height
        : window.innerHeight;
      // Mobil (unter 760): Vollbild unter dem Suchfeld, ohne Rand, bis zur Tastatur bzw. zum unteren Rand; scrollt bei vielen Treffern.
      if (vw < 760) {
        const top = box.bottom + 12;
        setRect({
          top,
          left: 0,
          width: vw,
          maxHeight: Math.max(120, bottom - top),
          mobile: true,
        });
        return;
      }
      const width = Math.min(MAX_WIDTH, vw - 32);
      const left = Math.max(
        16,
        Math.min(box.left + box.width / 2 - width / 2, vw - 16 - width),
      );
      const top = box.bottom + 8;
      setRect({
        top,
        left,
        width,
        maxHeight: bottom - top - 16,
        mobile: false,
      });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, { passive: true });
    window.visualViewport?.addEventListener("resize", place);
    window.visualViewport?.addEventListener("scroll", place);
    const timer = window.setInterval(place, 250);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place);
      window.visualViewport?.removeEventListener("resize", place);
      window.visualViewport?.removeEventListener("scroll", place);
      window.clearInterval(timer);
    };
  }, [open, anchor]);

  // Mobil: Die Seite dahinter scrollt nicht mit, solange die Vorschläge offen sind.
  const mobileOpen = open && Boolean(rect?.mobile);
  useEffect(() => {
    if (!mobileOpen) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [mobileOpen]);

  if (!open || !rect) return null;

  const close = () => {
    setActive(false);
    anchor?.blur();
  };
  const pick = (run: () => void) => () => {
    close();
    run();
  };
  // Pfeiltasten innerhalb der Box; über den Anfang hinaus zurück ins Feld.
  const onPanelKey = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(
      panelRef.current?.querySelectorAll<HTMLElement>(".cb-sugg") ?? [],
    );
    const index = items.indexOf(document.activeElement as HTMLElement);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const next = index + (event.key === "ArrowDown" ? 1 : -1);
      if (next < 0) anchor?.focus();
      else items[Math.min(next, items.length - 1)]?.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      anchor?.focus();
      setActive(false);
    }
  };

  // Eine Liste, einfache Zeilen untereinander: Angebote (Marke zuerst, dann ähnliche), danach Kategorien und Unterkategorien.
  const { top, more, related, categoryHits, categoryFirst } = result;
  const offerItems = [top, ...more, ...related]
    .filter((offer): offer is Offer => Boolean(offer))
    .slice(0, 6);
  const categoryItems = categoryHits.slice(0, offerItems.length ? 3 : 6);

  const offerRows = offerItems.map((offer) => (
    <li key={offer.id}>
      <button
        type="button"
        className={rowClass}
        onClick={pick(() => onOffer(offer))}
      >
        <OfferThumb offer={offer} />
        <span className="flex min-w-0 flex-col">
          <span className="cdx-type-heading-h4 truncate">{offer.brand}</span>
          {offer.discountText ? (
            <span className="cdx-type-body-small truncate text-text-secondary">
              {offer.discountText}
            </span>
          ) : null}
        </span>
      </button>
    </li>
  ));
  const categoryRows = categoryItems.map((hit) => (
    <li key={hit.key}>
      <button
        type="button"
        className={rowClass}
        onClick={pick(() => onCategory(hit))}
      >
        <span className="flex h-[48px] w-[80px] shrink-0 items-center justify-center rounded-8 bg-bg-canvas">
          <Icon name="categories/outline" size={20} />
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="cdx-type-heading-h4 truncate">{hit.label}</span>
          <span className="cdx-type-body-small truncate text-text-secondary">
            {hit.sub ? `Kategorie in ${hit.categoryLabel}` : "Kategorie"}
          </span>
        </span>
      </button>
    </li>
  ));

  return createPortal(
    <>
      {/* Mobil: deckende Fläche über der ganzen Seite (unter der Kopfzeile mit dem Suchfeld) – der Hintergrund ist nicht sichtbar. */}
      {rect.mobile ? (
        <div
          aria-hidden
          className="cb-search-backdrop fixed inset-0 z-[19] bg-bg-surface"
        />
      ) : null}
      {/* Pfeiltasten und Escape gelten für die Einträge darin (Buttons); die Box selbst nimmt keinen Fokus. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <div
        ref={panelRef}
        id={PANEL_ID}
        role="region"
        aria-label={`Vorschläge zu „${trimmed}“`}
        onKeyDown={onPanelKey}
        onMouseDown={(event) => {
          // Klicks in der Box nehmen dem Feld den Fokus nicht weg (außer auf die Einträge selbst).
          if (!(event.target as HTMLElement).closest(".cb-sugg"))
            event.preventDefault();
        }}
        className={`cb-search-panel fixed z-[60] flex flex-col overflow-hidden bg-bg-surface text-text-primary ${
          rect.mobile
            ? ""
            : "rounded-16 border border-border-subtle shadow-[0_24px_48px_-12px_rgba(15,15,20,0.35)]"
        }`}
        style={
          rect.mobile
            ? {
                top: rect.top,
                left: 0,
                width: rect.width,
                height: rect.maxHeight,
              }
            : {
                top: rect.top,
                left: rect.left,
                width: rect.width,
                maxHeight: rect.maxHeight,
              }
        }
      >
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-space-8">
          {offerRows.length || categoryRows.length ? (
            <ul className="flex flex-col gap-space-4">
              {categoryFirst
                ? [...categoryRows, ...offerRows]
                : [...offerRows, ...categoryRows]}
            </ul>
          ) : (
            <p className="cdx-type-body-medium px-space-12 py-space-12 text-text-secondary">
              Keine Marke zu „{trimmed}“ gefunden.
            </p>
          )}
        </div>
        <button
          type="button"
          className="cb-sugg flex items-center justify-between gap-space-12 border-t border-border-subtle px-space-20 py-space-16 text-left outline-none hover:bg-bg-hover focus-visible:bg-bg-hover"
          onClick={pick(() => onShowAll(trimmed))}
        >
          <span className="cdx-type-label-strong">
            Alle Treffer für „{trimmed}“ anzeigen
          </span>
          <span className="cdx-type-body-small flex items-center gap-space-8 text-text-secondary">
            Enter <Icon name="arrow-right" size={16} />
          </span>
        </button>
      </div>
    </>,
    document.body,
  );
}
