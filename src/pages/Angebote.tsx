import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Button, Chip, FilterBar, SectionHeader, type ActiveFilter, type FilterGroup } from '@cb/ui';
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

const DISCOUNT_STEPS = [10, 20, 30];
const DISTANCE_STEPS = [2, 5, 10];

/**
 * Angebotsliste in der Listenansicht nach der Seitenvorlage „Kategorie" von @cb/ui: `SectionHeader`
 * (h1 mit Zähler) und `FilterBar` (Rabatt, Entfernung, Sortierung) kompakt in einer Zeile → Angebote als Zeilen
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
  const [minDiscount, setMinDiscount] = useState<number | null>(null);
  const [maxDistance, setMaxDistance] = useState<number | null>(null);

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
    return filterOffers(base, { query, category: category?.id, sort }).filter(
      (offer) =>
        (minDiscount === null || offer.discountValue >= minDiscount) &&
        (maxDistance === null || (offer.distanceKm !== undefined && offer.distanceKm <= maxDistance))
    );
  }, [query, category?.id, sort, world, worldCategory, special, minDiscount, maxDistance]);

  if (scope === 'kategorie' && kategorie && !category) return <NotFound />;
  if (scope === 'welt' && !world) return <NotFound />;
  if (scope === 'special' && !special) return <NotFound />;

  const title = query
    ? `Suchergebnisse für „${query}“`
    : (world?.title ?? special?.title ?? category?.label ?? 'Alle Angebote');
  const intro = world?.claim ?? special?.description;

  // Mode ohne Filter in der Standardsortierung: Gliederung des Portals. Sonst eine durchgehende Liste.
  const isMode = category?.id === 'mode';
  const filtered = minDiscount !== null || maxDistance !== null;
  const grouped = isMode && !query && !filtered && sort === 'empfohlen';
  const sections: OfferSection[] = grouped ? modeOfferSections : [{ offers: results }];

  const setSort = (value: string) => {
    const next = new URLSearchParams(params);
    if (value === 'empfohlen') next.delete('sortierung');
    else next.set('sortierung', value);
    setParams(next, { replace: true });
  };

  const chips = (steps: number[], current: number | null, set: (value: number | null) => void, label: (step: number) => string) => (
    <div className="flex flex-wrap gap-space-8">
      {steps.map((step) => (
        <Chip key={step} size="md" selected={current === step} onClick={() => set(current === step ? null : step)}>
          {label(step)}
        </Chip>
      ))}
    </div>
  );
  const discountLabel = (step: number) => `ab ${step}%`;
  const distanceLabel = (step: number) => `bis ${step} km`;

  const groups: FilterGroup[] = [
    { id: 'rabatt', label: 'Rabatt', count: minDiscount === null ? 0 : 1, content: chips(DISCOUNT_STEPS, minDiscount, setMinDiscount, discountLabel) },
    { id: 'entfernung', label: 'Entfernung', count: maxDistance === null ? 0 : 1, content: chips(DISTANCE_STEPS, maxDistance, setMaxDistance, distanceLabel) },
  ];
  const active: ActiveFilter[] = [
    ...(minDiscount === null ? [] : [{ id: 'rabatt', label: `Rabatt ${discountLabel(minDiscount)}`, group: 'Rabatt' }]),
    ...(maxDistance === null ? [] : [{ id: 'entfernung', label: `Entfernung ${distanceLabel(maxDistance)}`, group: 'Entfernung' }]),
  ];
  const resetFilters = () => {
    setMinDiscount(null);
    setMaxDistance(null);
  };

  return (
    <PageContainer
      aside={<StartSidebar variant={isMode ? 'mode' : 'start'} />}
      skyscraper={<PortalSkyscraper variant={isMode ? 'mode' : 'start'} />}
    >
      <div className="flex flex-col gap-space-16">
        {/* Kopf kompakt: Titel mit Zähler und Filterleiste in einer Zeile (umbrechend), ohne eigene Fläche; Filter und Sortierung stehen gemeinsam rechtsbündig. */}
        <div className="flex flex-col gap-space-8">
          <div className="flex flex-wrap items-center gap-x-space-24 gap-y-space-8">
            <SectionHeader as="h1" title={title} count={results.length} className="mb-0" />
            <FilterBar
              className="min-w-0 flex-1 basis-[320px] [&>div>div]:!bg-transparent [&>div>div]:!py-space-0 [&>div:first-child>div]:!justify-end [&>div:first-child_.cdx-sort-pill]:!ml-space-0"
              groups={groups}
              active={active}
              onRemove={(filterId) => (filterId === 'rabatt' ? setMinDiscount(null) : setMaxDistance(null))}
              onReset={resetFilters}
              sortOptions={SORT_OPTIONS}
              sortValue={sort}
              onSortChange={setSort}
              resultCount={results.length}
              resultLabel={results.length === 1 ? 'Angebot' : 'Angebote'}
            />
          </div>
          {intro ? <p className="cdx-type-body-medium text-text-secondary">{intro}</p> : null}
        </div>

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
              filtered ? (
                <Button variant="secondary" onClick={resetFilters}>
                  Filter zurücksetzen
                </Button>
              ) : (
                <Button variant="secondary" onClick={() => navigate(paths.offers)}>
                  Alle Angebote anzeigen
                </Button>
              )
            }
          >
            {query
              ? `Zu „${query}“ haben wir nichts gefunden. Prüfen Sie die Schreibweise oder suchen Sie nach einer Marke oder Kategorie.`
              : filtered
                ? 'Mit diesen Filtern gibt es gerade kein Angebot. Lockern Sie Rabatt oder Entfernung.'
                : 'Neue Angebote kommen laufend dazu. Schauen Sie bald wieder vorbei oder stöbern Sie in allen Angeboten.'}
          </EmptyState>
        )}
      </div>
    </PageContainer>
  );
}
