import { useEffect, useMemo } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Button, FilterBar, SectionHeader } from '@cb/ui';
import { PageContainer } from '../layout/PageContainer';
import { OfferList } from '../components/OfferList';
import { StartSidebar } from '../components/StartSidebar';
import { PortalSkyscraper } from '../components/PortalSkyscraper';
import { EmptyState } from '../components/EmptyState';
import { findCategory } from '../data/categories';
import { modeOfferSections, offers, pickOffers, type OfferSection } from '../data/offers';
import { adventSpecial, findProductWorld } from '../data/portal';
import { filterOffers, isSortKey, SORT_OPTIONS } from '../lib/offerQueries';
import { paths } from '../lib/paths';
import { NotFound } from './NotFound';

/**
 * Angebotsliste in der Listenansicht nach der Seitenvorlage „Kategorie" von @cb/ui: `SectionHeader`
 * (h1 mit Zähler) und `FilterBar` (nur Sortierung, ohne Filter) kompakt in einer Zeile → Angebote als Zeilen
 * (Logo, Text, Rabatt, CTA). Die Kategorie wählt man in der Gruppen-Navigation. Die Kategorie Mode
 * ist wie im Portal in Abschnitte gegliedert („Angebot des Monats", „Damen & Herren-Mode" …); ein
 * Filter, eine andere Sortierung oder eine Suche lösen die Gliederung auf. Dieselbe Seite deckt
 * Suche, Specials und die Produktwelten ab.
 */
