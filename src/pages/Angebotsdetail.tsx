import { useNavigate, useParams } from 'react-router-dom';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  Button,
  DetailKampagnenBanner,
  DiscountBadge,
  Icon,
  IconButton,
  OfferSpecial,
} from '@cb/ui';
import { PageContainer } from '../layout/PageContainer';
import { DetailSidebar, OfferBewertung, OfferHinweis } from '../components/DetailSidebar';
import { OfferCodes } from '../components/OfferCodes';
import { OfferFullsizeGrid, OfferGrid } from '../components/OfferCards';
import { MapCanvas } from '../components/map/MapCanvas';
import { MapMarker, PlacePin } from '../components/map/MapPins';
import { findCategory } from '../data/categories';
import { findOffer, offers, type Offer } from '../data/offers';
import { confidentialityNotice } from '../data/portal';
import { formatDaysLeft, formatDistance } from '../lib/format';
import { similarOffers } from '../lib/offerQueries';
import { paths } from '../lib/paths';
import { useIsDesktop } from '../lib/useMediaQuery';
import { useBack } from '../lib/useBack';
import { usePortalState } from '../state/portal';
import mapImage from '../assets/maps/berlin-mitte.jpg';
import { NotFound } from './NotFound';

function MetaRow({ offer }: { offer: Offer }) {
  const category = findCategory(offer.category);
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
      {category ? (
        <li className="flex items-center gap-space-4">
          <Icon name="label" size="sm" />
          {category.label}
        </li>
      ) : null}
    </ul>
  );
}

/** Motiv der Detailseite: eigenes Motiv, sonst das Banner in seinem Format — nie beschnitten. */
function Hero({ offer }: { offer: Offer }) {
  const { isBookmarked, toggleBookmark } = usePortalState();
  const bookmarked = isBookmarked(offer.id);
  const src = offer.detail?.hero ?? offer.image;
  if (!src) return null;
  const aspect = offer.detail?.hero ? 'aspect-[280/170]' : offer.format === 'bigsize' ? 'aspect-[196/151]' : 'aspect-[318/151]';
  return (
    <figure className={offer.format === 'bigsize' && !offer.detail?.hero ? 'relative max-w-[480px]' : 'relative'}>
      <img src={src} alt={`Motiv zum Angebot von ${offer.brand}`} className={`block w-full rounded-24 object-cover ${aspect}`} />
      <IconButton
        variant="glass"
        size="sm"
        label={bookmarked ? 'Von der Merkliste entfernen' : 'Auf die Merkliste'}
        aria-pressed={bookmarked}
        icon={<Icon name={bookmarked ? 'bookmark/filled' : 'bookmark/outline'} size="md" />}
        onClick={() => toggleBookmark(offer.id)}
        className="absolute right-space-16 top-space-16"
      />
    </figure>
  );
}

