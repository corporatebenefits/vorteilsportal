import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button, CategoryNavigationContent, CompanyLogo, Icon, IconButton, Logo, ProductMark } from '@cb/ui';
import { unternehmen } from '../data/portal';
import { hashHref, paths } from '../lib/paths';
import ticketsLogo from '../assets/brand/cb-tickets-nav.svg';
import mystayLogo from '../assets/brand/cb-mystay-nav.svg';
import ticketsLogoLight from '../assets/brand/cb-tickets-nav-light.svg';
import mystayLogoLight from '../assets/brand/cb-mystay-nav-light.svg';


/** Überschrift über den Kat-Nav-Bannern (statt „Angebote des Monats in …“). */
const SPOTLIGHT = { offersOfMonth: () => 'Marken im Spotlight' };
/**
 * Für die Navigation ausbalanciert (`*-nav.svg`): dieselben Pfade, die Wortmarke aber um den Faktor 1,6 größer im
 * Verhältnis zum Signet – in kleinen Größen war das Signet zu dominant und die Wortmarke zu klein.
 * Kurzlogos der Produkte als Artwork aus Figma (CDX-Token, Set `logo/cb` 410:1797, `short-logo=yes`, `Design=dark`):
 * cb-Signet mit der Wortmarke des Produkts. `srcLight` ist dieselbe Datei mit hellem Signet für das Dark Design
 * (`ProductLogo` zeigt je nach Design die passende). Die Vorgabe dort: „Artwork aus Figma, nie als Text nachgebaut".
 */
export const PRODUCT_LOGOS: Record<string, { src: string; srcLight: string; name: string }> = {
  tickets: { src: ticketsLogo, srcLight: ticketsLogoLight, name: 'corporate benefits tickets' },
  'mystay+': { src: mystayLogo, srcLight: mystayLogoLight, name: 'corporate benefits mystay+' },
};
import { useIsTablet } from '../lib/useMediaQuery';
import { cn } from '../lib/cn';

