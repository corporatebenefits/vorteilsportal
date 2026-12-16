import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '@cb/ui';
import type { Offer } from '../data/offers';
import { searchSuggest, type CategoryHit } from '../lib/searchSuggest';

const PANEL_ID = 'cb-search-panel';
const MAX_WIDTH = 800;

interface SearchPanelProps {
  /** Kopfzeile – darin liegt das Suchfeld (Desktop- oder kompakte Variante). */
  header: HTMLElement | null;
  query: string;
  onQueryChange: (value: string) => void;
  scope: Offer[];
  onOffer: (offer: Offer) => void;
  onCategory: (hit: CategoryHit) => void;
  onShowAll: (query: string) => void;
  onOpenChange?: (open: boolean) => void;
}

/** Logo-Fläche eines Angebots: Logo eingepasst, sonst das Bannerbild beschnitten. */
function OfferThumb({ offer, size }: { offer: Offer; size: 'lg' | 'sm' }) {
  const box = size === 'lg' ? 'h-[72px] w-[112px] rounded-12' : 'h-[40px] w-[64px] rounded-8';
  return (
    <span className={`${box} flex shrink-0 items-center justify-center overflow-hidden border border-border-subtle bg-neutral-0`}>
      {offer.logo ? (
        <img src={offer.logo} alt="" className="max-h-[70%] max-w-[80%] object-contain" />
      ) : offer.image ? (
        <img src={offer.image} alt="" className="h-full w-full object-cover" />
      ) : null}
    </span>
  );
}

function Section({ title, children, className = '' }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={`flex flex-col gap-space-8 ${className}`}>
      <h3 className="cdx-type-heading-h4 px-space-8 text-text-secondary">{title}</h3>
      {children}
    </section>
  );
}

const rowClass =
  'cb-sugg flex w-full items-center gap-space-12 rounded-12 p-space-8 text-left text-text-primary outline-none transition-colors hover:bg-bg-hover focus-visible:bg-bg-hover focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-focus';

/**
 * Suchvorschläge der Kopfzeile – größer als die Liste der Bibliothek: Top-Treffer der Marke mit Angebot, weitere
 * passende bzw. ähnlich klingende Angebote, Passendes aus derselben Unterkategorie, alternative Suchbegriffe sowie
 * Kategorien und Unterkategorien. Die Box hängt 8 px unter dem Suchfeld, bis 800 breit (16 zum Fensterrand).
 */