/** Logo und Rabatt links, Angebotstext rechts; mobil gestapelt. */
function Intro({ offer }: { offer: Offer }) {
  const headline = offer.discount
    ? `Erhalten Sie ${offer.discountText} bei ${offer.brand}!`
    : `Ihre Sonderkonditionen bei ${offer.brand}`;
  return (
    <section aria-labelledby="beschreibung" className="grid grid-cols-1 gap-space-24 md:grid-cols-[200px_minmax(0,1fr)] md:gap-space-32">
      <div className="flex flex-row items-center gap-space-16 md:flex-col md:items-center md:gap-space-24 md:pt-space-8">
        {offer.logo ? (
          <div className="flex h-space-72 w-[160px] items-center justify-center rounded-8 border border-border-subtle bg-bg-surface p-space-8 md:w-full">
            <img src={offer.logo} alt={`Logo ${offer.brand}`} className="max-h-full max-w-full object-contain" />
          </div>
        ) : null}
        {offer.discount ? <DiscountBadge discount={offer.discount} size="lg" className="ring-0" /> : null}
      </div>
      <div className="flex flex-col gap-space-12">
        <h2 id="beschreibung" className="cdx-type-heading-h3 text-text-primary">
          {headline}
        </h2>
        {offer.description.map((paragraph) => (
          <p key={paragraph} className="cdx-type-body-medium text-text-secondary">
            {paragraph}
          </p>
        ))}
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

function Standort({ offer }: { offer: Offer }) {
  const navigate = useNavigate();
  const store = offer.store;
  if (!store) return null;
  return (
    <section aria-labelledby="standort" className="flex flex-col gap-space-16">
      <div className="flex flex-wrap items-center justify-between gap-space-12">
        <h2 id="standort" className="cdx-type-heading-h3 text-text-primary">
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
 * Angebotsdetail: Marke, Motiv, Logo mit Rabatt und Angebotstext, Kampagnen-Banner, Markenwand,
 * „Häufige Fragen, schnell beantwortet" und der Hinweis auf vertrauliche Konditionen. Rechts die
 * Sidebar-Konfiguration „Angebotsdetail Vorteilsportal" (Kaufoptionen, Hinweis, Merkliste,
 * Bewertung); mobil stehen die Vorteilscodes direkt unter dem Angebotstext.
 */
export function Angebotsdetail() {
  const { id } = useParams();
  const back = useBack();
  const isDesktop = useIsDesktop();
  const offer = findOffer(id);

  if (!offer) return <NotFound />;

  const similar = similarOffers(offers, offer);

  return (
    <PageContainer className="pt-space-8 lg:pt-space-32" aside={isDesktop ? <DetailSidebar offer={offer} /> : undefined}>
      <article aria-labelledby="angebot-titel" className="flex flex-col gap-space-40">
        <div className="flex flex-col gap-space-24">
          {isDesktop ? (
            <div>
              <Button variant="tertiary" size="sm" iconLeft={<Icon name="arrow-left" size="sm" />} onClick={back}>
                Zurück
              </Button>
            </div>
          ) : null}
          <header className="flex flex-col items-start gap-space-12">
            {offer.special && !isDesktop ? (
              <div className="-mb-space-8 [&>*]:pb-space-8">
                <OfferSpecial type={offer.special.type}>{offer.special.label}</OfferSpecial>
              </div>
            ) : null}
            <h1 id="angebot-titel" className="font-headline text-type-heading-h2 text-text-primary sm:text-type-heading-h1">
              {offer.title}
            </h1>
            <MetaRow offer={offer} />
          </header>
          <Hero offer={offer} />
        </div>

        <Intro offer={offer} />

        {!isDesktop ? (
          <section
            id="angebot-nutzen"
            aria-label="Angebot nutzen"
            className="flex flex-col gap-space-24 rounded-24 border border-border-subtle bg-bg-surface p-space-16"
          >
            <OfferCodes offer={offer} />
            <OfferHinweis offer={offer} />
          </section>
        ) : null}

        {offer.detail?.campaign ? (
          <DetailKampagnenBanner imageSrc={offer.detail.campaign} imageAlt={`${offer.brand}: ${offer.discountText}`} />
        ) : null}

        {offer.detail?.brands ? (
          <section aria-labelledby="marken" className="flex flex-col gap-space-16">
            <h2 id="marken" className="cdx-type-heading-h3 text-text-primary">
              Unsere Marken
            </h2>
            <ul className="grid grid-cols-2 gap-space-12 sm:grid-cols-3 md:grid-cols-5">
              {offer.detail.brands.map((brand) => (
                <li
                  key={brand.name}
                  className="flex h-space-64 items-center justify-center rounded-8 border border-border-subtle bg-bg-surface p-space-12"
                >
                  <img src={brand.logo} alt={brand.name} loading="lazy" className="max-h-full max-w-full object-contain" />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section aria-labelledby="faq" className="flex flex-col gap-space-16">
          <h2 id="faq" className="cdx-type-heading-h3 text-text-primary">
            Häufige Fragen, schnell beantwortet
          </h2>
          <Accordion type="single" collapsible defaultValue="faq-0">
            {offer.faqs.map((faq, index) => (
              <AccordionItem key={faq.question} value={`faq-${index}`}>
                <AccordionTrigger>{faq.question}</AccordionTrigger>
                <AccordionContent>{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        <Alert variant="info" description={confidentialityNotice} role="note" />

        <Standort offer={offer} />

        {!isDesktop ? (
          <div className="rounded-24 bg-neutral-50 px-space-16 py-space-24">
            <OfferBewertung offer={offer} />
          </div>
        ) : null}

        {similar.length > 0 ? (
          <section aria-labelledby="aehnlich" className="flex flex-col gap-space-24">
            <h2 id="aehnlich" className="cdx-type-heading-h3 text-text-primary">
              Das könnte Ihnen auch gefallen
            </h2>
            {similar[0]!.format === 'fullsize' ? <OfferFullsizeGrid offers={similar} /> : <OfferGrid offers={similar} />}
          </section>
        ) : null}
      </article>
    </PageContainer>
  );
}