/** Kurzlogo eines Produkts, 22 px hoch; im Dark Design die Fassung mit hellem Signet (Umschaltung per CSS). */
export function ProductLogo({ company, height = 22 }: { company: string; height?: number }) {
  const logo = PRODUCT_LOGOS[company];
  if (!logo) return null;
  return (
    <>
      <img src={logo.src} alt={logo.name} className="cb-only-light block w-auto" style={{ height }} />
      <img src={logo.srcLight} alt={logo.name} className="cb-only-dark w-auto" style={{ height }} />
    </>
  );
}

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
  /** Klick auf die Logos oben links: zur Startseite des Vorteilsportals. */
  onHome: () => void;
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
export function KategorieMenue({ open, onClose, items, activeId, onSelectCategory, allLabel, onSelectAll, products, onHome }: KategorieMenueProps) {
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

  // Die Logos stehen genau so groß und an derselben Stelle wie in der Kopfzeile darunter – beim Öffnen und Schließen
  // springt nichts. Gemessen wird das sichtbare Unternehmenslogo der Kopfzeile (es passt sich dort der freien Breite an).
  const [kopfLogo, setKopfLogo] = useState<{ width: number; height: number; gap: number } | null>(null);
  useLayoutEffect(() => {
    if (!open) return;
    const logos = [...document.querySelectorAll<HTMLElement>('header.cdx-group-nav a[data-logo-link]')].filter(
      (link) => link.getBoundingClientRect().width > 0,
    );
    const signet = logos[0]?.getBoundingClientRect();
    const company = logos[1]?.querySelector('img')?.getBoundingClientRect();
    if (signet && company) setKopfLogo({ width: company.width, height: company.height, gap: signet.left - company.right });
  }, [open]);

  if (!open) return null;

  const current = items.find((item) => item.id === selected) ?? (isTablet ? items[0] : undefined);
  // `joined`: Zeile der zweispaltigen Ansicht – aktive Zeile im Ton des Light Sky neben der umrandeten Fläche der zweiten Stufe.
  const rowClass = (active: boolean, joined = false) =>
    cn(
      'flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-space-12 rounded-12 border-0 px-space-16 text-left text-text-primary',
      joined && active && 'bg-bg-hover',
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
          <h3 className="m-0 px-space-16 pb-space-4 pt-space-8 cdx-type-heading-h4 text-text-primary">Weitere Produkte</h3>
          {products.map((product) => (
            <button key={product.id} type="button" className={rowClass(false)} onClick={product.onSelect}>
              {product.company && PRODUCT_LOGOS[product.company] ? (
                <ProductLogo company={product.company} />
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
      <header className="flex shrink-0 flex-col gap-space-12 border-0 border-b border-solid border-border-subtle px-space-16 py-space-12 md:px-space-32">
        {/* Oben wie in der Kopfzeile: Unternehmenslogo × cb-Signet – ein Klick führt von überall zur Startseite. */}
        {/* Zeile so hoch wie die Logo-Zeile der Kopfzeile (60, oben bündig): Die Logos stehen auf derselben Höhe. */}
        <div className="-mt-space-12 flex h-[60px] items-center justify-between gap-space-16">
          <a
            href={hashHref(paths.home)}
            aria-label={`${unternehmen.name} × corporate benefits – zur Startseite`}
            className="flex min-w-0 flex-row-reverse items-center justify-end no-underline"
            onClick={(event) => {
              event.preventDefault();
              onHome();
            }}
          >
            <span className="cb-only-light inline-flex">
              <Logo design="dark" signetOnly height={32} />
            </span>
            <span className="cb-only-dark inline-flex">
              <Logo design="light" signetOnly height={32} />
            </span>
            {/* „×" wie in der Kopfzeile (Schrift statt Icon, gleiche Breite und Abstände). */}
            <span
              aria-hidden="true"
              style={{ marginRight: 6, marginLeft: Math.max(6, (kopfLogo?.gap ?? 22) - 16) }}
              className="w-[10px] shrink-0 text-center font-headline text-[16px] font-medium leading-none text-text-secondary">
              ×
            </span>
            <span
              className="flex shrink-0 items-center [&>span]:!h-full [&>span]:!w-full"
              style={kopfLogo ? { width: kopfLogo.width, height: kopfLogo.height } : undefined}
            >
              <CompanyLogo height={32} fit="fill" alt="" {...(unternehmen.logo ? { src: unternehmen.logo } : {})} />
            </span>
          </a>
          <IconButton ref={closeRef} variant="tertiary" size="md" label="Menü schließen" icon={<Icon name="close" size="md" />} onClick={onClose} />
        </div>
        {/* Der Titel „Alle Kategorien" steht nur für Screenreader (der Knopf heißt schon so). Sichtbar ist diese Zeile nur auf
            dem Smartphone in der zweiten Ebene – mit „Zurück". */}
        <div className={cn('flex min-w-0 items-center gap-space-8', !(!isTablet && current) && 'sr-only')}>
          {!isTablet && current ? (
            <Button
              ref={backRef}
              variant="tertiary"
              size="md"
              aria-label="Zurück zu allen Kategorien"
              className="-ml-space-12"
              onClick={() => setSelected(null)}
            >
              <Icon name="arrow-left" size="md" />
              Zurück
            </Button>
          ) : null}
          <h2
            id="kategorie-menue-titel"
            className="sr-only"
          >
            Alle Kategorien
          </h2>
        </div>
      </header>
      {isTablet ? (
        <div className="grid min-h-0 flex-1 grid-cols-[300px_minmax(0,1fr)]">
          <nav aria-label="Hauptkategorien" className="flex min-h-0 flex-col gap-space-16 cb-scroll-hint overflow-y-auto px-space-16 py-space-16">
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
            className="!m-space-0 min-h-0 min-w-0 overflow-y-auto border-0 border-l border-solid border-divider-default bg-neutral-50 [&_.cdx-category-content]:!border-0 [&_.cdx-category-content]:!bg-transparent"
            aria-live="polite"
          >
            {current ? <CategoryNavigationContent item={current} onSelect={onSelectCategory} roomy labels={SPOTLIGHT} /> : null}
          </div>
        </div>
      ) : current ? (
        <div className="min-h-0 flex-1 overflow-y-auto bg-bg-surface [&_.cdx-category-content]:!border-0 [&_.cdx-category-content]:!bg-transparent">
          <CategoryNavigationContent item={current} onSelect={onSelectCategory} roomy labels={SPOTLIGHT} />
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
