import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  Button,
  ExpandCollapse,
  DetailKampagnenBanner,
  Icon,
  SectionHeader,
} from '@cb/ui';
import { PageContainer } from '../layout/PageContainer';
import { DetailSidebar } from '../components/DetailSidebar';
import { OfferGallery } from '../components/OfferGallery';
import { OfferThumb } from '../components/OfferList';
import { OfferFullsizeGrid, OfferGrid } from '../components/OfferCards';
import { MapCanvas } from '../components/map/MapCanvas';
import { MapMarker, PlacePin } from '../components/map/MapPins';
import { findCategory } from '../data/categories';
import { findOffer, offerImages, offers, type Offer } from '../data/offers';
import { confidentialityNotice } from '../data/portal';
import { formatDaysLeft, formatDistance } from '../lib/format';
import { similarOffers } from '../lib/offerQueries';
import { hashHref, paths } from '../lib/paths';
import { useIsDesktop } from '../lib/useMediaQuery';
import mapImage from '../assets/maps/berlin-mitte.jpg';
import { NotFound } from './NotFound';

function MetaRow({ offer }: { offer: Offer }) {
  if (offer.daysLeft === undefined && offer.distanceKm === undefined) return null;
  return (
    <ul className="flex flex-wrap items-center gap-x-space-16 gap-y-space-8 cdx-type-meta-strong text-text-primary">
      {offer.daysLeft !== undefined ? (
        <li className="flex items-center gap-space-4">
          <Icon name="alarm" size="sm" />
          {formatDaysLeft(offer.daysLeft)}
        </li>
      ) : null}
      {offer.distanceKm !== undefined ? (
        <li className="flex items-center gap-space-4">
          <Icon name="location-pin/outline" size="sm" />
          {formatDistance(offer.distanceKm)}
        </li>
      ) : null}
    </ul>
  );
}

/** Bilder der Detailseite als Galerie: gewähltes Bild groß, alle Bilder daneben, Wechsel wie ein Karussell. */
function Hero({ offer }: { offer: Offer }) {
  return <OfferGallery images={offerImages(offer)} brand={offer.brand} />;
}

/** Fiktiver Beschreibungstext (Blindtext) für den ausklappbaren Abschnitt – echte Texte liefert später das Portal. */
const LOREM =
  'Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet. Duis autem vel eum iriure dolor in hendrerit in vulputate velit esse molestie consequat, vel illum dolore eu feugiat nulla facilisis at vero eros et accumsan et iusto odio dignissim qui blandit praesent luptatum zzril delenit augue duis dolore te feugait nulla facilisi.';

/**
 * Logo mit Discount-Badge wie in den Listenzeilen der Kategorieseite (ohne Rahmen, `radius/16`, Badge zur Hälfte
 * auf der Unterkante) links, rechts Headline, Subline und ein ausklappbarer Beschreibungstext (`expand-collapse`).
 */
