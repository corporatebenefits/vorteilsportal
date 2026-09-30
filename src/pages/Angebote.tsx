import { useMemo } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Button, Carousel, CarouselSlide, Chip, Select } from '@cb/ui';
import { PageContainer } from '../layout/PageContainer';
import { OfferResults } from '../components/OfferCards';
import { PremiumDealBanner } from '../components/PremiumDealBanner';
import { StartSidebar } from '../components/StartSidebar';
import { EmptyState } from '../components/EmptyState';
import { categories, findCategory } from '../data/categories';
import { offers } from '../data/offers';
import { special as specialTeaser } from '../data/portal';
import { countLabel } from '../lib/format';
import { filterOffers, isSortKey, SORT_OPTIONS } from '../lib/offerQueries';
import { paths } from '../lib/paths';
import { useIsDesktop } from '../lib/useMediaQuery';
import { NotFound } from './NotFound';

/**
 * Angebotsliste (Figma cb-App „APP_Angebot_Alle", Desktop im Raster der Startseite):
 * Kategorie-Chips, „Angebote in diesem Monat" als Anschnitt-Karussell, Trefferzahl mit
 * Sortierung und die Treffer wie auf der Startseite: `fullsize-banner`, `premium-banner`,
 * `bigsize-banner`. Deckt Kategorie-, Such- und Special-Seiten ab.
 */
export function Angebote() {
  const { kategorie } = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const isDesktop = useIsDesktop();

  const category = findCategory(kategorie);
  const query = params.get('q')?.trim() ?? '';
  const special = params.get('special');
  const sortParam = params.get('sortierung');
  const sort = isSortKey(sortParam) ? sortParam : 'empfohlen';

  const results = useMemo(
    () => filterOffers(offers, { query, category: category?.id, special, sort }),
    [query, category?.id, special, sort]
  );
  const monthly = useMemo(() => offers.filter((offer) => offer.monthly), []);

  if (kategorie && !category) return <NotFound />;

  const title = query
    ? `Suchergebnisse für „${query}“`
    : special === 'geschenke'
      ? specialTeaser.landingTitle
      : (category?.label ?? 'Alle Angebote');
  const intro = special === 'geschenke' ? specialTeaser.landingIntro : undefined;
  const showMonthly = !query && !category && !special;

  const setSort = (value: string) => {
    const next = new URLSearchParams(params);
    if (value === 'empfohlen') next.delete('sortierung');
    else next.set('sortierung', value);
    setParams(next, { replace: true });
  };

  return (
    <PageContainer className="pt-space-8 lg:pt-space-32" aside={isDesktop ? <StartSidebar /> : undefined}>
      <div className="flex flex-col gap-space-32">
        <header className="flex flex-col gap-space-8">
          <h1 className="font-headline text-type-heading-h3 text-text-primary sm:text-type-heading-h2">{title}</h1>
          {intro ? <p className="cdx-type-body-medium text-text-secondary">{intro}</p> : null}
        </header>

        {/* Mobil übernimmt die Kategorie-Zeile der Navigation (Figma `navigation/mobile`) diese Aufgabe. */}
        <nav aria-label="Kategorien filtern" className="hidden lg:block">
          <ul className="flex flex-wrap gap-space-8">
            <li>
              <Chip selected={!category && !special && !query} onClick={() => navigate(paths.offers)}>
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

        {showMonthly ? (
          <div className="flex flex-col gap-space-16">
            <h2 id="monatsangebote" className="cdx-type-heading-h3 text-text-primary">
              Angebote in diesem Monat
            </h2>
            <div className="-mx-space-16">
              <Carousel type="peek" label="Angebote in diesem Monat" slideLabel="Angebot">
                {monthly.map((offer) => (
                  <CarouselSlide key={offer.id} aspect="bigsize" imageSrc={offer.image}>
                    <Link
                      to={paths.offer(offer.id)}
                      aria-label={`${offer.brand} – ${offer.title}`}
                      className="absolute inset-0 rounded-16"
                    />
                  </CarouselSlide>
                ))}
              </Carousel>
            </div>
          </div>
        ) : null}

        <section aria-labelledby="ergebnisse" className="flex flex-col gap-space-24">
          <div className="flex flex-wrap items-center justify-between gap-space-16">
            <h2 id="ergebnisse" className="cdx-type-heading-h3 text-text-primary" aria-live="polite">
              {countLabel(results.length, 'Angebot', 'Angebote')}
            </h2>
            <div className="w-full sm:w-[260px]">
              <Select
                size="sm"
                label="Sortieren nach"
                value={sort}
                onValueChange={setSort}
                options={SORT_OPTIONS}
              />
            </div>
          </div>

          {results.length > 0 ? (
            <OfferResults offers={results} separator={<PremiumDealBanner />} />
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
        </section>
      </div>
    </PageContainer>
  );
}