export function SearchPanel({ header, query, onQueryChange, scope, onOffer, onCategory, onShowAll, onOpenChange }: SearchPanelProps) {
  const [anchor, setAnchor] = useState<HTMLInputElement | null>(null);
  const [active, setActive] = useState(false);
  const [rect, setRect] = useState<{ top: number; left: number; width: number; maxHeight: number } | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const result = useMemo(() => searchSuggest(query, scope), [query, scope]);
  const trimmed = query.trim();
  const open = active && trimmed.length >= 2 && Boolean(anchor);

  useEffect(() => onOpenChange?.(open), [open, onOpenChange]);

  // Fokus im Suchfeld der Kopfzeile öffnet die Box; Fokus oder Klick außerhalb (Feld und Box) schließt sie.
  useEffect(() => {
    if (!header) return;
    const isField = (node: EventTarget | null): node is HTMLInputElement =>
      node instanceof HTMLInputElement && header.contains(node) && Boolean(node.closest('.rounded-pill'));
    const inside = (node: EventTarget | null) =>
      node instanceof Node && (panelRef.current?.contains(node) || anchor?.closest('.rounded-pill')?.contains(node));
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
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('input', onInput, true);
    return () => {
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('input', onInput, true);
    };
  }, [header, anchor]);

  // Pfeil nach unten im Feld springt in die Box, Escape schließt sie.
  useEffect(() => {
    if (!anchor) return;
    anchor.setAttribute('aria-controls', PANEL_ID);
    anchor.setAttribute('aria-expanded', String(open));
    const onKey = (event: KeyboardEvent) => {
      if (!open) return;
      if (event.key === 'ArrowDown') {
        const first = panelRef.current?.querySelector<HTMLElement>('.cb-sugg');
        if (first) {
          event.preventDefault();
          first.focus();
        }
      } else if (event.key === 'Escape') setActive(false);
    };
    anchor.addEventListener('keydown', onKey);
    return () => anchor.removeEventListener('keydown', onKey);
  }, [anchor, open]);

  // Lage: unter dem Feld, mittig zu ihm, im Fenster gehalten; folgt Scrollen (angedockte Kopfzeile) und Größenänderung.
  useLayoutEffect(() => {
    if (!open || !anchor) return;
    const pill = anchor.closest<HTMLElement>('.rounded-pill') ?? anchor;
    const place = () => {
      const box = pill.getBoundingClientRect();
      const vw = document.documentElement.clientWidth;
      const width = Math.min(MAX_WIDTH, vw - 32);
      const left = Math.max(16, Math.min(box.left + box.width / 2 - width / 2, vw - 16 - width));
      const top = box.bottom + 8;
      setRect({ top, left, width, maxHeight: window.innerHeight - top - 16 });
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, { passive: true });
    const timer = window.setInterval(place, 250);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place);
      window.clearInterval(timer);
    };
  }, [open, anchor]);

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
    const items = Array.from(panelRef.current?.querySelectorAll<HTMLElement>('.cb-sugg') ?? []);
    const index = items.indexOf(document.activeElement as HTMLElement);
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const next = index + (event.key === 'ArrowDown' ? 1 : -1);
      if (next < 0) anchor?.focus();
      else items[Math.min(next, items.length - 1)]?.focus();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      anchor?.focus();
      setActive(false);
    }
  };

  const { top, fuzzyTop, more, related, relatedLabel, terms, categoryHits, categoryFirst } = result;
  const nothing = !top && !more.length && !related.length && !categoryHits.length && !terms.length;
  const hasSide = categoryHits.length > 0 || terms.length > 0;

  const offerRow = (offer: Offer) => (
    <li key={offer.id}>
      <button type="button" className={rowClass} onClick={pick(() => onOffer(offer))}>
        <OfferThumb offer={offer} size="sm" />
        <span className="flex min-w-0 flex-col">
          <span className="cdx-type-label-strong truncate">{offer.brand}</span>
          {offer.discountText ? <span className="cdx-type-body-small truncate text-text-secondary">{offer.discountText}</span> : null}
        </span>
      </button>
    </li>
  );

  return createPortal(
    // Pfeiltasten und Escape gelten für die Einträge darin (Buttons); die Box selbst nimmt keinen Fokus.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      ref={panelRef}
      id={PANEL_ID}
      role="region"
      aria-label={`Vorschläge zu „${trimmed}“`}
      onKeyDown={onPanelKey}
      onMouseDown={(event) => {
        // Klicks in der Box nehmen dem Feld den Fokus nicht weg (außer auf die Einträge selbst).
        if (!(event.target as HTMLElement).closest('.cb-sugg')) event.preventDefault();
      }}
      className="cb-search-panel fixed z-[60] flex flex-col overflow-hidden rounded-24 border border-border-subtle bg-bg-surface text-text-primary shadow-[0_24px_48px_-12px_rgba(15,15,20,0.35)]"
      style={{ top: rect.top, left: rect.left, width: rect.width, maxHeight: rect.maxHeight }}
    >
      <div className="min-h-0 flex-1 overflow-y-auto p-space-16">
        {nothing ? (
          <p className="cdx-type-body-medium px-space-8 py-space-12 text-text-secondary">
            Keine Marke, kein Angebot und keine Kategorie zu „{trimmed}“ gefunden.
          </p>
        ) : (
          <div className={`grid gap-space-24 ${hasSide ? 'md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]' : ''}`}>
            <div className="flex min-w-0 flex-col gap-space-16">
              {top ? (
                <Section title={fuzzyTop ? `Meinten Sie „${top.brand}“?` : 'Top-Treffer'}>
                  <button type="button" className={`${rowClass} items-start !gap-space-16 border border-border-subtle !p-space-12`} onClick={pick(() => onOffer(top))}>
                    <OfferThumb offer={top} size="lg" />
                    <span className="flex min-w-0 flex-1 flex-col gap-space-4">
                      <span className="cdx-type-heading-h3">{top.brand}</span>
                      {top.discountText ? <span className="cdx-type-label-strong text-text-primary">{top.discountText}</span> : null}
                      <span className="cdx-type-body-small line-clamp-2 text-text-secondary">{top.teaser}</span>
                      <span className="cdx-type-label-strong mt-space-4 inline-flex items-center gap-space-4 underline underline-offset-4">
                        Zum Angebot <Icon name="arrow-right" size={16} />
                      </span>
                    </span>
                  </button>
                </Section>
              ) : null}
              {more.length ? (
                <Section title={top ? 'Weitere Treffer' : 'Angebote'}>
                  <ul className="flex flex-col">{more.map(offerRow)}</ul>
                </Section>
              ) : null}
              {related.length ? (
                <Section title={top ? `Ähnlich wie ${top.brand}` : `Beliebt in ${relatedLabel}`}>
                  <ul className="grid grid-cols-1 sm:grid-cols-2">{related.map(offerRow)}</ul>
                </Section>
              ) : null}
            </div>
            {hasSide ? (
              <div className={`flex min-w-0 flex-col gap-space-16 md:order-none md:border-l md:border-border-subtle md:pl-space-24 ${categoryFirst ? 'order-first' : ''}`}>
                {terms.length ? (
                  <Section title="Ähnliche Suchbegriffe">
                    <div className="flex flex-wrap gap-space-8 px-space-8">
                      {terms.map((term) => (
                        <button
                          key={term}
                          type="button"
                          className="cb-sugg cdx-type-label-medium rounded-pill border border-border-default px-space-12 py-space-4 text-text-primary outline-none hover:bg-bg-hover focus-visible:ring-2 focus-visible:ring-border-focus"
                          onClick={() => {
                            onQueryChange(term);
                            anchor?.focus();
                          }}
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </Section>
                ) : null}
                {categoryHits.length ? (
                  <Section title="Kategorien">
                    <ul className="flex flex-col">
                      {categoryHits.map((hit) => (
                        <li key={hit.key}>
                          <button type="button" className={`${rowClass} !py-space-8`} onClick={pick(() => onCategory(hit))}>
                            <span className="flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-pill bg-bg-canvas">
                              <Icon name={hit.sub ? 'chevron-right' : 'categories/outline'} size={16} />
                            </span>
                            <span className="flex min-w-0 flex-col">
                              <span className="cdx-type-label-strong truncate">{hit.label}</span>
                              <span className="cdx-type-body-small truncate text-text-secondary">
                                {hit.sub ? `in ${hit.categoryLabel}` : 'Alle Angebote der Kategorie'}
                              </span>
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </Section>
                ) : null}
              </div>
            ) : null}
          </div>
        )}
      </div>
      <button
        type="button"
        className="cb-sugg flex items-center justify-between gap-space-12 border-t border-border-subtle px-space-24 py-space-16 text-left outline-none hover:bg-bg-hover focus-visible:bg-bg-hover"
        onClick={pick(() => onShowAll(trimmed))}
      >
        <span className="cdx-type-label-strong">Alle Treffer für „{trimmed}“ anzeigen</span>
        <span className="cdx-type-body-small flex items-center gap-space-8 text-text-secondary">
          Enter <Icon name="arrow-right" size={16} />
        </span>
      </button>
    </div>,
    document.body,
  );
}