function Intro({ offer }: { offer: Offer }) {
  const headline = offer.discount
    ? `Erhalten Sie ${offer.discountText} bei ${offer.brand}!`
    : `Ihr Angebot bei ${offer.brand}`;
  const [subline, ...more] = offer.description;
  return (
    <section
      id="angebot"
      aria-labelledby="beschreibung"
      className="flex scroll-mt-[calc(var(--cb-anchor-offset,180px)+16px)] flex-col gap-space-16 sm:flex-row sm:items-start sm:gap-space-24"
    >
      <OfferThumb offer={offer} rider={false} />
      <div className="flex min-w-0 flex-1 flex-col gap-space-12">
        <h2 id="beschreibung" className="cdx-type-heading-h2 text-text-primary">
          {headline}
        </h2>
        {subline ? <p className="cdx-type-body-large text-text-primary">{subline}</p> : null}
        <ExpandCollapse lines={3}>
          {more.length > 0 ? `${more.join(' ')} ` : ''}
          {LOREM}
        </ExpandCollapse>
        {offer.highlights ? (
          <>
            <p className="cdx-type-label-strong text-text-primary">{offer.brand} bietet Ihnen:</p>
            <ul className="flex flex-col gap-space-8">
              {offer.highlights.map((highlight) => (
                <li key={highlight} className="flex items-start gap-space-8 cdx-type-body-medium text-text-primary">
                  <Icon name="checkmark" size="md" className="shrink-0 text-icon-primary" />
                  {highlight}
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>
    </section>
  );
}

/**
 * Sprungmarken der Detailseite: sehen aus wie Tabs (Unterstrich am gewählten Punkt), blenden aber nichts aus –
 * alle Abschnitte stehen untereinander, ein Klick springt zum Abschnitt. Ohne eigene Fläche.
 */
function Sprungmarken({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  const barRef = useRef<HTMLElement>(null);
  // Die Leiste dockt beim Scrollen direkt unter Kopf- und Kategorie-Zeile an; der gewählte Punkt folgt dem
  // Abschnitt, der gerade oben im Fenster steht.
  const [top, setTop] = useState(132);
  const ids = items.map((item) => item.id).join(',');
  useEffect(() => {
    const measure = () => {
      // Unterkante der angedockten Navigation: Unter 1000 px dockt die erste Kopfzeile nicht an (`--cdx-group-nav-head-row`).
      const header = document.querySelector<HTMLElement>('header.cdx-group-nav');
      const headRow = header ? parseFloat(getComputedStyle(header).getPropertyValue('--cdx-group-nav-head-row')) || 0 : 0;
      const offset = header ? header.offsetHeight - headRow : 0;
      setTop(offset);
      const bar = barRef.current?.offsetHeight ?? 48;
      document.documentElement.style.setProperty('--cb-anchor-offset', `${offset + bar}px`);
      return offset + bar;
    };
    let line = measure();
    const onScroll = () => {
      // Am Seitenende gilt der letzte Abschnitt, auch wenn er die Linie nicht mehr erreicht.
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let current = ids.split(',')[0];
      for (const id of ids.split(',')) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= line + 32) current = id;
      }
      void atEnd;
      setActive(current);
      // Angedockt, sobald die Leiste ihre Haftposition erreicht hat – dann wirft sie einen leichten Schatten nach unten.
      const barEl = barRef.current;
      if (barEl) barEl.toggleAttribute('data-docked', window.scrollY > 0 && barEl.getBoundingClientRect().top <= (parseFloat(getComputedStyle(barEl).top) || 0) + 1);
    };
    const onResize = () => {
      line = measure();
      onScroll();
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [ids]);
  return (
    <nav
      ref={barRef}
      aria-label="Abschnitte"
      className="cb-anchor-bar sticky z-[calc(var(--cdx-z-sticky)-2)] border-0 border-b border-solid border-divider-default bg-bg-canvas data-[docked]:shadow-[0_10px_14px_-10px_rgba(15,15,20,0.22)]"
      style={{ top }}
    >
      <ul className="m-0 flex list-none gap-space-24 overflow-x-auto overflow-y-hidden p-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((item) => (
          <li key={item.id} className="shrink-0">
            <a
              href={`#${item.id}`}
              aria-current={active === item.id ? 'location' : undefined}
              onClick={(event) => {
                // HashRouter: die Sprungmarke darf die Route nicht ändern.
                event.preventDefault();
                const section = document.getElementById(item.id);
                if (!section) return;
                // Der Abschnitt beginnt 16 px unter der angedockten Leiste – nie darunter verdeckt. Mobil blenden
                // Suche und Kategorien beim Herunterscrollen aus; die Leiste steht dann ganz oben.
                const bar = barRef.current?.offsetHeight ?? 48;
                const sectionTop = section.getBoundingClientRect().top + window.scrollY;
                const compact = window.matchMedia('(max-width: 999px)').matches;
                const docked = (hidden: boolean) => (hidden ? bar : top + bar) + 16;
                let target = sectionTop - docked(false);
                if (compact && target > window.scrollY) target = sectionTop - docked(true);
                window.scrollTo({ top: Math.max(0, target), behavior: 'smooth' });
              }}
              className={`block border-0 border-b-[3px] border-solid py-space-12 cdx-type-label-button-m no-underline ${
                active === item.id
                  ? 'border-text-primary !font-extrabold text-text-primary'
                  : 'border-transparent text-text-secondary hover:text-text-primary'
              }`}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Standort({ offer }: { offer: Offer }) {
  const navigate = useNavigate();
  const store = offer.store;
  if (!store) return null;
  return (
    <section aria-labelledby="standort" className="flex flex-col gap-space-16">
      <div className="flex flex-wrap items-center justify-between gap-space-12">
        <h2 id="standort" className="cdx-type-heading-h2 text-text-primary">
          In Ihrer Nähe: {formatDistance(store.distanceKm)}
        </h2>
        <Button
          variant="secondary"
          size="sm"
          iconRight={<Icon name="card" size="sm" />}
          onClick={() => navigate(paths.map, { state: { focus: offer.id } })}
        >
          Auf der Karte anzeigen
        </Button>
      </div>
      <MapCanvas
        image={mapImage}
        imageWidth={1200}
        imageHeight={1200}
        zoom={1.6}
        focus={{ ...store.map, key: offer.id }}
        label={`Karte: ${offer.brand} in Berlin-Mitte`}
        className="h-[280px] rounded-16 border border-border-subtle"
      >
        {() => (
          <MapMarker x={store.map.x} y={store.map.y} anchor="center">
            <span className="block -translate-y-1/2">
              <PlacePin label={offer.brand} />
            </span>
          </MapMarker>
        )}
      </MapCanvas>
    </section>
  );
}

/**
 * Angebotsdetail: `SectionHeader` (h1 mit Kicker) → Galerie → Sprungmarken → alle Abschnitte untereinander:
 * „Angebot" (Logo mit Rabatt, Headline, Subline, ausklappbarer Text), „Bedingungen", Kampagnen-Banner,
 * „Über die Marke" (Markenwand, wenn vorhanden), „Häufige Fragen" → Standort → weitere Angebote. Rechts die Sidenav
 * (Kaufoptionen, Hinweis, Merkliste, Bewertung); unter 1100 steht sie direkt unter dem Motiv.
 */
export function Angebotsdetail() {
  const { id } = useParams();
  const isDesktop = useIsDesktop();
  const offer = findOffer(id);

  if (!offer) return <NotFound />;

  const similar = similarOffers(offers, offer);
  const category = findCategory(offer.category);
  const conditions = offer.faqs.find((faq) => faq.question.startsWith('Welche Bedingungen'));
  const brands = offer.detail?.brands;

  return (
    <>
    <PageContainer aside={isDesktop ? <DetailSidebar offer={offer} /> : undefined}>
      {/* Mit Offer-Special-Reiter über der Seitenleiste beginnt der Inhalt auf Höhe der Karte (26 px tiefer), nicht des Reiters. */}
      <article
        aria-labelledby="angebot-titel"
        className={`flex flex-col gap-space-32 ${offer.special && isDesktop ? 'pt-[26px]' : ''}`}
      >
        {/* Titel und Galerie gehören zusammen: Die Bilder beginnen unmittelbar unter dem Markennamen. */}
        <div className="flex flex-col gap-space-12">
          <SectionHeader as="h1" id="angebot-titel" kicker={category?.label ?? 'Angebot'} title={offer.title} className="!mb-space-0" />
          <MetaRow offer={offer} />
          <Hero offer={offer} />
        </div>

        {/* Unter 1100 steht „Angebot nutzen" direkt unter dem Motiv statt am Seitenende. */}
        {!isDesktop ? <DetailSidebar offer={offer} /> : null}

        <Sprungmarken
          items={[
            { id: 'angebot', label: 'Angebotsdetails' },
            { id: 'bedingungen', label: 'Bedingungen' },
            ...(brands ? [{ id: 'marken', label: 'Über die Marke' }] : []),
            { id: 'fragen', label: 'Häufige Fragen' },
          ]}
        />

        <Intro offer={offer} />

        <section id="bedingungen" aria-labelledby="bedingungen-titel" className="flex scroll-mt-[calc(var(--cb-anchor-offset,180px)+16px)] flex-col gap-space-12">
          <SectionHeader as="h2" id="bedingungen-titel" title="Bedingungen" className="!mb-space-0" />
          {conditions ? <p className="cdx-type-body-medium text-text-secondary">{conditions.answer}</p> : null}
          <Alert
            variant="warning"
            title="Vertrauliche Firmenkonditionen"
            description={confidentialityNotice}
            role="note"
            // Weiches, rundes Hinweis-Icon (Kreis mit Ausrufezeichen) statt des kantigen Warndreiecks.
            icon={
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0 text-icon-primary">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
                <path d="M12 7.5v5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                <circle cx="12" cy="16.4" r="1.1" fill="currentColor" />
              </svg>
            }
          />
        </section>

        {offer.detail?.campaign ? (
          <DetailKampagnenBanner imageSrc={offer.detail.campaign} imageAlt={`${offer.brand}: ${offer.discountText}`} />
        ) : null}

        {brands ? (
          <section id="marken" aria-labelledby="marken-titel" className="flex scroll-mt-[calc(var(--cb-anchor-offset,180px)+16px)] flex-col">
            <SectionHeader as="h2" id="marken-titel" title="Unsere Marken" />
            <ul className="grid grid-cols-2 gap-space-12 sm:grid-cols-3 md:grid-cols-5">
              {brands.map((brand) => (
                <li key={brand.name} className="flex h-space-64 items-center justify-center rounded-16 bg-bg-surface p-space-12">
                  <img src={brand.logo} alt={brand.name} loading="lazy" className="max-h-full max-w-full object-contain" />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section id="fragen" aria-labelledby="faq" className="flex scroll-mt-[calc(var(--cb-anchor-offset,180px)+16px)] flex-col">
          <SectionHeader as="h2" id="faq" title="Häufige Fragen, schnell beantwortet" />
          <Accordion type="single" collapsible defaultValue="faq-0">
            {offer.faqs.map((faq, index) => (
              <AccordionItem key={faq.question} value={`faq-${index}`}>
                <AccordionTrigger>{faq.question}</AccordionTrigger>
                <AccordionContent>{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        <Standort offer={offer} />

      </article>
    </PageContainer>
    {/* Cross-Selling unter dem Seitenraster (volle Inhaltsbreite), mit mehr Abstand zum Seitenende; die Seitennavigation
        endet mit dem Angebot. */}
    <div className="mx-auto w-full px-[max(16px,calc((100%-var(--cdx-layout-container-max))/2))] md:px-[max(32px,calc((100%-var(--cdx-layout-container-max))/2))] pb-[72px] pt-space-32 md:pb-[104px] md:pt-space-48">
        {similar.length > 0 ? (
          <section aria-labelledby="aehnlich">
            <SectionHeader
              as="h2"
              id="aehnlich"
              title="Das könnte Ihnen auch gefallen"
              action={{ label: category ? `Alle Angebote in ${category.label}` : 'Alle Angebote', href: hashHref(paths.category(offer.category)) }}
            />
            {similar[0]!.format === 'fullsize' ? (
              <OfferFullsizeGrid offers={similar} label="Das könnte Ihnen auch gefallen" />
            ) : (
              <OfferGrid offers={similar} label="Das könnte Ihnen auch gefallen" />
            )}
          </section>
        ) : null}
    </div>
    </>
  );
}
