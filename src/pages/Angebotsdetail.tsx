import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  Button,
  DiscountBadge,
  ExpandCollapse,
  Icon,
  IconButton,
  Rating,
} from '@cb/ui';
import { PageContainer } from '../layout/PageContainer';
import { DetailSidebar, OfferBewertung, OfferHinweis } from '../components/DetailSidebar';
import { OfferCodes } from '../components/OfferCodes';
import { OfferGrid } from '../components/OfferCards';
import { ResponsiveDialog } from '../components/ResponsiveDialog';
import { MapCanvas } from '../components/map/MapCanvas';
import { MapMarker, PlacePin } from '../components/map/MapPins';
import { findCategory } from '../data/categories';
import { findOffer, offers, type Offer } from '../data/offers';
import { confidentialityNotice } from '../data/portal';
import { discountLabel, formatDistance } from '../lib/format';
import { similarOffers } from '../lib/offerQueries';
import { paths } from '../lib/paths';
import { useIsDesktop } from '../lib/useMediaQuery';
import { useBack } from '../lib/useBack';
import { usePortalState } from '../state/portal';
import mapImage from '../assets/maps/duesseldorf.jpg';
import { NotFound } from './NotFound';

function MetaRow({ offer }: { offer: Offer }) {
  const category = findCategory(offer.category);
  return (
    <ul className="flex flex-wrap items-center gap-x-space-16 gap-y-space-8 cdx-type-meta-strong text-text-primary">
      <li className="flex items-center gap-space-4">
        <Icon name="calendar/outline" size="sm" />
        {offer.duration === 'dauerhaft' ? 'dauerhaft gültig' : offer.duration}
      </li>
      {offer.store ? (
        <li className="flex items-center gap-space-4">
          <Icon name="location-pin/outline" size="sm" />
          {formatDistance(offer.store.distanceKm)}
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

function Standort({ offer }: { offer: Offer }) {
  const navigate = useNavigate();
  const store = offer.store;
  if (!store) return null;
  return (
    <section aria-labelledby="standort" className="flex flex-col gap-space-16">
      <h2 id="standort" className="cdx-type-heading-h2 text-text-primary">
        Standort
      </h2>
      <div className="grid grid-cols-1 gap-space-16 md:grid-cols-2">
        <div className="flex flex-col gap-space-16 rounded-16 border border-border-subtle bg-bg-surface p-space-16">
          <div className="flex flex-col gap-space-8">
            <h3 className="cdx-type-heading-h4 text-text-primary">{store.name}</h3>
            <p className="flex items-start gap-space-8 cdx-type-body-medium text-text-primary">
              <Icon name="location-pin/outline" size="md" className="shrink-0" />
              <span>
                {store.street}
                <br />
                {store.zipCity}
              </span>
            </p>
            <p className="flex items-center gap-space-8 cdx-type-body-medium text-text-primary">
              <Icon name="external-link" size="md" className="shrink-0" />
              <span>{offer.website}</span>
            </p>
            <p className="cdx-type-body-medium text-text-secondary">
              Telefon <span className="tabular-nums text-text-primary">{store.phone}</span>
            </p>
          </div>
          <Accordion type="single" collapsible>
            <AccordionItem value="zeiten">
              <AccordionTrigger>Öffnungszeiten</AccordionTrigger>
              <AccordionContent>
                <dl className="grid grid-cols-[auto_1fr] gap-x-space-16 gap-y-space-4">
                  {store.hours.map((entry) => (
                    <div key={entry.days} className="contents">
                      <dt>{entry.days}</dt>
                      <dd className="tabular-nums text-text-primary">{entry.time}</dd>
                    </div>
                  ))}
                </dl>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
          <Button
            variant="secondary"
            iconRight={<Icon name="card" size="md" />}
            onClick={() => navigate(paths.map, { state: { focus: offer.id } })}
          >
            Auf der Karte anzeigen
          </Button>
        </div>
        <MapCanvas
          image={mapImage}
          imageWidth={402}
          imageHeight={764}
          zoom={1.5}
          focus={{ ...store.map, key: offer.id }}
          label={`Karte: ${store.name}`}
          className="h-[320px] rounded-16 border border-border-subtle md:h-full md:min-h-[320px]"
        >
          {() => (
            <MapMarker x={store.map.x} y={store.map.y} anchor="center">
              <span className="block -translate-y-1/2">
                <PlacePin label={store.name} />
              </span>
            </MapMarker>
          )}
        </MapCanvas>
      </div>
    </section>
  );
}

function RateDialog({ offer, open, onClose }: { offer: Offer; open: boolean; onClose: () => void }) {
  const { ratings, rate } = usePortalState();
  const [value, setValue] = useState(ratings[offer.id] ?? 0);
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      title="Wie gefällt Ihnen das Angebot?"
      description={`Ihre Bewertung hilft Kolleg:innen, gute Angebote von ${offer.brand} zu finden.`}
      sheetHeight="m"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Abbrechen
          </Button>
          <Button
            disabled={value === 0}
            onClick={() => {
              rate(offer.id, value);
              onClose();
            }}
          >
            Bewertung speichern
          </Button>
        </>
      }
    >
      <Rating size="lg" value={value} onValueChange={setValue} aria-label={`Angebot von ${offer.brand} bewerten`} />
    </ResponsiveDialog>
  );
}

/**
 * Angebotsdetail (Figma cb-App „APP_Karte_Angebote" · Drag-Sheet-Detail, Desktop mit der
 * Sidebar-Konfiguration „Angebotsdetail Vorteilsportal"): Titel, Motiv mit Rabatt, Beschreibung,
 * „Was uns an dem Angebot gefällt", Häufige Fragen, Angebot nutzen (Vorteilscodes), Standort.
 */
export function Angebotsdetail() {
  const { id } = useParams();
  const back = useBack();
  const isDesktop = useIsDesktop();
  const { isBookmarked, toggleBookmark } = usePortalState();
  const [rateOpen, setRateOpen] = useState(false);
  const offer = findOffer(id);

  if (!offer) return <NotFound />;

  const bookmarked = isBookmarked(offer.id);
  const scrollToCodes = () => document.getElementById('angebot-nutzen')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const nutzenSection = (
    <section id="angebot-nutzen" aria-labelledby="angebot-nutzen-titel" className="flex flex-col gap-space-16">
      <h2 id="angebot-nutzen-titel" className="cdx-type-heading-h2 text-text-primary">
        Angebot nutzen
      </h2>
      <Alert variant="warning" title={confidentialityNotice.title} description={confidentialityNotice.description} role="note" />
      {isDesktop ? (
        <p className="cdx-type-body-medium text-text-secondary">
          Ihre persönlichen Vorteilscodes generieren Sie rechts unter „Ihre Vorteilscodes“. Jeder Code lässt sich pro
          Option einmal erzeugen und danach jederzeit erneut kopieren.
        </p>
      ) : (
        <div className="flex flex-col gap-space-24 rounded-24 border border-border-subtle bg-bg-surface p-space-16">
          <OfferCodes offer={offer} />
          <OfferHinweis offer={offer} />
        </div>
      )}
    </section>
  );

  return (
    <>
      <PageContainer
        className="pt-space-24 lg:pt-space-32"
        aside={isDesktop ? <DetailSidebar offer={offer} /> : undefined}
      >
        <article aria-labelledby="angebot-titel" className="flex flex-col gap-space-40">
          <div className="flex flex-col gap-space-24">
            {isDesktop ? (
              <div>
                <Button variant="tertiary" size="sm" iconLeft={<Icon name="arrow-left" size="sm" />} onClick={back}>
                  Zurück
                </Button>
              </div>
            ) : null}
            <header className="flex flex-col gap-space-12">
              <h1 id="angebot-titel" className="font-headline text-type-heading-h2 text-text-primary sm:text-type-heading-h1">
                {offer.brand} – {offer.title}
              </h1>
              <MetaRow offer={offer} />
            </header>

            <figure className="relative">
              <img
                src={offer.image}
                alt={`Werbemotiv ${offer.brand}`}
                className="block aspect-[16/9] w-full rounded-24 object-cover"
              />
              <IconButton
                variant="glass"
                size="sm"
                label={bookmarked ? 'Von der Merkliste entfernen' : 'Auf die Merkliste'}
                aria-pressed={bookmarked}
                icon={<Icon name={bookmarked ? 'bookmark/filled' : 'bookmark/outline'} size="md" />}
                onClick={() => toggleBookmark(offer.id)}
                className="absolute right-space-16 top-space-16"
              />
              <DiscountBadge
                discount={offer.discount}
                size="lg"
                surface={isDesktop ? 'card' : 'page'}
                className="absolute bottom-space-0 right-space-0 translate-y-space-20"
              />
            </figure>
          </div>

          <section aria-labelledby="beschreibung" className="flex flex-col gap-space-12">
            <h2 id="beschreibung" className="cdx-type-heading-h3 text-text-primary">
              Sichern Sie sich {discountLabel(offer.discount)}!
            </h2>
            <ExpandCollapse lines={3}>{offer.description}</ExpandCollapse>
          </section>

          {!isDesktop ? nutzenSection : null}

          <section
            aria-labelledby="highlights"
            className="flex flex-col gap-space-16 rounded-24 bg-brand-light-sky-100 p-space-24"
          >
            <h2 id="highlights" className="cdx-type-heading-h4 text-text-primary">
              Was uns an dem Angebot gefällt
            </h2>
            <ul className="flex flex-col gap-space-12">
              {offer.highlights.map((highlight) => (
                <li key={highlight} className="flex items-start gap-space-8 cdx-type-body-medium text-text-primary">
                  <Icon name="checkmark-circle" size="md" className="mt-px shrink-0 text-icon-primary" />
                  {highlight}
                </li>
              ))}
            </ul>
            <Button variant="secondary-ghost" onClick={() => setRateOpen(true)} className="w-full">
              Wie gefällt Ihnen das Angebot?
            </Button>
          </section>

          <section aria-labelledby="faq" className="flex flex-col gap-space-16">
            <h2 id="faq" className="cdx-type-heading-h2 text-text-primary">
              Häufige Fragen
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

          {isDesktop ? nutzenSection : null}

          <Standort offer={offer} />

          {!isDesktop ? (
            <div className="rounded-24 bg-neutral-50 px-space-16 py-space-24">
              <OfferBewertung offer={offer} />
            </div>
          ) : null}

          <section aria-labelledby="aehnlich" className="flex flex-col gap-space-24">
            <h2 id="aehnlich" className="cdx-type-heading-h2 text-text-primary">
              Das könnte Ihnen auch gefallen
            </h2>
            <OfferGrid offers={similarOffers(offers, offer)} />
          </section>
        </article>
      </PageContainer>

      {!isDesktop ? (
        <aside
          aria-label="Schnellaktionen"
          className="fixed inset-x-space-0 bottom-[calc(85px+env(safe-area-inset-bottom,0px))] z-sticky flex gap-space-8 bg-bg-canvas px-space-16 pb-space-12 pt-space-8"
        >
          <Button size="lg" className="flex-1" iconRight={<Icon name="percent-discount" size="lg" />} onClick={scrollToCodes}>
            Angebot nutzen
          </Button>
          <IconButton
            variant="secondary"
            size="lg"
            label={bookmarked ? 'Von der Merkliste entfernen' : 'Auf die Merkliste'}
            aria-pressed={bookmarked}
            icon={<Icon name={bookmarked ? 'bookmark/filled' : 'bookmark/outline'} size="lg" />}
            onClick={() => toggleBookmark(offer.id)}
          />
        </aside>
      ) : null}

      <RateDialog key={`${offer.id}-${rateOpen}`} offer={offer} open={rateOpen} onClose={() => setRateOpen(false)} />
    </>
  );
}
