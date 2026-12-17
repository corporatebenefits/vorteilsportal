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
  DiscountBadge,
  Icon,
  IconButton,
  OfferSpecial,
  SectionHeader,
  SidebarBookmark,
} from '@cb/ui';
import { OfferCodes } from '../components/OfferCodes';
import { RiderWithDuration, SPECIAL_LABELS } from '../components/OfferCards';
import { usePortalState } from '../state/portal';
import { Sprungmarken } from '../components/Sprungmarken';
import { PageContainer } from '../layout/PageContainer';
import { DetailSidebar } from '../components/DetailSidebar';
import { OfferGallery } from '../components/OfferGallery';
import { FaqAnswer } from '../components/FaqAnswer';
import { linkify } from '../lib/linkify';
import { OfferFullsizeGrid } from '../components/OfferCards';
import { MapCanvas } from '../components/map/MapCanvas';
import { MapMarker, PlacePin } from '../components/map/MapPins';
import { findCategory } from '../data/categories';
import { findOffer, offerImages, offers, type Offer } from '../data/offers';
import type { OfferBlock } from '../data/offerTexts';
import { confidentialityNotice } from '../data/portal';
import { formatDaysLeft, formatDaysLeftShort, formatDistance } from '../lib/format';
import { similarOffers } from '../lib/offerQueries';
import { hashHref, paths } from '../lib/paths';
import { useIsDesktop, useIsTablet } from '../lib/useMediaQuery';
import mapImage from '../assets/maps/berlin-mitte.jpg';
import { NotFound } from './NotFound';

/**
 * Zeile unter dem Titel: Restlaufzeit einer befristeten Aktion. Entfernungen stehen hier nicht. Hat das Angebot ein
 * Offer Special, steht die Restlaufzeit stattdessen rechts neben dessen Reiter an der Seitennavigation.
 */
function MetaRow({ offer }: { offer: Offer }) {
  if (offer.daysLeft === undefined || offer.special) return null;
  return (
    <ul className="m-0 flex list-none flex-wrap items-center gap-x-space-16 gap-y-space-8 p-0 cdx-type-meta-strong text-text-primary">
      <li className="flex items-center gap-space-4">
        <Icon name="alarm" size="sm" />
        {formatDaysLeft(offer.daysLeft)}
      </li>
    </ul>
  );
}

/** Bilder der Detailseite als Galerie: gewähltes Bild groß, alle Bilder daneben, Wechsel wie ein Karussell. */
function Hero({ offer, bleed = false, badge = false }: { offer: Offer; bleed?: boolean; badge?: boolean }) {
  return (
    <OfferGallery
      images={offerImages(offer)}
      brand={offer.brand}
      bleed={bleed}
      // Mobil: Discount-Badge unten rechts am Bild wie am Fullsize-Banner (sonst an der Seitennavigation).
      badge={badge && offer.discount ? <span className="inline-flex rounded-pill bg-bg-canvas p-[6px]"><DiscountBadge discount={offer.discount} size="lg" border="canvas" className="!h-[36px] !border-0 shadow-[0_2px_6px_rgba(0,0,0,0.18)] [[data-cdx-mode=dark]_&]:shadow-[0_2px_8px_rgba(0,0,0,0.7)]" /></span> : undefined}
    />
  );
}

/**
 * Mobil (unter 760) statt der Seitennavigation: nur die Gutscheincodes mit Serviceinformationen, darunter die
 * Merkliste – auf weißer Fläche mit Offer-Special-Reiter; das Badge sitzt am Bild.
 */
/** Mobil: „Angebot nutzen" fest am unteren Viewport-Rand, schon im ersten Viewport sichtbar und über dem Inhalt liegend.
 *  Führt zu den Gutscheincodes und blendet sich aus, solange deren Abschnitt im Bild ist. */
