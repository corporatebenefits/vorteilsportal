import { useMemo } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Button, Chip, Select } from '@cb/ui';
import { PageContainer } from '../layout/PageContainer';
import { OfferList } from '../components/OfferList';
import { StartSidebar } from '../components/StartSidebar';
import { PortalSkyscraper } from '../components/PortalSkyscraper';
import { EmptyState } from '../components/EmptyState';
import { categories, findCategory } from '../data/categories';
import { modeOfferSections, offers, pickOffers, type OfferSection } from '../data/offers';
import { adventSpecial, findProductWorld } from '../data/portal';
import { countLabel } from '../lib/format';
import { filterOffers, isSortKey, SORT_OPTIONS } from '../lib/offerQueries';
import { paths } from '../lib/paths';
import { useIsDesktop } from '../lib/useMediaQuery';
import { NotFound } from './NotFound';

/**
 * Angebotsliste in der Listenansicht: Kategorie-Chips, Trefferzahl mit Sortierung und die Angebote
 * als Zeilen (Logo, Text, Rabatt, CTA). Die Kategorie Mode ist wie im Portal in Abschnitte
 * gegliedert („Angebot des Monats", „Damen & Herren-Mode", „Schuhe" …); eine andere Sortierung
 * oder eine Suche löst die Gliederung auf. Dieselbe Seite deckt Suche, Specials und die
 * Produktwelten ab.
 */
export function Angebote({ scope = 'kategorie' }: { scope?: 'kategorie' | 'welt' | 'special' }) {
  const { kategorie, id } = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const isDesktop = useIsDesktop();

  const category = scope === 'kategorie' ? findCategory(kategorie) : undefined;
  const world = scope === 'welt' ? findProductWorld(id) : undefined;
  const special = scope === 'special' && id === 'adventskalender' ? adventSpecial : undefined;
  const query = params.get('q')?.trim() ?? '';
  const sortParam = params.get('sortierung');
  const sort = isSortKey(sortParam) ? sortParam : 'empfohlen';

  const results = useMemo(() => {
    const base = world
      ? offers.filter((offer) => (world.categories as readonly string[]).includes(offer.category))
      : special
        ? pickOffers(special.offerIds)
        : offers;
    return filterOffers(base, { query, category: category?.id, sort });
  }, [query, category?.id, sort, world, special]);

  if (scope === 'kategorie' && kategorie && !category) return <NotFound />;
  if (scope === 'welt' && !world) return <NotFound />;
  if (scope === 'special' && !special) return <NotFound />;

  const title = query
    ? `Suchergebnisse für „${query}“`
    : (world?.title ?? special?.title ?? category?.label ?? 'Alle Angebote');
  const intro = world?.claim ?? special?.description;

  // Mode in der Standardsortierung: Gliederung des Portals. Sonst eine durchgehende Liste.
  const grouped = category?.id === 'mode' && !query && sort === 'empfohlen';
  const sections: OfferSection[] = grouped ? modeOfferSections : [{ offers: results }];
  const isMode = category?.id === 'mode';

  const setSort = (value: string) => {
    const next = new URLSearchParams(params);
    if (value === 'empfohlen') next.delete('sortierung');
    else next.set('sortierung', value);
    setParams(next, { replace: true });
  };

  return (
    <PageContainer
      className="pt-space-8 lg:pt-space-32"
      aside={isDesktop ? <StartSidebar variant={isMode ? 'mode' : 'start'} /> : undefined}
      skyscraper={<PortalSkyscraper variant={isMode ? 'mode' : 'start'} />}
    >
      <div className="flex flex-col gap-space-32">
        <header className="flex flex-col gap-space-8">
          <h1 className="font-headline text-type-heading-h3 text-text-primary sm:text-type-heading-h2">{title}</h1>
          {intro ? <p className="cdx-type-body-medium text-text-secondary">{intro}</p> : null}
        </header>

        {special ? (
          <img src={special.image} alt={special.imageAlt} className="block aspect-[318/151] w-full max-w-[480px] rounded-16 object-cover" />
        ) : null}

        {/* Mobil übernimmt die Kategorie-Zeile der Navigation (Figma `navigation/mobile`) diese Aufgabe. */}
        {scope === 'kategorie' ? (
          <nav aria-label="Kategorien filtern" className="hidden lg:block">
            <ul className="flex flex-wrap gap-space-8">
              <li>
                <Chip selected={!category && !query} onClick={() => navigate(paths.offers)}>
                  Alle Angebote
                </Chip>
              </li>
              {categories.map((item) => (
                <li key={item.id}>
                  <Chip
                    selected={item.id === category?.id}
                    aria-current={item.id === category?.id ? 'page' : undefined}
                    onClick={() => navigate(paths.category(item.id))}
                  >
                    {item.label}
                  </Chip>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}

        <div className="flex flex-col gap-space-24">
          <div className="flex flex-wrap items-center justify-between gap-space-16">
            <p className="cdx-type-heading-h3 text-text-primary" aria-live="polite">
              {countLabel(results.length, 'Angebot', 'Angebote')}
            </p>
            <div className="w-full sm:w-[260px]">
              <Select size="sm" label="Sortieren nach" value={sort} onValueChange={setSort} options={SORT_OPTIONS} />
            </div>
          </div>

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
      </div>
    </PageContainer>
  );
}
