import { useEffect, useId, useMemo, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { Icon } from '@cb/ui';
import { offers, type Offer } from '../data/offers';
import { paths } from '../lib/paths';

const MAX = 6;
const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

/** Marken und Angebote zum Suchbegriff: Treffer am Wortanfang der Marke zuerst, dann Treffer im Titel. */
function suggest(query: string): Offer[] {
  const needle = normalize(query.trim());
  if (needle.length < 2) return [];
  const scored = offers
    .map((offer) => {
      const brand = normalize(offer.brand);
      const title = normalize(offer.title);
      const score = brand.startsWith(needle)
        ? 0
        : brand.split(/[\s-]+/).some((word) => word.startsWith(needle))
          ? 1
          : brand.includes(needle)
            ? 2
            : title.includes(needle)
              ? 3
              : -1;
      return { offer, score };
    })
    .filter((entry) => entry.score >= 0)
    .sort((a, b) => a.score - b.score || b.offer.popularity - a.offer.popularity);
  // Je Marke ein Vorschlag.
  const seen = new Set<string>();
  return scored
    .map((entry) => entry.offer)
    .filter((offer) => (seen.has(offer.brand) ? false : (seen.add(offer.brand), true)))
    .slice(0, MAX);
}

/**
 * Vorschläge unter dem Suchfeld der Kopfzeile: je Treffer das Markenlogo links und der Markenname rechts; ein Klick
 * (oder Pfeiltasten + Enter) führt direkt zum Angebot. Ohne gewählten Vorschlag schickt Enter die Suche wie gewohnt
 * ab und führt zur Suchergebnisseite. Das Suchfeld rendert `GroupNavigation` selbst – die Vorschläge hängen sich
 * deshalb über Ereignisse der Kopfzeile an das jeweils fokussierte Feld (Desktop und Mobil).
 */
export function SearchSuggestions({ headerRef }: { headerRef: RefObject<HTMLElement> }) {
  const navigate = useNavigate();
  const location = useLocation();
  const listId = useId();
  const [query, setQuery] = useState('');
  const [box, setBox] = useState<{ left: number; top: number; width: number } | null>(null);
  const [active, setActive] = useState(-1);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const items = useMemo(() => suggest(query), [query]);
  const open = box !== null && query.trim().length >= 2;

  // Aktuellen Stand für die (einmal registrierten) Ereignis-Handler.
  const state = useRef({ items, active, open, query });
  state.current = { items, active, open, query };

  const close = () => {
    setBox(null);
    setActive(-1);
  };
  const choose = (offer: Offer) => {
    close();
    inputRef.current?.blur();
    navigate(paths.offer(offer.id));
  };
  const chooseRef = useRef(choose);
  chooseRef.current = choose;

  useEffect(close, [location.pathname, location.search]);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const place = (input: HTMLInputElement) => {
      const field = input.closest<HTMLElement>('div.relative') ?? input;
      const rect = field.getBoundingClientRect();
      const width = Math.max(rect.width, 320);
      setBox({ left: Math.max(16, Math.min(rect.left, window.innerWidth - width - 16)), top: rect.bottom + 8, width });
    };
    const isSearch = (target: EventTarget | null): target is HTMLInputElement =>
      target instanceof HTMLInputElement && (target.type === 'search' || target.type === 'text');
    const onInput = (event: Event) => {
      if (!isSearch(event.target)) return;
      inputRef.current = event.target;
      setQuery(event.target.value);
      setActive(-1);
      place(event.target);
    };
    const onFocus = (event: Event) => {
      if (!isSearch(event.target)) return;
      inputRef.current = event.target;
      setQuery(event.target.value);
      place(event.target);
    };
    const onKey = (event: KeyboardEvent) => {
      if (!isSearch(event.target)) return;
      const current = state.current;
      if (!current.open) return;
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        if (current.items.length === 0) return;
        event.preventDefault();
        const step = event.key === 'ArrowDown' ? 1 : -1;
        // -1 = kein Vorschlag gewählt (Enter schickt die Suche ab).
        const next = current.active + step;
        setActive(next < -1 ? current.items.length - 1 : next >= current.items.length ? -1 : next);
      } else if (event.key === 'Enter') {
        const offer = current.items[current.active];
        if (offer) {
          // Gewählter Vorschlag: direkt zum Angebot, die Suche der Kopfzeile wird nicht abgeschickt.
          event.preventDefault();
          event.stopPropagation();
          chooseRef.current(offer);
        } else {
          setBox(null);
        }
      } else if (event.key === 'Escape') {
        setBox(null);
        setActive(-1);
      }
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Element;
      if (target.closest('[data-search-suggestions]') || (isSearch(target) && target === inputRef.current)) return;
      setBox(null);
      setActive(-1);
    };
    const onScrollOrResize = () => {
      if (inputRef.current && document.activeElement === inputRef.current) place(inputRef.current);
    };
    header.addEventListener('input', onInput);
    header.addEventListener('focusin', onFocus);
    header.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    window.addEventListener('resize', onScrollOrResize);
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    return () => {
      header.removeEventListener('input', onInput);
      header.removeEventListener('focusin', onFocus);
      header.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('scroll', onScrollOrResize);
    };
  }, [headerRef]);

  if (!open || !box) return null;
  const term = query.trim();

  return createPortal(
    <div
      data-search-suggestions
      className="fixed z-overlay overflow-hidden rounded-16 border border-solid border-border-subtle bg-bg-surface p-space-8 shadow-elevation-overlay"
      style={{ left: box.left, top: box.top, width: box.width }}
    >
      {items.length > 0 ? (
        <ul id={listId} role="listbox" aria-label="Vorschläge" className="m-0 flex list-none flex-col p-0">
          {items.map((offer, index) => (
            <li key={offer.id} role="option" aria-selected={index === active}>
              <button
                type="button"
                tabIndex={-1}
                // `mousedown` statt `click`: das Suchfeld verliert sonst vorher den Fokus.
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(offer)}
                onMouseEnter={() => setActive(index)}
                className={`flex w-full cursor-pointer items-center gap-space-12 rounded-12 border-0 px-space-8 py-space-8 text-left ${
                  index === active ? 'bg-neutral-100' : 'bg-transparent'
                }`}
              >
                <span className="flex h-space-40 w-space-64 shrink-0 items-center justify-center overflow-hidden rounded-8 bg-bg-surface">
                  {offer.logo ? (
                    <img src={offer.logo} alt="" className="max-h-full max-w-full object-contain" />
                  ) : offer.image ? (
                    <img src={offer.image} alt="" className="h-full w-full rounded-8 object-cover" />
                  ) : null}
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate cdx-type-label-strong text-text-primary">{offer.brand}</span>
                  {offer.discountText && offer.discount ? (
                    <span className="truncate cdx-type-body-small text-text-secondary">{offer.discountText}</span>
                  ) : null}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="m-0 px-space-8 py-space-8 cdx-type-body-medium text-text-secondary">Keine Marke zu „{term}“ gefunden.</p>
      )}
      <button
        type="button"
        tabIndex={-1}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => {
          close();
          inputRef.current?.blur();
          navigate(paths.search(term));
        }}
        className="mt-space-4 flex w-full cursor-pointer items-center justify-between gap-space-12 rounded-12 border-0 border-t border-solid border-divider-default bg-transparent px-space-8 py-space-12 text-left cdx-type-label-button-m text-text-primary hover:bg-neutral-100"
      >
        <span className="min-w-0 truncate">Alle Treffer für „{term}“ anzeigen</span>
        <span className="flex shrink-0 items-center gap-space-4 cdx-type-body-small text-text-secondary">
          Enter
          <Icon name="arrow-right" size="sm" />
        </span>
      </button>
    </div>,
    document.body
  );
}