function AngebotNutzenMobil() {
  const [nearTarget, setHidden] = useState(false);
  const [overBar, setOverBar] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const hidden = nearTarget || overBar;
  // Große Tablets: Würde der Button auf der Sprungmarken-Leiste liegen und sie verdecken, bleibt er weg. Über dem Text
  // darunter (oder dem Bild darüber) darf er liegen. Gemessen an seiner festen Lage am unteren Rand, nicht am
  // ausgeblendeten Zustand.
  useEffect(() => {
    const check = () => {
      const bar = document.querySelector('.cb-anchor-bar');
      const wrap = wrapRef.current;
      if (!bar || !wrap) return;
      const r = bar.getBoundingClientRect();
      const ctaTop = window.innerHeight - wrap.offsetHeight;
      setOverBar(r.bottom > ctaTop && r.top < window.innerHeight);
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, []);
  useEffect(() => {
    // Ausgeblendet, solange die Gutscheincodes oder der Footer im Bild sind – dort hat der Button keine Aufgabe und
    // würde Links verdecken.
    const targets = [document.getElementById('gutscheincodes'), document.querySelector('footer')].filter(Boolean) as Element[];
    if (!targets.length || typeof IntersectionObserver === 'undefined') return;
    const visible = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target);
          else visible.delete(e.target);
        }
        setHidden(visible.size > 0);
      },
      { rootMargin: '0px 0px -80px 0px' },
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);
  // Gleicher Sprung wie über die Sprungmarke „Gutscheincodes“: Abschnitt 16 px unter der angedockten Leiste.
  const go = () => {
    const link = document.querySelector<HTMLAnchorElement>('.cb-anchor-bar a[href="#gutscheincodes"]');
    if (link) link.click();
    else document.getElementById('gutscheincodes')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  return (
    <div
      ref={wrapRef}
      data-angebot-nutzen
      aria-hidden={hidden || undefined}
      className={`fixed inset-x-0 bottom-0 z-[calc(var(--cdx-z-sticky)-1)] px-space-16 pb-[calc(16px+env(safe-area-inset-bottom))] pt-space-12 transition-[opacity,transform] duration-300 ${
        hidden ? 'pointer-events-none translate-y-full opacity-0' : 'opacity-100'
      }`}
    >
      <Button
        variant="primary"
        size="xl"
        iconRight={<Icon name="arrow-down" size="sm" className="cb-pfeil-bounce" />}
        className="mx-auto flex w-full max-w-[300px] shadow-[0_6px_20px_rgba(0,0,0,0.25)]"
        tabIndex={hidden ? -1 : undefined}
        onClick={go}
      >
        Angebot nutzen
      </Button>
    </div>
  );
}

function GutscheincodesMobil({ offer }: { offer: Offer }) {
  const { isBookmarked, toggleBookmark } = usePortalState();
  return (
    <section
      id="gutscheincodes"
      aria-label="Gutscheincodes"
      // Weiße Fläche über die ganze Viewport-Breite, nur oben links gerundet, Schatten nur nach oben. Unten 40 Innenabstand,
      // und ebenso 40 bis zur Überschrift „Bedingungen“ (Abstand der Spalte 32 + 24 Oberkante, hier 16 zurückgenommen). Mit Offer
      // Special hängt der Reiter oben links an der Fläche (sie liegt auf seinem unteren Teil, sichtbar bleiben 28 px).
      className="-mx-space-16 -mb-space-16 mt-space-24 flex scroll-mt-[calc(var(--cb-anchor-offset,180px)+16px)] flex-col items-start"
    >
      {offer.special ? (
        <OfferSpecial className="cb-light" type={offer.special.type} {...(offer.special.type === 'neu' ? { level: 'low' as const } : {})}>
          {offer.daysLeft !== undefined ? (
            <RiderWithDuration label={offer.special.label ?? SPECIAL_LABELS[offer.special.type] ?? ''} duration={formatDaysLeftShort(offer.daysLeft)} />
          ) : (
            offer.special.label
          )}
        </OfferSpecial>
      ) : null}
      <div
        className={`relative flex w-full flex-col rounded-tl-24 bg-bg-surface px-space-24 pb-space-40 pt-space-24 shadow-[0_-8px_20px_-6px_rgba(0,0,0,0.2)] ${offer.special ? '-mt-[28px]' : ''}`}
      >
        <OfferCodes offer={offer} />
        <SidebarBookmark className="mt-space-32" bookmarked={isBookmarked(offer.id)} onToggle={() => toggleBookmark(offer.id)} />
      </div>
    </section>
  );
}

/**
 * Textspalte der Detailseite: Bedingungen, Marken, häufige Fragen und Standort beginnen wie Beschreibung und
 * Kampagnenbild rechts vom Markenlogo (Logo 140 + Abstand 24) – die Spalte unter dem Logo bleibt leer. Unter 760
 * steht das Logo über dem Text, dort gilt die ganze Breite.
 */
const TEXT_COLUMN = '';

/** Ein Textblock der Detailseite: Absatz, hervorgehobener Einstieg (fett) oder Liste mit optionaler Überschrift. */
function TextBlock({ block }: { block: OfferBlock }) {
  if (typeof block === 'string') return <p className="m-0 mt-space-12 first:mt-space-0">{linkify(block)}</p>;
  if ('lead' in block) return <p className="m-0 mt-space-12 font-bold text-text-primary first:mt-space-0">{block.lead}</p>;
  return (
    <div className="mt-space-12 first:mt-space-0">
      {block.title ? <p className="m-0 mb-space-8 font-bold text-text-primary">{block.title}</p> : null}
      <ul className="m-0 flex list-disc flex-col gap-space-4 pl-space-20">
        {block.list.map((item) => (
          <li key={item}>{linkify(item)}</li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Logo mit Discount-Badge wie in den Listenzeilen der Kategorieseite (ohne Rahmen, `radius/16`, Badge zur Hälfte
 * auf der Unterkante) links, rechts die Headline des Angebots und der Angebotstext: Der erste Block steht immer
 * ganz da, der Rest klappt aus (`expand-collapse`) – Angebotstexte reichen von zwei Absätzen bis zu langen Listen.
 */
function Intro({ offer }: { offer: Offer }) {
  const [first, ...more] = offer.body;
  // Ein einzelner kurzer Absatz steht ganz da – „Mehr anzeigen" hätte nichts auszuklappen.
  const short = more.length === 1 && typeof more[0] === 'string' && more[0].length < 320;
  return (
    <section
      id="angebot"
      aria-labelledby="beschreibung"
      className="flex scroll-mt-[calc(var(--cb-anchor-offset,180px)+16px)] flex-col gap-space-16 sm:flex-row sm:items-start sm:gap-space-24"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-space-12">
        {first ? (
          <div className={typeof first === 'string' ? 'cdx-type-body-large text-text-primary' : 'cdx-type-body-medium text-text-primary'}>
            <TextBlock block={first} />
          </div>
        ) : null}
        {short ? (
          <div className="cdx-type-body-medium text-text-secondary">
            <TextBlock block={more[0]!} />
          </div>
        ) : more.length > 0 ? (
          <ExpandCollapse key={offer.id} lines={3}>
            {more.map((block, index) => (
              <TextBlock key={index} block={block} />
            ))}
          </ExpandCollapse>
        ) : null}
        {/* Kampagnenbild: unter dem beschreibenden Text und genau so breit wie er – die Spalte unter dem Logo bleibt leer. */}
        {offer.detail?.campaign ? (
          <DetailKampagnenBanner
            imageSrc={offer.detail.campaign}
            imageAlt={`${offer.brand}: ${offer.discountText}`}
            className="mt-space-12"
          />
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
    <section aria-labelledby="standort" className={`${TEXT_COLUMN} flex flex-col gap-space-16`}>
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
 * Angebotsdetail: Titelzeile (Logo mit Rabatt, Markenname, Headline) → Galerie → Sprungmarken → alle Abschnitte untereinander:
 * „Angebot" (Logo mit Rabatt, Headline, Subline, ausklappbarer Text), „Bedingungen", Kampagnen-Banner,
 * „Über die Marke" (Markenwand, wenn vorhanden), „Häufige Fragen" → Standort → weitere Angebote. Rechts die Sidenav
 * (Kaufoptionen, Hinweis, Merkliste, Bewertung); unter 1100 steht sie direkt unter dem Motiv.
 */
export function Angebotsdetail() {
  const { id } = useParams();
  const isDesktop = useIsDesktop();
  // Mobil (unter 760): Galerie zuerst, randlos unter dem Header; darunter Logo, Markenname, Headline und Kurztext.
  const isMobile = !useIsTablet();
  // Tablet (760–1099) übernimmt das mobile Layout: Marke über der Galerie, Badge am Bild, Gutscheincodes als eigener
  // Abschnitt, fester CTA. Unterschied: Galerie mit Vorschaubildern statt randlosem Slider, Logokachel etwas größer.
  const compact = !isDesktop;
  const { isBookmarked, toggleBookmark } = usePortalState();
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
        // Abstand zur Sidebar: 48 (Raster-Gap 24 + 24), solange sie rechts neben dem Inhalt steht.
        className={`flex flex-col gap-space-32 ${isDesktop ? 'pr-space-24' : ''}`}
      >
        {/* Der Inhalt läuft über die ganze Breite neben der Seitennavigation: Titelzeile mit Logo und Rabatt, darunter
            Galerie, Sprungmarken und alle Abschnitte. */}
        {/* Desktop (ab 1100): links eine eigene Spalte nur für die Logokachel – sie bleibt beim Scrollen oben im Fenster
            stehen (auf Höhe der Seitennavigation); der gesamte Inhalt beginnt rechts daneben an der Headline. */}
        <div className={offer.logo && isDesktop ? 'flex items-start gap-space-20' : undefined}>
          {offer.logo && isDesktop ? (
            <span className="cb-light sticky top-[24px] flex aspect-[176/125] h-[96px] shrink-0 items-center justify-center rounded-16 bg-bg-surface p-space-8">
              <img src={offer.logo} alt="" className="max-h-full max-w-full object-contain" />
            </span>
          ) : null}
          <div className="flex min-w-0 flex-1 flex-col gap-space-32">
        {/* Titel und Galerie gehören zusammen: Die Bilder beginnen unmittelbar unter dem Markennamen. */}
        <div className="flex flex-col gap-space-12">
          {/* Titelzeile: weiße Logokachel im Format der gelieferten Logos (176 × 125, das Logo wird eingepasst und nicht
              beschnitten), daneben Markenname und Headline. Der Rabatt sitzt oben rechts an der Seitennavigation
              (siehe `DetailSidebar`). Das Logo ist Schmuck (der Name steht daneben). */}
          {/* Mobil: kleinere Logokachel (56), daneben Markenname und Headline, ganz rechts die Merkliste als Icon-Button. */}
          <div className={`flex items-center ${compact ? 'gap-space-12 sm:gap-space-16' : 'gap-space-16 sm:gap-space-20'}`}>
            {offer.logo && !isDesktop ? (
              <span className="cb-light flex aspect-[176/125] h-[56px] shrink-0 items-center justify-center rounded-12 bg-bg-surface p-space-4 sm:h-[64px] sm:p-[6px]">
                <img src={offer.logo} alt="" className="max-h-full max-w-full object-contain" />
              </span>
            ) : null}
            {/* Mit Offer Special (Desktop): Der Markenname steht auf der Höhe des Reiter-Texts der Seitennavigation
                (8 unter der Oberkante), die Headline direkt darunter. */}
            <div className={`flex min-w-0 flex-1 flex-col gap-space-4${offer.special ? ' lg:self-start lg:pt-space-8' : ''}`}>
              <h1 id="angebot-titel" className="m-0 cdx-type-heading-h4 text-text-primary">
                {offer.title}
              </h1>
              <h2 id="beschreibung" className="m-0 font-headline text-type-heading-h3 text-text-primary sm:text-type-heading-h2">
                {offer.headline}
              </h2>
            </div>
            {compact ? (
              <IconButton
                variant="secondary"
                size="md"
                className="shrink-0"
                label={isBookmarked(offer.id) ? 'Von der Merkliste entfernen' : 'Zur Merkliste hinzufügen'}
                aria-pressed={isBookmarked(offer.id)}
                icon={<Icon name={isBookmarked(offer.id) ? 'bookmark/filled' : 'bookmark/outline'} size="md" />}
                onClick={() => toggleBookmark(offer.id)}
              />
            ) : null}
          </div>
          {compact ? (
            // Mobil und Tablet: Galerie unter Logo und Marke, gerahmt mit Rundung, unten rechts das Discount-Badge.
            <>
              <MetaRow offer={offer} />
              <div className="mb-space-16 mt-space-4">
                <Hero offer={offer} bleed={isMobile} badge />
              </div>
            </>
          ) : (
            <div className="flex flex-col gap-space-12">
              <MetaRow offer={offer} />
              <Hero offer={offer} />
            </div>
          )}
        </div>

        {/* Unter 1100 steht „Angebot nutzen" direkt unter dem Motiv statt am Seitenende. */}
        {/* Mobil stehen die Gutscheincodes als eigener Abschnitt nach den Angebotsdetails (siehe unten). */}

        <Sprungmarken
          items={[
            { id: 'angebot', label: 'Angebotsdetails' },
            ...(compact ? [{ id: 'gutscheincodes', label: 'Gutscheincodes' }] : []),
            { id: 'bedingungen', label: 'Bedingungen' },
            ...(brands ? [{ id: 'marken', label: 'Über die Marke' }] : []),
            { id: 'fragen', label: 'Häufige Fragen' },
          ]}
        />

        <Intro offer={offer} />

        {compact ? <GutscheincodesMobil offer={offer} /> : null}
        {compact ? <AngebotNutzenMobil /> : null}

        <section id="bedingungen" aria-labelledby="bedingungen-titel" className={`${TEXT_COLUMN} flex mt-space-24 scroll-mt-[calc(var(--cb-anchor-offset,180px)+16px)] flex-col gap-space-12`}>
          <SectionHeader as="h2" id="bedingungen-titel" title="Bedingungen" className="!mb-space-0" />
          <Alert
            variant="warning"
            title="Vertrauliche Firmenkonditionen"
            description={confidentialityNotice}
            role="note"
            // Neutral, aber aufmerksamkeitsstark: keine Warnfläche, dafür ein kräftiger 2-px-Rahmen in Textfarbe.
            // Headline in Montserrat ExtraBold (16), ihre Zeile ist so hoch wie das Icon (24) – die Schrift steht mittig zum Icon.
            className="!border-2 !border-solid !border-text-primary !bg-transparent [&_svg]:mt-[3px] [&>div>p:first-child]:!font-headline [&>div>p:first-child]:!text-[16px] [&>div>p:first-child]:!font-extrabold [&>div>p:first-child]:!leading-[24px]"
            // Weiches, rundes Hinweis-Icon (Kreis mit Ausrufezeichen) statt des kantigen Warndreiecks.
            icon={
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0 text-icon-primary">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
                <path d="M12 7.5v5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                <circle cx="12" cy="16.4" r="1.1" fill="currentColor" />
              </svg>
            }
          />
          {conditions ? <FaqAnswer faq={conditions} className="cdx-type-body-medium text-text-secondary" /> : null}
        </section>

        {brands ? (
          <section id="marken" aria-labelledby="marken-titel" className={`${TEXT_COLUMN} flex mt-space-24 scroll-mt-[calc(var(--cb-anchor-offset,180px)+16px)] flex-col`}>
            <SectionHeader as="h2" id="marken-titel" title="Unsere Marken" />
            <ul className="grid grid-cols-2 gap-space-12 sm:grid-cols-3 md:grid-cols-5">
              {brands.map((brand) => (
                <li key={brand.name} className="cb-light flex h-space-64 items-center justify-center rounded-16 bg-bg-surface p-space-12">
                  <img src={brand.logo} alt={brand.name} loading="lazy" className="max-h-full max-w-full object-contain" />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section id="fragen" aria-labelledby="faq" className={`${TEXT_COLUMN} flex mt-space-24 scroll-mt-[calc(var(--cb-anchor-offset,180px)+16px)] flex-col`}>
          <SectionHeader as="h2" id="faq" title="Häufige Fragen, schnell beantwortet" />
          {isDesktop ? (
            // Desktop: gleichwertige Kacheln nebeneinander (drei Spalten), alle Antworten stehen offen da – kein Aufklappen.
            <ul className="m-0 grid list-none grid-cols-3 gap-space-16 p-space-0">
              {offer.faqs.map((faq) => (
                <li key={faq.question} className="flex min-w-0 flex-col gap-space-12 rounded-24 bg-bg-surface p-space-24">
                  <h3 className="m-0 cdx-type-heading-h4 text-text-primary">{faq.question}</h3>
                  <FaqAnswer faq={faq} className="cdx-type-body-medium text-text-secondary" />
                </li>
              ))}
            </ul>
          ) : (
            // Unter 1100 stünden die Kacheln untereinander – dort ein Akkordeon, die erste Frage ist geöffnet. Gestaltet wie die
            // Kacheln am Desktop (weiße Fläche, Radius 24, ohne Rahmen); die Trennlinien laufen über die ganze Breite in der
            // Hintergrundfarbe, die Antworten schieben sich auf (`cb-faq-akkordeon` in styles.css).
            <Accordion type="single" collapsible defaultValue="faq-0" className="cb-faq-akkordeon">
              {offer.faqs.map((faq, index) => (
                <AccordionItem key={faq.question} value={`faq-${index}`}>
                  <AccordionTrigger>{faq.question}</AccordionTrigger>
                  <AccordionContent>
                    <FaqAnswer faq={faq} />
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </section>

        <Standort offer={offer} />
          </div>
        </div>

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
            <OfferFullsizeGrid offers={similar} cols={3} label="Das könnte Ihnen auch gefallen" />
          </section>
        ) : null}
    </div>
    </>
  );
}
