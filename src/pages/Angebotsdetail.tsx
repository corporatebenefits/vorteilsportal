import { useNavigate, useParams } from 'react-router-dom';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  BackLink,
  Button,
  DetailKampagnenBanner,
  DiscountBadge,
  Icon,
  IconButton,
  SectionHeader,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@cb/ui';
import { PageContainer } from '../layout/PageContainer';
import { DetailSidebar } from '../components/DetailSidebar';
import { OfferFullsizeGrid, OfferGrid } from '../components/OfferCards';
import { MapCanvas } from '../components/map/MapCanvas';
import { MapMarker, PlacePin } from '../components/map/MapPins';
import { findCategory } from '../data/categories';
import { findOffer, offers, type Offer } from '../data/offers';
import { confidentialityNotice } from '../data/portal';
import { formatDaysLeft, formatDistance } from '../lib/format';
import { similarOffers } from '../lib/offerQueries';
import { hashHref, paths } from '../lib/paths';
import { useBack } from '../lib/useBack';
import { useIsDesktop } from '../lib/useMediaQuery';
import { usePortalState } from '../state/portal';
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

/** Motiv der Detailseite: eigenes Motiv, sonst das Banner in seinem Format — nie beschnitten. */
function Hero({ offer }: { offer: Offer }) {
  const { isBookmarked, toggleBookmark } = usePortalState();
  const bookmarked = isBookmarked(offer.id);
  const src = offer.detail?.hero ?? offer.image;
  if (!src) return null;
  const aspect = offer.detail?.hero ? 'aspect-[280/170]' : offer.format === 'bigsize' ? 'aspect-[196/151]' : 'aspect-[318/151]';
  return (
    <figure className={offer.format === 'bigsize' && !offer.detail?.hero ? 'relative max-w-[480px]' : 'relative max-w-[640px]'}>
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
        {offer.discount ? <DiscountBadge discount={offer.discount} size="lg" border="canvas" /> : null}
      </div>
      <div className="flex flex-col gap-space-12">
        <h2 id="beschreibung" className="cdx-type-heading-h2 text-text-primary">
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
 * Angebotsdetail nach der Seitenvorlage von @cb/ui: `BackLink` → `SectionHeader` (h1 mit Kicker) →
 * Motiv → Tabs „Angebot" (Logo mit Rabatt, Text, Kampagnen-Banner, Häufige Fragen), „Über die Marke"
 * (Markenwand, wenn vorhanden) und „Bedingungen" → weitere Angebote. Rechts die Sidenav
 * (Kaufoptionen, Hinweis, Merkliste, Bewertung); unter 1100 steht sie direkt unter dem Motiv.
 */
export function Angebotsdetail() {
  const { id } = useParams();
  const back = useBack();
  const isDesktop = useIsDesktop();
  const offer = findOffer(id);

  if (!offer) return <NotFound />;

  const similar = similarOffers(offers, offer);
  const category = findCategory(offer.category);
  const conditions = offer.faqs.find((faq) => faq.question.startsWith('Welche Bedingungen'));
  const brands = offer.detail?.brands;

  return (
    <PageContainer aside={isDesktop ? <DetailSidebar offer={offer} /> : undefined}>
      <article aria-labelledby="angebot-titel" className="flex flex-col gap-space-32">
        <BackLink
          href={hashHref(paths.category(offer.category))}
          onBack={(event) => {
            event.preventDefault();
            back();
          }}
        />

        <div className="flex flex-col gap-space-12">
          <SectionHeader as="h1" id="angebot-titel" kicker={category?.label ?? 'Angebot'} title={offer.title} className="mb-0" />
          <MetaRow offer={offer} />
        </div>

        <Hero offer={offer} />

        {/* Unter 1100 steht „Angebot nutzen" direkt unter dem Motiv statt am Seitenende. */}
        {!isDesktop ? <DetailSidebar offer={offer} /> : null}

        <Tabs defaultValue="angebot">
          <TabsList size="md" className="max-w-full overflow-x-auto">
            <TabsTrigger value="angebot">Angebot</TabsTrigger>
            {brands ? <TabsTrigger value="marken">Über die Marke</TabsTrigger> : null}
            <TabsTrigger value="bedingungen">Bedingungen</TabsTrigger>
          </TabsList>

          <TabsContent value="angebot" className="flex flex-col gap-space-32 pt-space-24">
            <Intro offer={offer} />

            {offer.detail?.campaign ? (
              <DetailKampagnenBanner imageSrc={offer.detail.campaign} imageAlt={`${offer.brand}: ${offer.discountText}`} />
            ) : null}

            <section aria-labelledby="faq" className="flex flex-col">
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
          </TabsContent>

          {brands ? (
            <TabsContent value="marken" className="flex flex-col pt-space-24">
              <SectionHeader as="h2" title="Unsere Marken" />
              <ul className="grid grid-cols-2 gap-space-12 sm:grid-cols-3 md:grid-cols-5">
                {brands.map((brand) => (
                  <li
                    key={brand.name}
                    className="flex h-space-64 items-center justify-center rounded-8 border border-border-subtle bg-bg-surface p-space-12"
                  >
                    <img src={brand.logo} alt={brand.name} loading="lazy" className="max-h-full max-w-full object-contain" />
                  </li>
                ))}
              </ul>
            </TabsContent>
          ) : null}

          <TabsContent value="bedingungen" className="flex flex-col gap-space-24 pt-space-24">
            <Alert variant="info" title="Vertrauliche Firmenkonditionen" description={confidentialityNotice} role="note" />
            {conditions ? <p className="cdx-type-body-medium text-text-secondary">{conditions.answer}</p> : null}
          </TabsContent>
        </Tabs>

        <Standort offer={offer} />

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
      </article>
    </PageContainer>
  );
}