export function Angebote({ scope = 'kategorie' }: { scope?: 'kategorie' | 'welt' | 'special' }) {
  const { kategorie, id } = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  // Sprung aus dem Mega-Menü zu einem Abschnitt der gegliederten Liste (Unterkategorie).
  const targetSection = (location.state as { section?: number } | null)?.section;
  useEffect(() => {
    if (targetSection === undefined) return;
    const frame = requestAnimationFrame(() => document.getElementById(`abschnitt-${targetSection}`)?.scrollIntoView({ block: 'start' }));
    return () => cancelAnimationFrame(frame);
  }, [targetSection, location.key]);

  const category = scope === 'kategorie' ? findCategory(kategorie) : undefined;
  const world = scope === 'welt' ? findProductWorld(id) : undefined;
  const special = scope === 'special' && id === 'adventskalender' ? adventSpecial : undefined;
  const query = params.get('q')?.trim() ?? '';
  const sortParam = params.get('sortierung');
  const sort = isSortKey(sortParam) ? sortParam : 'empfohlen';
  const worldCategory = world ? params.get('kategorie') : null;

  const results = useMemo(() => {
    const worldCategories: readonly string[] = world
      ? world.categories.filter((entry) => !worldCategory || entry === worldCategory)
      : [];
    const base = world
      ? offers.filter((offer) => worldCategories.includes(offer.category))
      : special
        ? pickOffers(special.offerIds)
        : offers;
    return filterOffers(base, { query, category: category?.id, sort });
  }, [query, category?.id, sort, world, worldCategory, special]);

  if (scope === 'kategorie' && kategorie && !category) return <NotFound />;
  if (scope === 'welt' && !world) return <NotFound />;
  if (scope === 'special' && !special) return <NotFound />;

  const title = query
    ? `Suchergebnisse für „${query}“`
    : (world?.title ?? special?.title ?? category?.label ?? 'Alle Angebote');
  const intro = world?.claim ?? special?.description;

  // Mode ohne Filter in der Standardsortierung: Gliederung des Portals. Sonst eine durchgehende Liste.
  const isMode = category?.id === 'mode';
  const grouped = isMode && !query && sort === 'empfohlen';
  const sections: OfferSection[] = grouped ? modeOfferSections : [{ offers: results }];

  const setSort = (value: string) => {
    const next = new URLSearchParams(params);
    if (value === 'empfohlen') next.delete('sortierung');
    else next.set('sortierung', value);
    setParams(next, { replace: true });
  };

  return (
    <PageContainer
      aside={<StartSidebar variant={isMode ? 'mode' : 'start'} />}
      skyscraper={<PortalSkyscraper variant={isMode ? 'mode' : 'start'} />}
    >
      <div className="flex flex-col gap-space-16">
        {/* Kategorieseiten haben keinen sichtbaren Kopf: Die gewählte Kategorie steht in der Kategorie-Zeile, die
            Angebote beginnen oben auf Höhe der Seitenleiste. Die Überschrift bleibt für Screenreader erhalten.
            Suche, Specials und Produktwelten zeigen Titel mit Zähler und rechtsbündig die Sortierung. */}
        {category && !query ? (
          <h1 className="sr-only">{title}</h1>
        ) : (
          <div className="flex flex-col gap-space-8">
            <div className="flex flex-wrap items-center gap-x-space-24 gap-y-space-8">
              <SectionHeader as="h1" title={title} count={results.length} className="mb-0" />
              <FilterBar
                className="min-w-0 flex-1 basis-[320px] [&>div>div]:!bg-transparent [&>div>div]:!py-space-0 [&>div:first-child>div]:!justify-end [&>div:first-child_.cdx-sort-pill]:!ml-space-0 [&_.cdx-sort-pill]:!bg-transparent [&>div:last-child_.cdx-button]:hidden [&>div:last-child>div]:justify-between"
                groups={[]}
                active={[]}
                onRemove={() => undefined}
                onReset={() => undefined}
                sortOptions={SORT_OPTIONS}
                sortValue={sort}
                onSortChange={setSort}
                resultCount={results.length}
                resultLabel={results.length === 1 ? 'Angebot' : 'Angebote'}
              />
            </div>
            {intro ? <p className="cdx-type-body-medium text-text-secondary">{intro}</p> : null}
          </div>
        )}

        {/* Sprungmarken-Navigation: alle Abschnitte (Unterkategorien) der gegliederten Liste über die Inhaltsbreite. */}
        {grouped && results.length > 0 ? (
          <nav aria-label="Unterkategorien" className="cb-anchor-nav">
            <ul className="-mx-space-4 flex gap-space-8 overflow-x-auto px-space-4 py-space-4 sm:flex-wrap sm:overflow-visible">
              {sections.map((section, index) =>
                section.title ? (
                  <li key={section.title} className="shrink-0">
                    <a
                      href={`#abschnitt-${index}`}
                      onClick={(event) => {
                        event.preventDefault();
                        const heading = document.getElementById(`abschnitt-${index}`);
                        if (!heading) return;
                        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                        heading.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
                        heading.focus({ preventScroll: true });
                      }}
                      className="inline-flex h-space-36 items-center whitespace-nowrap rounded-full border border-neutral-300 bg-bg-surface px-space-12 text-text-primary no-underline cdx-type-body-medium hover:bg-bg-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-primary"
                    >
                      {section.title}
                    </a>
                  </li>
                ) : null,
              )}
            </ul>
          </nav>
        ) : null}

        {special ? (
          <img src={special.heroImage} alt={special.imageAlt} className="block aspect-[318/151] w-full max-w-[480px] rounded-16 object-cover" />
        ) : null}

        {results.length > 0 ? (
          <OfferList sections={sections} />
        ) : (
          <EmptyState
            icon="lens/outline"
            title={query ? 'Keine passenden Angebote' : 'Hier gibt es gerade keine Angebote'}
            action={
              <Button variant="secondary" onClick={() => navigate(paths.offers)}>
                Alle Angebote anzeigen
              </Button>
            }
          >
            {query
              ? `Zu „${query}“ haben wir nichts gefunden. Prüfen Sie die Schreibweise oder suchen Sie nach einer Marke oder Kategorie.`
              : 'Neue Angebote kommen laufend dazu. Schauen Sie bald wieder vorbei oder stöbern Sie in allen Angeboten.'}
          </EmptyState>
        )}
      </div>
    </PageContainer>
  );
}
