import { Children, cloneElement, isValidElement, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  Kaufoption,
  Sidenav,
  SidenavSection,
  SidebarBookmark,
} from '@cb/ui';
import { Button, CheckboxRow, DiscountBadge, DragSheet, FilterPill, SortPill, Icon, IconButton, OfferSpecial, Rating, SegmentedControl } from '@cb/ui';
import ciBackground from '../assets/hero/buehne-start.jpg';
import { PageContainer } from '../layout/PageContainer';
import { hashHref, paths } from '../lib/paths';
import {
  experienceBannerCities,
  experienceCityChoices,
  experienceCityHotels,
  experienceCityShops,
  experienceCities,
  experienceDinner,
  experienceHotels,
  experienceImage,
  experienceMoreThemes,
  experienceShops,
  experienceThemes,
  experienceTypes,
  type ExperienceCity,
  type ExperienceType,
} from '../data/experiences';
import { useToast } from '../state/toast';
import { usePortalState } from '../state/portal';
import { copyText } from '../lib/clipboard';
import { OfferNote } from '../components/OfferNote';
import { MockKeyboard } from '../components/MockKeyboard';
import { useMediaQuery } from '../lib/useMediaQuery';
import { confidentialityNotice } from '../data/portal';

const SHARE: Record<ExperienceType, number> = { Alles: 1, Erlebnisse: 0.58, Hotels: 0.17, Events: 0.25 };

/** Abschnittskopf: Überschrift (ohne Eyebrow), optional Text und Link rechts. */
function SectionHead({ title, text, action }: { title: string; text?: string; action?: string }) {
  const toast = useToast();
  return (
    <div className="relative z-10 flex flex-col gap-space-4">
      {/* Der Link „Alle … ansehen" steht direkt neben der Überschrift (Abstand 16), nicht am rechten Rand – wie bei
          den Abschnittsköpfen im Vorteilsportal. */}
      <div className="flex flex-wrap items-center gap-x-space-16 gap-y-space-4">
        <h2 className="m-0 cdx-type-heading-h2 text-text-primary">{title}</h2>
      {action ? (
        <Button
          variant="tertiary"
          size="sm"
          iconRight={<Icon name="arrow-right" size="sm" />}
          onClick={() => toast({ variant: 'info', description: `„${action}“ ist in dieser Vorschau noch nicht hinterlegt.` })}
        >
          {action}
        </Button>
      ) : null}
      </div>
      {text ? <p className="m-0 max-w-[640px] cdx-type-body-medium text-text-secondary">{text}</p> : null}
    </div>
  );
}

/**
 * Angebotskarte der Experiences-Seite: weiße Karte ohne Rahmen, oben das Bild (316:150 wie beim Fullsize-Banner, nur wenn eines vorliegt) mit
 * Discount-Badge und Merken-Knopf, darunter Meta-Zeile, Titel, Unterzeile und Preis.
 */
function ExperienceCard({
  id,
  image,
  deal,
  metaIcon,
  meta,
  title,
  sub,
  price,
  priceNote,
  rating,
  saved,
  onToggle,
  surface = 'white',
}: {
  id: string;
  image?: string | undefined;
  deal: string;
  metaIcon: 'calendar/outline' | 'location-pin/outline' | 'alarm';
  meta: string;
  title: string;
  sub: string;
  price?: string;
  priceNote?: string;
  rating?: string;
  saved: boolean;
  onToggle: (id: string) => void;
  /** Fläche der Karte: weiß (Standard) oder Seitenfläche, wenn die Karte auf einer weißen Fläche liegt. Der Rand des
   *  Discount-Badges folgt dieser Farbe. */
  surface?: 'white' | 'canvas';
}) {
  // Die ganze Karte führt zur Angebotsdetailseite (`?stadt=…&angebot=…`); der Merken-Knopf bleibt eigenständig.
  const [, setCardParams] = useSearchParams();
  const cardCity = experienceCities.find((entry) => id.startsWith(`${entry.key}-`));
  const bookmark = (
    <IconButton
      variant={image ? 'glass' : 'secondary'}
      size="md"
      label={saved ? `${title} von der Merkliste entfernen` : `${title} merken`}
      aria-pressed={saved}
      icon={<Icon name={saved ? 'bookmark/filled' : 'bookmark/outline'} size="md" />}
      onClick={() => onToggle(id)}
    />
  );
  const metaLine = (
    // Ort bzw. Termin in derselben Schriftgröße wie der beschreibende Text (Open Sans, `body/medium`), halbfett.
    <p className="m-0 flex items-start gap-space-4 cdx-type-body-medium font-semibold text-text-primary">
      <Icon name={metaIcon} size="sm" className="mt-[2px] shrink-0" />
      {meta}
    </p>
  );
  return (
    <article className={`cb-lift relative flex h-full flex-col overflow-hidden rounded-24 ${surface === 'canvas' ? 'bg-bg-canvas' : 'bg-bg-surface'}`}>
      {image ? (
        // Bildformat wie beim `fullsize-banner` der Bibliothek (316:150).
        <div className="relative aspect-[316/150]">
          <img src={image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          <span className="absolute right-space-12 top-space-12 z-10">{bookmark}</span>
          {/* Discount größer und ganz rechts: Der weiße Rand der Pille schließt mit dem Kartenrand ab. */}
          <span className="absolute bottom-space-0 right-space-0 translate-y-1/2">
            <DiscountBadge discount={deal} size="lg" border={surface} />
          </span>
        </div>
      ) : null}
      <div className="flex flex-1 flex-col gap-space-8 p-space-16">
        {image ? null : (
          // Ohne Bild: Merken links, der Discount groß ganz rechts am Kartenrand – wie bei den Karten mit Bild.
          <div className="relative z-10 -mr-space-16 flex items-center justify-between gap-space-8">
            {bookmark}
            <DiscountBadge discount={deal} size="lg" border={surface} />
          </div>
        )}
        {/* Immer zuerst die Überschrift, dann die weiteren Angaben: (Sterne bei Hotels) → Ort bzw. Termin → Beschreibung. */}
        <h3 className="m-0 cdx-type-heading-h3 !leading-[20px] text-text-primary">
          {cardCity ? (
            <a
              href={hashHref(`${paths.world('experience')}?stadt=${encodeURIComponent(cardCity.name)}&angebot=${id}`)}
              onClick={(event) => {
                event.preventDefault();
                setCardParams({ stadt: cardCity.name, angebot: id });
                window.scrollTo({ top: 0 });
              }}
              className="text-inherit no-underline before:absolute before:inset-0 before:content-[''] hover:underline"
            >
              {title}
            </a>
          ) : (
            title
          )}
        </h3>
        {rating ? (
          <Rating readonly size="sm" value={Number(rating.replace(',', '.'))} showValue aria-label={`Bewertung ${rating} von 5`} />
        ) : null}
        {metaLine}
        <p className="m-0 cdx-type-body-medium text-text-secondary">{sub}</p>
        {price || rating ? (
          // Preis rechts unten in der Ecke der Karte, groß (`heading/h2`); eine Bewertung steht links davon.
          <p className="m-0 mt-auto flex items-baseline justify-between gap-space-8 pt-space-8">
            <span />
            {price ? (
              <span className="flex items-baseline gap-space-4">
                <span className="cdx-type-body-small text-text-secondary">ab</span>
                <span className="font-body text-[24px] font-bold leading-[28px] text-text-primary">{price}</span>
                {priceNote ? <span className="cdx-type-body-small text-text-secondary">{priceNote}</span> : null}
              </span>
            ) : null}
          </p>
        ) : null}
      </div>
    </article>
  );
}

/**
 * Redaktionstipp „Ein perfekter Tag in {Stadt}" nach dem Prototyp: dunkle Bühne auf dem CI-Hintergrundbild, links große
 * Überschrift, Text und Button, rechts die vier Stationen mit Hochformat-Bild (4:5), Uhrzeit als Pille auf dem Bild,
 * darunter der Titel mit einfacher Aufzählung („1. …"). `tone="light"` setzt dieselbe Karte auf eine weiße Fläche. Statt einer Eyebrow sitzt links oben ein hellblaues Offer-Special
 * „Redaktionstipp" als Reiter hinter der Karte (Überlappung 27, sichtbar 29 – wie bei den Bannern).
 */
function DayPlan({
  city,
  onAction,
  tone = 'dark',
  rider = true,
  inCarousel = false,
}: {
  city: ExperienceCity;
  onAction: () => void;
  tone?: 'dark' | 'light';
  /** Offer-Special „Redaktionstipp" als Reiter links oben. */
  rider?: boolean;
  /** Karte in einer Wischreihe: Die Stationen sind mobil innerhalb der Karte seitlich wischbar (bis an den Kartenrand),
   *  Titel und Text stehen unter dem Bild. */
  inCarousel?: boolean;
}) {
  const light = tone === 'light';
  return (
    <div className="flex flex-col">
      {rider ? (
        <div className="relative z-0 -mb-[27px] self-start">
          <OfferSpecial level="medium">Redaktionstipp</OfferSpecial>
        </div>
      ) : null}
    <section
      aria-label="Redaktionstipp"
      className={`relative isolate z-[1] grid gap-space-32 rounded-32 ${inCarousel ? 'sm:overflow-hidden' : 'lg:overflow-hidden'} p-space-24 md:p-space-48 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-space-48 ${
          light ? 'bg-bg-surface text-text-primary' : 'bg-brand-jet-black-300 text-text-inverse'
        }`}
    >
      {light ? null : (
          // Eigene, abgerundete Fläche für das Hintergrundbild: so kann die Wischreihe der Stationen mobil über die Karte
          // hinausragen, ohne dass die Karte selbst beschneidet.
          <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden rounded-32">
            <img src={ciBackground} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-[rgba(15,15,20,0.35)]" />
          </div>
        )}
      {/* Der Button steht direkt unter dem Text. */}
      <div className="flex flex-col gap-space-24">
        <div className="flex flex-col gap-space-16">
          <h2 className="m-0 cdx-type-heading-h1 text-balance md:!text-[40px] md:!leading-[44px]">Ein perfekter Tag in {city.name}</h2>
          <p className="m-0 cdx-type-body-large">
            {city.day.length === 3 ? 'Drei' : 'Vier'} Stationen vom ersten Kaffee bis zum letzten Applaus. Jede Station ist einzeln buchbar, mit Ihrem
            Mitarbeitervorteil.
          </p>
        </div>
        <Button
          variant="secondary"
          {...(light ? {} : { theme: 'dark' as const })}
          size="lg"
          className="self-start"
          iconRight={<Icon name="arrow-right" size="md" />}
          onClick={onAction}
        >
          Tagesplan ansehen
        </Button>
      </div>
      {/* Mobil stehen alle Stationen nebeneinander in einer Wischreihe, die über die Karte hinaus bis an die Ränder des
          Viewports läuft (anfangs bündig mit dem Text, nach rechts angeschnitten). Titel und Text liegen dort auf dem Bild,
          damit sie auch außerhalb der Karte lesbar sind. Ab 760 das Raster. */}
      <div className="relative min-w-0">
      <ol
        className={`m-0 list-none gap-space-12 p-0 ${
          inCarousel
            ? `flex max-sm:-mx-space-24 max-sm:snap-x max-sm:snap-mandatory max-sm:scroll-px-space-24 max-sm:overflow-x-auto max-sm:overscroll-x-contain max-sm:px-space-24 max-sm:[scrollbar-width:none] max-sm:[&::-webkit-scrollbar]:hidden sm:grid sm:gap-space-16 ${city.day.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2 md:grid-cols-4'}`
            : // Große Karte: unter 1100 px (Smartphone und Tablet) stehen die Stationen nebeneinander in einer Wischreihe, die
              // über die Karte hinaus bis an die Ränder des Viewports läuft; ab 1100 px das Raster.
              `flex max-lg:mx-[calc(50%-50vw)] max-lg:snap-x max-lg:snap-mandatory max-lg:scroll-px-space-16 max-lg:overflow-x-auto max-lg:px-[calc(50vw-50%)] max-lg:[scrollbar-width:none] max-lg:[&::-webkit-scrollbar]:hidden md:max-lg:scroll-px-space-32 lg:grid lg:gap-space-16 ${city.day.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`
        }`}
      >
        {city.day.map(([time, title, text], index) => {
          // Liegt für die Abendstation (Bühne) kein eigenes Motiv vor, steht dort ein Bühnenbild.
          const image = experienceImage(`${city.key}-day-${index}`) ?? (index === city.day.length - 1 ? experienceImage('berlin-mus-3') : undefined);
          return (
            <li key={time} className={`cb-lift-group flex flex-col gap-space-12 snap-start ${inCarousel ? 'max-sm:w-[180px] max-sm:shrink-0' : 'max-lg:w-[240px] max-lg:shrink-0'}`}>
              <div className={`relative aspect-[4/5] overflow-hidden rounded-24 ${light ? 'bg-neutral-100' : 'bg-glass-white-15'}`}>
                {image ? <img src={image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" /> : null}
                <span className="absolute left-space-12 top-space-12 rounded-pill bg-bg-surface px-space-12 py-space-4 cdx-type-label-strong tabular-nums text-text-primary">
                  {time} Uhr
                </span>
                <div className={`absolute inset-0 flex flex-col justify-end gap-space-4 bg-[linear-gradient(to_top,rgba(15,15,20,0.9)_0%,rgba(15,15,20,0.6)_38%,rgba(15,15,20,0)_70%)] p-space-16 text-text-inverse ${inCarousel ? 'hidden' : 'lg:hidden'}`}>
                  <h3 className="m-0 cdx-type-heading-h3 !leading-[20px]">
                    {index + 1}. {title}
                  </h3>
                  <p className="m-0 cdx-type-body-small">{text}</p>
                </div>
              </div>
              {/* Einfache Aufzählung in der Überschrift („1. …") statt einer Zahl im Kreis. */}
              <h3 className={`m-0 cdx-type-heading-h3 !leading-[20px] ${inCarousel ? '' : 'max-lg:hidden'}`}>
                {index + 1}. {title}
              </h3>
              <p className={`m-0 cdx-type-body-medium ${inCarousel ? 'max-sm:cdx-type-body-small' : 'max-lg:hidden'}`}>{text}</p>
            </li>
          );
        })}
      </ol>
      {/* Mobil in der Wischreihe: Die angeschnittene Station blendet am rechten Kartenrand weich nach Weiß aus. */}
      {inCarousel ? (
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-space-0 -right-space-24 w-[128px] bg-[linear-gradient(to_left,#fff_0%,rgba(255,255,255,0.85)_18%,rgba(255,255,255,0.5)_48%,rgba(255,255,255,0.15)_78%,rgba(255,255,255,0)_100%)] sm:hidden" />
      ) : null}
      </div>
    </section>
    </div>
  );
}

/**
 * Einstiege vor der Stadtwahl (Segmentauswahl auf der Bühne): nach Reiseziel oder direkt nach Veranstaltungen, Restaurants
 * oder Hotels. Jeder Einstieg hat eine eigene Frage, eigene Kacheln unter der Bühne und einen eigenen redaktionellen Teil.
 */
type EntryKey = 'ziel' | 'events' | 'restaurants' | 'hotels' | 'sights' | 'shops';
const ENTRIES: Record<EntryKey, { label: string; title: string; text: string; field: string; tiles: string; editorial: string; lead: string; category?: string }> = {
  ziel: {
    label: 'Reiseziel',
    title: 'Wo möchten Sie etwas erleben?',
    text: 'Wählen Sie zuerst Ihre Stadt – wir zeigen Ihnen dann Shows, Restaurants, Hotels und Sehenswürdigkeiten vor Ort zu Ihren Mitarbeiterkonditionen.',
    field: 'Reiseziel',
    tiles: 'Beliebte Reiseziele',
    editorial: 'Von unserer Redaktion für Sie ausgearbeitet',
    lead: '',
  },
  events: {
    label: 'Veranstaltungen',
    title: 'Shows und Musicals in ganz Deutschland',
    text: 'Musicals, Shows und Varieté in ganz Deutschland – wählen Sie Ihre Stadt, um die Auswahl einzugrenzen, oder lassen Sie sich von den beliebtesten Vorstellungen inspirieren.',
    field: 'Veranstaltungen in',
    tiles: 'Beliebte Shows und Musicals',
    editorial: 'Vorhang auf: die Bühnen-Tipps unserer Redaktion',
    lead: 'Große Musicals, Konzerte und kleine Varietés aus ganz Deutschland – nach Themen sortiert und zu Ihren Mitarbeiterkonditionen buchbar.',
    category: 'Shows und Musicals',
  },
  restaurants: {
    label: 'Restaurants',
    title: 'Restaurants für besondere Abende',
    text: 'Vom Brunch bis zum Dinner über den Dächern – wählen Sie Ihre Stadt, um die Auswahl einzugrenzen, oder stöbern Sie in den beliebtesten Tischen.',
    field: 'Restaurants in',
    tiles: 'Beliebte Restaurants',
    editorial: 'Zu Tisch: die Restaurant-Tipps unserer Redaktion',
    lead: 'Rooftop, Chef’s Table oder Weinbar – Abende, an die man sich erinnert, mit Ihrem Mitarbeitervorteil.',
    category: 'Restaurants',
  },
  hotels: {
    label: 'Hotels',
    title: 'Hotels mit Charakter',
    text: 'Grandhotel, Design-Hotel oder historisches Stadtbad – wählen Sie Ihre Stadt, um die Auswahl einzugrenzen, oder entdecken Sie die beliebtesten Häuser.',
    field: 'Hotels in',
    tiles: 'Beliebte Hotels',
    editorial: 'Gute Nacht: die Hotel-Tipps unserer Redaktion',
    lead: 'Häuser mit Charakter, in denen schon die Ankunft zum Erlebnis wird – zu Ihren Mitarbeiterkonditionen.',
    category: 'Hotels',
  },
  sights: {
    label: 'Sehenswürdigkeiten',
    title: 'Sehenswürdigkeiten, Touren und Museen',
    text: 'Die Klassiker ohne Warteschlange und Wege abseits davon – wählen Sie Ihre Stadt, um die Auswahl einzugrenzen, oder entdecken Sie die beliebtesten Ziele.',
    field: 'Sehenswürdigkeiten in',
    tiles: 'Beliebte Sehenswürdigkeiten',
    editorial: 'Hin da: die Ausflugs-Tipps unserer Redaktion',
    lead: 'Touren, Museen und Aussichten, die eine Stadt ausmachen – mit Ticket vorab und Ihrem Mitarbeitervorteil.',
    category: 'Sehenswürdigkeiten',
  },
  shops: {
    label: 'Läden',
    title: 'Läden, die man nur dort findet',
    text: 'Kaufhäuser, Höfe und Lieblingsläden – wählen Sie Ihre Stadt, um die Auswahl einzugrenzen, oder stöbern Sie in den beliebtesten Adressen.',
    field: 'Läden in',
    tiles: 'Beliebte Läden',
    editorial: 'Gut gefunden: die Einkaufs-Tipps unserer Redaktion',
    lead: 'Vom großen Kaufhaus bis zur kleinen Manufaktur – Adressen, an denen sich das Stöbern lohnt.',
    category: 'Läden',
  },
};
/** Weitere Tagespläne auf dem Start (unter dem Berliner Plan), auf weißer Fläche. */
const DAY_PLAN_CITIES = ['Hamburg', 'München', 'Düsseldorf'];
/** Art je Themenwelt – bestimmt, bei welchem Filter (Erlebnisse, Hotels, Events) die Kachel erscheint. */
const THEME_TYPES: Record<string, string> = { musicals: 'Events', dinner: 'Erlebnisse', sights: 'Erlebnisse', shops: 'Erlebnisse', hotels: 'Hotels' };
const MORE_THEME_TYPES: Record<string, string> = {
  'Comedy und Kabarett': 'Events',
  Nachtleben: 'Events',
  Museen: 'Erlebnisse',
  'Rooftop-Bars': 'Erlebnisse',
  Familienausflüge: 'Erlebnisse',
  Stadtführungen: 'Erlebnisse',
  'Wellness und Spa': 'Hotels',
};
/** Motive der „Weiteren Themenwelten" auf der Stadtseite (je Thema das passendste vorhandene Bild). */
const MORE_THEME_IMAGES: Record<string, string> = {
  'Comedy und Kabarett': 'berlin-mus-3',
  Museen: 'berlin-day-0',
  'Rooftop-Bars': 'berlin-din-0',
  'Wellness und Spa': 'tw-berlin-hotels',
  Familienausflüge: 'berlin-sight-3',
  Nachtleben: 'berlin-mus-0',
  Stadtführungen: 'trip-hamburg-speicherstadt',
};
/** Themenwelt-Kacheln auf dem Start (ohne Stadtbezug): Schlüssel, Titel, Zeile, Bildmotiv – Motive aus mehreren Städten. */
const START_THEMES: [EntryKey, string, string, string][] = [
  ['events', 'Shows und Theater', 'Große Bühnen und kleine Häuser.', 'tw-berlin-musicals'],
  ['events', 'Musicals', 'Von der Premiere bis zum Klassiker.', 'hamburg-day-2'],
  ['events', 'Konzerte', 'Klassik, Pop und Galas.', 'berlin-mus-2'],
  ['events', 'Varieté und Comedy', 'Artistik, Kabarett und Lachen.', 'berlin-mus-3'],
  ['restaurants', 'Essen gehen', 'Dinner über den Dächern.', 'berlin-din-0'],
  ['restaurants', 'Brunch', 'Lange Vormittage am Wochenende.', 'berlin-din-3'],
  ['hotels', 'Übernachten', 'Grandhotel oder Boutique-Haus.', 'tw-berlin-hotels'],
  ['sights', 'Sehenswertes', 'Schlösser, Türme und Wahrzeichen.', 'mnchen-sight-1'],
  ['sights', 'Museen', 'Kunst, Geschichte und Technik.', 'berlin-day-0'],
  ['sights', 'Schifffahrten', 'Hafen, Fluss und Kanäle.', 'trip-hamburg-hafen'],
  ['shops', 'Einkaufen', 'Kaufhäuser und Concept Stores.', 'tw-berlin-shops'],
  ['shops', 'Märkte', 'Markthallen und Wochenmärkte.', 'mnchen-day-0'],
];
interface WorldOffer {
  city: ExperienceCity;
  offer: DetailOffer;
}
/** Unterthemen der Themenseiten: Überschrift und Muster, nach dem ein Angebot (Titel und Unterzeile) dazugehört. Was zu
 *  keinem Muster passt, steht im letzten Unterthema. */
const WORLD_GROUPS: Record<Exclude<EntryKey, 'ziel'>, { kind: DetailOffer['kind']; groups: [string, RegExp | null][] }> = {
  events: { kind: 'mus', groups: [['Musicals', /musical|könig der löwen/i], ['Konzerte und Klassik', /konzert|klassik|\boper\b/i], ['Shows, Varieté und Comedy', null]] },
  restaurants: { kind: 'din', groups: [['Dinner mit Aussicht', /rooftop/i], ['Fine Dining', /chef/i], ['Weinbars', /wein/i], ['Brunch', null]] },
  hotels: { kind: 'hot', groups: [['Grandhotels', /grandhotel|adlon|atlantic|bayerischer hof|breidenbacher|vier jahreszeiten|steigenberger|fontenay/i], ['Design- und Boutique-Hotels', null]] },
  sights: { kind: 'sight', groups: [['Museen und Ausstellungen', /museum|galerie|sammlung|wunderland|gewölbe|welt/i], ['Touren und Schifffahrten', /führung|fahrt|tour/i], ['Wahrzeichen und Aussichten', null]] },
  shops: { kind: 'shop', groups: [['Kaufhäuser', /kaufhaus|kadewe|alsterhaus|oberpollinger|dallmayr/i], ['Passagen, Höfe und Märkte', null]] },
};
const WORLD_CITIES = ['Berlin', 'Hamburg', 'München', 'Düsseldorf', 'Frankfurt', 'Stuttgart', 'Dresden'];
/** Angebote einer Themenseite aus allen Städten, nach Unterthemen gruppiert (Städte reihum gemischt). */
function worldGroups(entry: EntryKey): [string, WorldOffer[]][] {
  if (entry === 'ziel') return [];
  const { kind, groups } = WORLD_GROUPS[entry];
  const all: WorldOffer[] = [];
  for (let index = 0; index < 4; index += 1) {
    for (const name of WORLD_CITIES) {
      const city = experienceCityChoices.find((candidate) => candidate.name === name);
      // Restaurants, Hotels und Läden haben nur in einigen Städten eigene Einträge; die übrigen wiederholen sie nur.
      if (!city || (kind !== 'mus' && kind !== 'sight' && !['Berlin', 'Hamburg', 'München', 'Düsseldorf'].includes(name))) continue;
      const offer = resolveOffer(city, `${city.key}-${kind === 'mus' ? 'mus' : kind === 'din' ? 'din' : kind === 'hot' ? 'hot' : kind === 'shop' ? 'shop' : 'sight'}-${index}`);
      if (offer) all.push({ city, offer });
    }
  }
  const rest = new Set(all);
  return groups
    .map(([head, pattern]): [string, WorldOffer[]] => {
      const list = [...rest].filter(({ offer }) => !pattern || pattern.test(`${offer.title} ${offer.sub}`));
      list.forEach((item) => rest.delete(item));
      return [head, list];
    })
    .filter(([, list]) => list.length > 0);
}

/** Maske für Wischreihen: Die letzten 120 px vor dem rechten Rand blenden weich aus. */
const FADE_RIGHT = 'linear-gradient(to right, #000 calc(100% - 120px), transparent 100%)';

/**
 * Themenwelten auf dem Start – städteunabhängig und redaktionell aufbereitet, jede in einem eigenen Format:
 * Veranstaltungen als dunkle Bühne mit Plakat-Kacheln, Restaurants als weiße Karte mit großem Bild und einer kleinen
 * „Karte" der Empfehlungen, Hotels als Bild-Mosaik. Der Button öffnet die Seite der Themenwelt (`?welt=…`), ein Klick
 * auf eine Empfehlung das Angebot.
 */
function ThemeCases({
  onOpen,
  onOffer,
  saved,
  onToggle,
}: {
  onOpen: (key: EntryKey) => void;
  onOffer: (city: ExperienceCity, id: string) => void;
  saved: Record<string, boolean>;
  onToggle: (id: string) => void;
}) {
  const find = (id: string) => {
    const city = experienceCityChoices.find((candidate) => id.startsWith(`${candidate.key}-`));
    const offer = city ? resolveOffer(city, id) : null;
    return city && offer ? { city, offer, image: planImage(city, id) } : null;
  };
  const picks = (ids: string[]) => ids.map(find).filter((entry): entry is NonNullable<ReturnType<typeof find>> => entry !== null);
  // Die Empfehlungen kommen bewusst aus verschiedenen Städten (Berlin, Hamburg, München, Düsseldorf).
  const shows = picks(['berlin-mus-0', 'hamburg-mus-0', 'mnchen-mus-0']);
  const tables = picks(['hamburg-din-0', 'mnchen-din-1', 'dsseldorf-din-2']);
  const beds = picks(['hamburg-hot-0', 'mnchen-hot-0', 'berlin-hot-0']);
  const sights = picks(['berlin-sight-0', 'hamburg-sight-2', 'mnchen-sight-1', 'dsseldorf-sight-0', 'frankfurt-sight-0', 'berlin-sight-1', 'hamburg-sight-0', 'mnchen-sight-0', 'dsseldorf-sight-3', 'berlin-sight-3', 'hamburg-sight-3', 'frankfurt-sight-1']);
  const stores = picks(['hamburg-shop-0', 'mnchen-shop-0', 'dsseldorf-shop-0', 'berlin-shop-0', 'berlin-shop-1', 'berlin-shop-2', 'hamburg-shop-1', 'mnchen-shop-1', 'dsseldorf-shop-2', 'hamburg-shop-2', 'mnchen-shop-2', 'dsseldorf-shop-1']);
  const poster = 'cb-lift group relative block aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-24 border-0 bg-brand-jet-black-300 p-space-0 text-left';
  const scrim = 'absolute inset-0 bg-[linear-gradient(to_top,rgba(15,15,20,0.9)_0%,rgba(15,15,20,0.6)_36%,rgba(15,15,20,0)_70%)]';
  return (
    <section aria-labelledby="exp-welten" className="flex flex-col gap-[56px] md:gap-[72px]">
      {/* Ohne sichtbare Überschrift und Unterzeile; die Sektion behält ihren Namen für Screenreader. */}
      <h2 id="exp-welten" className="sr-only">
        Themenwelten unserer Redaktion
      </h2>

      {/* 1 · Veranstaltungen: dunkle Bühne, links der Text, rechts drei Plakate (mobil als Wischreihe über den Rand).
          Wie beim Tagesplan sitzt links oben der Reiter „Redaktionstipp" hinter der Karte (Überlappung 27). */}
      {/* Die Karte liegt in einer eigenen Sektion über die ganze Viewport-Breite mit dem CI-Hintergrundbild. Die Karte selbst
          hat keine Fläche, nur einen weißen Rand; der Reiter sitzt weiter an ihrer Oberkante (sichtbare Höhe 29). */}
      <div className="relative isolate mx-[calc(50%-50vw)] bg-brand-jet-black-300 px-[calc(50vw-50%)] py-space-48 md:py-[72px]">
        <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
          <img src={ciBackground} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-[rgba(15,15,20,0.35)]" />
        </div>
      <div className="flex flex-col">
      {/* Der Reiter läuft wie sonst unter die Karte. Weil die Karte hier durchsichtig ist, wird er entlang ihrer Kontur
          beschnitten (Oberkante bei 29 px, Eckenradius 32): Er füllt die Ecke bis an den weißen Rand, scheint aber nicht
          durch die Karte. */}
      <div className="relative z-0 -mb-[27px] self-start" style={{ clipPath: 'path("M0 0H600V29.5H32A32 32 0 0 0 0.5 61V0Z")' }}>
        <OfferSpecial level="medium">Redaktionstipp</OfferSpecial>
      </div>
      <article className="relative z-[1] grid gap-space-32 rounded-32 border-[3px] border-solid border-neutral-0 p-space-24 text-text-inverse md:p-space-48 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-space-48">
        <div className="flex flex-col gap-space-24">
          <div className="flex flex-col gap-space-16">
            <h3 className="m-0 cdx-type-heading-h1 text-balance md:!text-[40px] md:!leading-[44px]">Abende, die Applaus verdienen</h3>
            <p className="m-0 cdx-type-body-large">
              Vom großen Musical bis zum kleinen Varieté: Diese Vorstellungen empfiehlt unsere Redaktion gerade – in welcher Stadt auch immer Sie
              unterwegs sind.
            </p>
          </div>
          <Button variant="secondary" theme="dark" size="lg" className="self-start" iconRight={<Icon name="arrow-right" size="md" />} onClick={() => onOpen('events')}>
            Show und Theater entdecken
          </Button>
        </div>
        <ul className="m-0 flex list-none gap-space-12 p-0 max-sm:-mx-space-24 max-sm:snap-x max-sm:snap-mandatory max-sm:scroll-px-space-24 max-sm:overflow-x-auto max-sm:px-space-24 max-sm:[scrollbar-width:none] max-sm:[&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-3 sm:gap-space-16">
          {shows.map(({ city, offer, image }) => (
            <li key={offer.id} className="snap-start max-sm:w-[220px] max-sm:shrink-0">
              <button type="button" className={poster} onClick={() => onOffer(city, offer.id)}>
                <img src={image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                <span aria-hidden="true" className={scrim} />
                {/* Rabatt als Discount-Badge der Bibliothek (Gold-Beige, weißer Rand) – wie auf den Angebotskarten. */}
                <span className="absolute right-space-12 top-space-12">
                  <DiscountBadge discount={offer.deal} size="sm" border="white" className="!border-0 !shadow-none !outline-none !ring-0" />
                </span>
                <span className="absolute inset-x-space-16 bottom-space-16 flex flex-col gap-space-4 text-text-inverse">
                  <span className="cdx-type-label-badge uppercase tracking-[0.08em]">{city.name}</span>
                  <span className="cdx-type-heading-h3 !leading-[20px]">{offer.title}</span>
                  <span className="cdx-type-body-small">{offer.meta}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </article>
      </div>
      </div>

      {/* 2 · Restaurants: weiße Karte, links ein großes Bild, rechts Text und die Empfehlungen wie eine kleine Speisekarte. */}
      <article className="grid overflow-hidden rounded-32 bg-bg-surface md:grid-cols-2">
        <div className="relative min-h-[260px] md:min-h-[460px]">
          <img src={experienceImage('berlin-din-1') ?? ciBackground} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        </div>
        <div className="flex flex-col gap-space-24 p-space-24 md:p-space-48">
          <div className="flex flex-col gap-space-12">
            <h3 className="m-0 cdx-type-heading-h1 text-balance text-text-primary">Tische, für die sich der Abend lohnt</h3>
            <p className="m-0 cdx-type-body-large text-text-secondary">Über den Dächern, direkt an der Küche oder bei einem guten Glas: drei Arten, auswärts zu essen.</p>
          </div>
          <ul className="m-0 flex list-none flex-col p-0">
            {tables.map(({ city, offer }) => (
              <li key={offer.id} className="border-0 border-t border-solid border-divider-default last:border-b">
                <button
                  type="button"
                  onClick={() => onOffer(city, offer.id)}
                  className="group flex w-full cursor-pointer items-center justify-between gap-space-16 border-0 bg-transparent px-space-0 py-space-16 text-left text-text-primary"
                >
                  <span className="flex min-w-0 flex-col gap-space-4">
                    <span className="cdx-type-heading-h3 !leading-[20px] group-hover:underline">{offer.title}</span>
                    <span className="cdx-type-body-medium text-text-secondary">
                      {city.name} · {offer.sub}
                    </span>
                  </span>
                  {/* Rechts: Ersparnis als Discount-Badge, darunter der Preis. */}
                  <span className="flex shrink-0 flex-col items-end gap-space-4">
                    <DiscountBadge discount={offer.deal} size="sm" border="white" className="!border-0 !shadow-none !outline-none !ring-0" />
                    <span className="flex items-baseline gap-space-4 whitespace-nowrap">
                      <span className="cdx-type-body-caption text-text-secondary">ab</span>
                      <span className="cdx-type-heading-h3">{offer.price}</span>
                      <span className="cdx-type-body-caption text-text-secondary">p. P.</span>
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <Button size="lg" className="self-start" iconRight={<Icon name="arrow-right" size="md" />} onClick={() => onOpen('restaurants')}>
            Restaurants entdecken
          </Button>
        </div>
      </article>

      {/* 3 · Hotels: ohne Bild – Überschrift mit Einleitung und Link, direkt auf dem Seitenhintergrund; darunter drei echte
          Hotel-Angebote als Angebotskarten. */}
      <article className="flex flex-col gap-space-16">
        <div className="flex flex-col gap-space-4">
          <div className="flex flex-wrap items-center gap-x-space-16 gap-y-space-4">
            <h3 className="m-0 cdx-type-heading-h2 text-text-primary">Aufwachen, wo es schön ist</h3>
            <button
              type="button"
              onClick={() => onOpen('hotels')}
              className="inline-flex cursor-pointer items-center gap-space-8 border-0 bg-transparent p-space-0 cdx-type-body-medium text-text-primary hover:underline"
            >
              Alle Hotels entdecken
              <Icon name="arrow-right" size="sm" />
            </button>
          </div>
          <p className="m-0 max-w-[640px] cdx-type-body-medium text-text-secondary">
            Grandhotel, Design-Hotel oder ein Stadtbad von 1902: Häuser, in denen schon die Ankunft zum Erlebnis wird – zu Ihren Mitarbeiterkonditionen.
          </p>
        </div>
        {/* Darunter echte Hotel-Angebote als Angebotskarten (Bild, Rabatt, Bewertung, Adresse, Preis pro Nacht, Merken) –
            aus verschiedenen Städten; mobil als Wischreihe. Ein Klick öffnet das Angebot. */}
        <ul className="m-0 flex list-none gap-space-16 p-0 max-sm:-mx-space-16 max-sm:snap-x max-sm:snap-mandatory max-sm:scroll-px-space-16 max-sm:overflow-x-auto max-sm:px-space-16 max-sm:pb-space-24 max-sm:[scrollbar-width:none] max-sm:[&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-3">
          {beds.map(({ offer, image }) => (
            <li key={offer.id} className="snap-start max-sm:w-[84%] max-sm:shrink-0">
              <ExperienceCard
                id={offer.id}
                image={experienceImage(offer.id) ?? image}
                deal={offer.deal}
                metaIcon="location-pin/outline"
                meta={offer.meta}
                title={offer.title}
                sub={offer.sub}
                {...(offer.price ? { price: offer.price } : {})}
                priceNote="pro Nacht"
                {...(offer.rating ? { rating: offer.rating } : {})}
                saved={Boolean(saved[offer.id])}
                onToggle={onToggle}
              />
            </li>
          ))}
        </ul>
      </article>

      {/* 4 · Sehenswürdigkeiten: illustrativer CI-Hintergrund (wie beim Redaktionstipp), links der Text, rechts eine
          scrollbare Reihe mit vielen Zielen aus mehreren Städten als Bildkacheln mit echten Motiven – nur Ort und Name, ohne Nummer, Rabatt und Preis. */}
      <article className="relative isolate grid gap-space-32 rounded-32 bg-brand-jet-black-300 p-space-24 text-text-inverse md:p-space-48 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-space-48">
        <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden rounded-32">
          <img src={ciBackground} alt="" loading="lazy" className="absolute inset-0 h-full w-full -scale-x-100 object-cover" />
          <div className="absolute inset-0 bg-[rgba(15,15,20,0.35)]" />
        </div>
        <div className="flex flex-col gap-space-24">
          <div className="flex flex-col gap-space-16">
            <h3 className="m-0 cdx-type-heading-h1 text-balance md:!text-[40px] md:!leading-[44px]">Einmal im Leben gesehen haben</h3>
            <p className="m-0 cdx-type-body-large">Wahrzeichen, Museen und Touren aus ganz Deutschland – mit Ticket vorab und ohne Warteschlange.</p>
          </div>
          <Button variant="secondary" theme="dark" size="lg" className="self-start" iconRight={<Icon name="arrow-right" size="md" />} onClick={() => onOpen('sights')}>
            Sehenswürdigkeiten entdecken
          </Button>
        </div>
        {/* Die Reihe läuft rechts bis an den Kartenrand (mobil bis an den Viewport) und rastet beim Scrollen ein. Die Kachel im
            Anschnitt blendet zum rechten Rand hin weich aus (Maske, damit der Hintergrund der Karte durchscheint). */}
        <ol style={{ maskImage: FADE_RIGHT, WebkitMaskImage: FADE_RIGHT }} className="-mr-space-24 m-0 flex min-w-0 list-none snap-x snap-mandatory gap-space-12 overflow-x-auto p-0 pr-space-24 [scrollbar-width:none] max-sm:-ml-space-24 max-sm:scroll-px-space-24 max-sm:pl-space-24 md:-mr-space-48 md:gap-space-16 md:pr-space-48 [&::-webkit-scrollbar]:hidden">
          {sights.map(({ city, offer, image }) => (
            <li key={offer.id} className="w-[200px] shrink-0 snap-start md:w-[220px]">
              <button type="button" className={poster} onClick={() => onOffer(city, offer.id)}>
                <img src={image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                <span aria-hidden="true" className={scrim} />
                <span className="absolute inset-x-space-16 bottom-space-16 flex flex-col gap-space-4 text-text-inverse">
                  <span className="cdx-type-label-badge uppercase tracking-[0.08em]">{city.name}</span>
                  <span className="cdx-type-heading-h3 !leading-[20px]">{offer.title}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </article>

      {/* 5 · Läden: ohne eigene Fläche direkt auf dem Seitenhintergrund, über die volle Breite – Überschrift, Text und Link,
          darunter viele Adressen aus mehreren Städten als Angebotskarten (Bild, Discount-Badge am Kartenrand, Ort, Text,
          Merken) in einer Wischreihe mit Pfeil-Knöpfen. */}
      <article className="relative flex flex-col gap-space-16">
        <div className="relative z-10 flex flex-col gap-space-4">
          <div className="flex flex-wrap items-center gap-x-space-16 gap-y-space-4">
            <h3 className="m-0 cdx-type-heading-h2 text-text-primary">Mitbringsel mit Geschichte</h3>
            <button
              type="button"
              onClick={() => onOpen('shops')}
              className="inline-flex cursor-pointer items-center gap-space-8 border-0 bg-transparent p-space-0 cdx-type-body-medium text-text-primary hover:underline"
            >
              Alle Läden entdecken
              <Icon name="arrow-right" size="sm" />
            </button>
          </div>
          <p className="m-0 max-w-[640px] cdx-type-body-medium text-text-secondary">Kaufhäuser, Höfe und Lieblingsläden, an denen sich das Stöbern lohnt.</p>
        </div>
        <Grid>
          {stores.map(({ city, offer }) => (
            <li key={offer.id}>
              <ExperienceCard
                id={offer.id}
                image={experienceImage(offer.id) ?? experienceImage(`stadt-${city.key}`)}
                deal={offer.deal}
                metaIcon="location-pin/outline"
                meta={`${offer.meta} · ${city.name}`}
                title={offer.title}
                sub={offer.sub}
                saved={Boolean(saved[offer.id])}
                onToggle={onToggle}
              />
            </li>
          ))}
        </Grid>
      </article>
    </section>
  );
}

/** Tageszeit einer Station aus der Uhrzeit: bestimmt, welche Angebote der Stadt dazu passen. */
const dayPart = (time: string): 'morning' | 'noon' | 'afternoon' | 'evening' => {
  const hour = Number(time.slice(0, 2));
  return hour < 11 ? 'morning' : hour < 14 ? 'noon' : hour < 18 ? 'afternoon' : 'evening';
};
const DAY_TIPS = {
  morning: 'Unser Tipp: Tickets vorab buchen – so beginnt der Vormittag ohne Warteschlange.',
  noon: 'Unser Tipp: rechtzeitig reservieren, mittags sind die besten Plätze schnell vergeben.',
  afternoon: 'Unser Tipp: etwas Luft einplanen – die schönsten Entdeckungen liegen am Weg.',
  evening: 'Unser Tipp: Mit dem Mitarbeitervorteil sitzen Sie auf den guten Plätzen und lassen den Tag bei einem Dinner ausklingen.',
} as const;

interface PlanOffer {
  id: string;
  title: string;
  sub: string;
  meta: string;
  price: string;
  deal: string;
  icon: 'calendar/outline' | 'location-pin/outline' | 'alarm';
  note?: string;
}

/**
 * Bild eines Angebots auf der Tagesplan-Seite – dort hat jede Karte ein Bild: das eigene Motiv des Angebots, sonst ein
 * zugeordnetes Motiv der Stadt, sonst ein allgemeines Motiv der Art (Bühne, Restaurant) und zuletzt das CI-Hintergrundbild.
 */
const PLAN_IMAGES: Record<string, string> = {
  'berlin-sight-0': 'stadt-berlin',
  'berlin-sight-1': 'berlin-day-0',
  'berlin-sight-2': 'hero-berlin',
  'berlin-sight-3': 'tw-berlin-sights',
  'hamburg-sight-0': 'trip-hamburg-hafen',
  'hamburg-sight-1': 'trip-hamburg-speicherstadt',
  'hamburg-sight-2': 'stadt-hamburg',
  'hamburg-sight-3': 'trip-hamburg',
  'hamburg-mus-0': 'hamburg-day-2',
  'mnchen-sight-0': 'mnchen-day-0',
  'mnchen-sight-2': 'stadt-mnchen',
  'mnchen-sight-3': 'stadt-mnchen',
  'mnchen-mus-0': 'berlin-mus-2',
  'dsseldorf-sight-0': 'dsseldorf-day-0',
  'dsseldorf-sight-1': 'dsseldorf-day-2',
  'dsseldorf-sight-2': 'dsseldorf-day-2',
  'dsseldorf-mus-0': 'dsseldorf-day-3',
  'frankfurt-sight-0': 'frankfurt-day-2',
  'frankfurt-sight-1': 'frankfurt-day-1',
  'frankfurt-sight-2': 'frankfurt-day-0',
  'frankfurt-mus-0': 'frankfurt-day-3',
};
function planImage(city: ExperienceCity, id: string): string {
  const [, kind, digits] = id.match(/-(mus|din|hot|shop|sight)-(\d+)$/) ?? [];
  const index = Number(digits ?? 0);
  // Themenmotive ohne Stadtbezug (Bühne, Küche, Brunch, Hotelzimmer, Laden) für Angebote ohne eigenes Bild – nie das
  // Foto eines anderen Hauses oder einer anderen Stadt.
  const generic =
    kind === 'din'
      ? ['berlin-din-1', 'berlin-din-1', 'tw-berlin-dinner', 'berlin-din-3'][index % 4]!
      : kind === 'mus'
        ? ['tw-berlin-musicals', 'berlin-mus-2', 'berlin-mus-3', 'berlin-mus-2'][index % 4]!
        : kind === 'hot'
          ? 'tw-berlin-hotels'
          : kind === 'shop'
            ? 'tw-berlin-shops'
            : `stadt-${city.key}`;
  return experienceImage(id) ?? experienceImage(PLAN_IMAGES[id] ?? '') ?? experienceImage(generic) ?? experienceImage(`stadt-${city.key}`) ?? ciBackground;
}


/** Angebote der Stadt, die zu einer Station des Tagesplans passen (je Tageszeit zwei bis drei). */
function planOffers(city: ExperienceCity, part: ReturnType<typeof dayPart>): PlanOffer[] {
  const sight = (index: number): PlanOffer | null => {
    const entry = city.sights[index];
    return entry ? { id: `${city.key}-sight-${index}`, title: entry[0], meta: entry[1], sub: entry[2], price: entry[3], deal: entry[4], icon: 'alarm' } : null;
  };
  const show = (index: number): PlanOffer | null => {
    const entry = city.musicals[index];
    return entry ? { id: `${city.key}-mus-${index}`, title: entry[0], sub: entry[1], meta: entry[2], price: entry[3], deal: entry[4], icon: 'calendar/outline' } : null;
  };
  const dinner = (index: number): PlanOffer | null => {
    const entry = experienceDinner[index];
    return entry
      ? { id: `${city.key}-din-${index}`, title: entry[0], sub: entry[1], meta: city.districts[index]!, price: entry[2], deal: entry[3], icon: 'location-pin/outline', note: 'p. P.' }
      : null;
  };
  const picks =
    part === 'morning'
      ? [sight(1), sight(0)]
      : part === 'noon'
        ? [dinner(3), dinner(2)]
        : part === 'afternoon'
          ? [sight(2), sight(3)]
          : [show(0), show(1), dinner(city.key === 'berlin' ? 0 : 1)];
  return picks.filter((entry): entry is PlanOffer => entry !== null);
}

/**
 * Landingpage eines Tagesplans („Ein perfekter Tag in {Stadt}"): redaktionell aufgebaute Content-Seite. Oben die Bühne
 * mit Titel und Einleitung, darunter je Station ein Abschnitt – links Titel, Uhrzeit, Text und Redaktionstipp (ohne Bild),
 * rechts die dazu passenden Angebote der Stadt als Karten (zu einer Station kann es mehrere geben). Am Ende der Weg zu
 * allen Angeboten der Stadt.
 */
function DayPlanPage({
  city,
  navHeight,
  saved,
  onToggle,
  onBack,
}: {
  city: ExperienceCity;
  navHeight: number;
  saved: Record<string, boolean>;
  onToggle: (id: string) => void;
  onBack: () => void;
}) {
  const heroImage = experienceImage(`hero-${city.key}`) ?? experienceImage(`stadt-${city.key}`) ?? ciBackground;
  const stations = city.day.map(([time, title, text]) => {
    const part = dayPart(time);
    return { time, title, text, part, offers: planOffers(city, part) };
  });
  const offerCount = stations.reduce((sum, station) => sum + station.offers.length, 0);
  return (
    <>
      <section
        aria-label={`Tagesplan für ${city.name}`}
        data-stage-hero
        style={{ marginTop: -navHeight, paddingTop: navHeight + 16 }}
        className="relative isolate z-[1] mx-auto flex min-h-[380px] w-full flex-col justify-center bg-gradient-brand px-[max(16px,calc((100%-var(--cdx-layout-container-max))/2))] pb-space-48 text-text-inverse md:min-h-[440px] md:px-[max(32px,calc((100%-var(--cdx-layout-container-max))/2))] md:pb-space-64"
      >
        <img src={heroImage} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-[rgba(15,15,20,0.55)] via-[rgba(15,15,20,0.45)] to-[rgba(15,15,20,0.8)]" />
        <div className="flex flex-col items-center gap-space-16 text-center">
          <h1 className="m-0 cdx-type-heading-h1 text-balance text-brand-light-sky-300 md:!text-[48px] md:!leading-[52px]">Ein perfekter Tag in {city.name}</h1>
          <p className="m-0 max-w-[680px] cdx-type-body-large">
            {stations.length === 3 ? 'Drei' : 'Vier'} Stationen vom ersten Kaffee bis zum letzten Applaus, von unserer Redaktion für Sie ausgearbeitet. Zu jeder Station
            finden Sie die passenden Angebote – einzeln buchbar, mit Ihrem Mitarbeitervorteil.
          </p>
          <p className="m-0 cdx-type-label-strong">
            {stations.length} Stationen · {offerCount} Angebote
          </p>
        </div>
      </section>

      <PageContainer>
        <div className="flex flex-col gap-space-32 pt-space-8">
          <Button variant="tertiary" size="sm" className="cb-back-link self-start" iconLeft={<Icon name="arrow-left" size="sm" />} onClick={onBack}>
            Zurück zu {city.name}
          </Button>

          <ol className="m-0 flex list-none flex-col gap-space-24 p-0">
            {stations.map((station, index) => (
              <li key={station.time}>
                <article className="grid gap-space-24 rounded-32 bg-bg-surface p-space-16 md:p-space-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
                  {/* Links nur Text, die Überschrift zuerst (oben links); kein Leitbild. */}
                  <div className="flex flex-col gap-space-12">
                    <h2 className="m-0 cdx-type-heading-h2 text-balance text-text-primary">
                      {index + 1}. {station.title}
                    </h2>
                    <p className="m-0 flex items-center gap-space-4 cdx-type-label-strong tabular-nums text-text-secondary">
                      <Icon name="alarm" size="sm" />
                      {station.time} Uhr
                    </p>
                    <p className="m-0 cdx-type-body-large text-text-primary">{station.text}</p>
                    <p className="m-0 cdx-type-body-medium text-text-secondary">{DAY_TIPS[station.part]}</p>
                  </div>
                  <div className="flex flex-col gap-space-12">
                    <h3 className="m-0 cdx-type-label-strong text-text-secondary">
                      {station.offers.length === 1 ? 'Passendes Angebot' : `${station.offers.length} passende Angebote`}
                    </h3>
                    {/* Die Karten liegen auf der Seitenfläche-Farbe, damit sie sich von der weißen Station abheben. */}
                    <ul className={`m-0 grid list-none gap-space-16 p-0 sm:grid-cols-2 ${station.offers.length > 2 ? 'xl:grid-cols-3' : ''}`}>
                      {station.offers.map((offer) => (
                        <li key={offer.id}>
                          <ExperienceCard
                            id={offer.id}
                            image={planImage(city, offer.id)}
                            deal={offer.deal}
                            metaIcon={offer.icon}
                            meta={offer.meta}
                            title={offer.title}
                            sub={offer.sub}
                            price={offer.price}
                            {...(offer.note ? { priceNote: offer.note } : {})}
                            saved={Boolean(saved[offer.id])}
                            onToggle={onToggle}
                            surface="canvas"
                          />
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </li>
            ))}
          </ol>

        </div>
      </PageContainer>

      {/* Abschluss über die ganze Viewport-Breite auf dem CI-Hintergrundbild: Überschrift in Light Sky Blue, Text weiß,
          Button Primary im dunklen Theme. Ohne Abstand zum Footer (gleicht dessen oberen Außenabstand aus). */}
      <section
        aria-label={`Mehr in ${city.name}`}
        className="relative isolate -mb-space-32 mt-space-32 flex flex-col items-center gap-space-16 overflow-hidden bg-brand-jet-black-300 px-space-16 py-space-64 text-center text-text-inverse md:py-[88px]"
      >
        <img src={ciBackground} alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[rgba(15,15,20,0.35)]" />
        <h2 className="m-0 cdx-type-heading-h1 text-balance text-brand-light-sky-300">Noch mehr in {city.name} entdecken</h2>
        <p className="m-0 max-w-[560px] cdx-type-body-large">
          Shows, Restaurants, Hotels und Sehenswürdigkeiten – alle {city.total} Angebote der Stadt zu Ihren Mitarbeiterkonditionen.
        </p>
        <Button variant="primary" theme="dark" size="lg" iconRight={<Icon name="arrow-right" size="md" />} onClick={onBack}>
          Alle Angebote in {city.name}
        </Button>
      </section>
    </>
  );
}

type SuggestIcon = 'calendar/outline' | 'guests' | 'nights' | 'shopping-cart' | 'location-pin/outline' | 'alarm';
/**
 * Farben der Icon-Felder in den Suchvorschlägen (Fläche pastell, Icon kräftig) – je Art eine eigene Farbe wie in der
 * Vorlage. Abweichung: Die Bibliothek hat dafür außer Light Sky keine Pastell-Tokens; die Werte stehen deshalb hier.
 */
const SUGGEST_TONES: Record<SuggestIcon, { bg: string; fg: string }> = {
  'calendar/outline': { bg: '#F3D3DC', fg: '#A8325A' },
  guests: { bg: '#F6E1CF', fg: '#B5651D' },
  nights: { bg: '#C9DCF0', fg: '#2F5D8C' },
  'shopping-cart': { bg: '#E6D0EC', fg: '#7B3F98' },
  'location-pin/outline': { bg: '#D5E8D4', fg: '#3F7A3D' },
  alarm: { bg: '#D3E4EA', fg: '#3C6E7E' },
};

type FilterGroup = 'Zeitraum' | 'Kategorie' | 'Subkategorie';
const FILTER_GROUPS: [FilterGroup, string[]][] = [
  ['Zeitraum', ['Heute', 'Dieses Wochenende', 'Nächste 7 Tage', 'Nächste 30 Tage']],
  ['Kategorie', ['Shows und Musicals', 'Restaurants', 'Hotels', 'Läden', 'Sehenswürdigkeiten']],
  ['Subkategorie', ['Musical', 'Varieté', 'Konzert', 'Comedy', 'Fine Dining', 'Brunch', 'Museum', 'Stadtführung']],
];
const SORT_OPTIONS = [
  { value: 'empfohlen', label: 'Empfohlen' },
  { value: 'vorteil', label: 'Höchster Vorteil' },
  { value: 'preis-auf', label: 'Preis aufsteigend' },
  { value: 'preis-ab', label: 'Preis absteigend' },
  { value: 'neu', label: 'Neueste zuerst' },
];

interface DetailOffer {
  id: string;
  kind: 'mus' | 'din' | 'hot' | 'shop' | 'sight';
  kindLabel: string;
  title: string;
  sub: string;
  meta: string;
  metaIcon: 'calendar/outline' | 'location-pin/outline' | 'alarm';
  price?: string;
  priceNote?: string;
  deal: string;
  rating?: string;
}

/** Angebot einer Stadt aus seiner Kennung (`{stadt}-{art}-{index}`), für die Detailseite. */
function resolveOffer(city: ExperienceCity, id: string | null): DetailOffer | null {
  const match = id?.match(/-(mus|din|hot|shop|sight)-(\d+)$/);
  if (!id || !match || !id.startsWith(`${city.key}-`)) return null;
  const index = Number(match[2]);
  const kind = match[1] as DetailOffer['kind'];
  if (kind === 'mus') {
    const entry = city.musicals[index];
    return entry ? { id, kind, kindLabel: 'Show', title: entry[0], sub: entry[1], meta: entry[2], metaIcon: 'calendar/outline', price: entry[3], deal: entry[4] } : null;
  }
  if (kind === 'din') {
    const entry = experienceDinner[index];
    return entry
      ? { id, kind, kindLabel: 'Restaurant', title: entry[0], sub: entry[1], meta: city.districts[index] ?? city.name, metaIcon: 'location-pin/outline', price: entry[2], priceNote: 'p. P.', deal: entry[3] }
      : null;
  }
  if (kind === 'hot') {
    const entry = (experienceCityHotels[city.key] ?? experienceHotels)[index];
    return entry
      ? { id, kind, kindLabel: 'Hotel', title: entry[0], sub: entry[1], rating: entry[2], price: entry[3], priceNote: 'pro Nacht', deal: entry[4], meta: entry[6] ?? entry[5] ?? city.districts[index] ?? city.name, metaIcon: 'location-pin/outline' }
      : null;
  }
  if (kind === 'shop') {
    const entry: [string, string, string, string?] | undefined = (experienceCityShops[city.key] ?? experienceShops)[index];
    return entry ? { id, kind, kindLabel: 'Laden', title: entry[0], sub: entry[1], deal: entry[2], meta: entry[3] ?? city.districts[(index + 1) % 4] ?? city.name, metaIcon: 'location-pin/outline' } : null;
  }
  const entry = city.sights[index];
  return entry ? { id, kind, kindLabel: 'Sehenswürdigkeit', title: entry[0], meta: `${entry[1]} · ${entry[2]}`, sub: entry[2], metaIcon: 'alarm', price: entry[3], deal: entry[4] } : null;
}

/** Angebotsoptionen der Seitenleiste je Art des Angebots: Name, Erklärung, Code. */
function detailOptions(offer: DetailOffer): { name: string; description: string; code: string }[] {
  const code = (suffix: string) => `CBX-${offer.id.replace(/[^a-z0-9]/gi, '').slice(-6).toUpperCase()}-${suffix}`;
  const from = offer.price ? ` ab ${offer.price}` : '';
  switch (offer.kind) {
    case 'mus':
      return [
        { name: `Tickets Kategorie 1${from}`, description: 'Beste Plätze im Parkett. Code generieren und im Ticketshop des Veranstalters einlösen.', code: code('K1') },
        { name: 'Tickets Kategorie 2', description: 'Gute Sicht zum kleineren Preis – solange der Vorrat reicht.', code: code('K2') },
      ];
    case 'din':
      return [
        { name: `Tisch reservieren${from}`, description: 'Code bei der Online-Reservierung angeben, der Vorteil wird auf die Rechnung angerechnet.', code: code('TISCH') },
        { name: 'Gutschein verschenken', description: 'Als Wertgutschein zum Mitarbeiterpreis, ein Jahr gültig.', code: code('GUT') },
      ];
    case 'hot':
      return [
        { name: `Zimmer buchen${from}`, description: 'Code im Buchungsportal des Hotels eingeben – gültig nach Verfügbarkeit.', code: code('ZIMMER') },
        { name: 'Zimmer mit Frühstück', description: 'Derselbe Vorteil auf die Rate inklusive Frühstück.', code: code('FRUEH') },
      ];
    case 'shop':
      return [{ name: `${offer.deal} auf Ihren Einkauf`, description: 'Code an der Kasse vorzeigen oder im Onlineshop eingeben.', code: code('SHOP') }];
    default:
      return [
        { name: `Ticket Erwachsene${from}`, description: 'Code generieren und im Ticketshop einlösen, Zeitfenster frei wählbar.', code: code('ERW') },
        { name: 'Ticket Kinder und Ermäßigte', description: 'Mit demselben Vorteil für Kinder, Schüler und Studierende.', code: code('KIND') },
      ];
  }
}

/**
 * Angebotsdetailseite in cb Experiences, aufgebaut wie die Detailseite des Vorteilsportals: links der Inhalt (Titel,
 * Angaben, Bild, Angebotsdetails, Bedingungen, häufige Fragen, weitere Angebote), rechts die Seitenleiste (`Sidenav`)
 * mit den Angebotsoptionen (`Kaufoption`: Code generieren, kopieren, zum Anbieter), Hinweis und Merkliste. Unter 1100 px
 * steht die Seitenleiste direkt unter dem Bild.
 */
function ExperienceDetail({
  city,
  offer,
  saved,
  onToggle,
  onBack,
}: {
  city: ExperienceCity;
  offer: DetailOffer;
  saved: Record<string, boolean>;
  onToggle: (id: string) => void;
  onBack: () => void;
}) {
  const toast = useToast();
  const isDesktop = useMediaQuery('(min-width: 1100px)');
  const { codes, markCodeGenerated } = usePortalState();
  const image = planImage(city, offer.id);
  const options = detailOptions(offer);
  const others = (['mus', 'din', 'hot', 'shop', 'sight'] as const)
    .flatMap((kind) => [0, 1, 2, 3].map((index) => resolveOffer(city, `${city.key}-${kind}-${index}`)))
    .filter((entry): entry is DetailOffer => entry !== null && entry.id !== offer.id)
    .sort((a, b) => Number(b.kind === offer.kind) - Number(a.kind === offer.kind))
    .slice(0, 3);
  const faqs: [string, string][] = [
    ['Wie nutze ich das Angebot?', 'Wählen Sie rechts eine Angebotsoption, generieren Sie Ihren persönlichen Code und lösen Sie ihn beim Anbieter ein. Der Code wird dabei automatisch kopiert.'],
    ['Kann ich das Angebot auch für Begleitpersonen nutzen?', 'Ja, der Mitarbeitervorteil gilt in der Regel auch für Ihre Begleitung in derselben Buchung. Details stehen in den Bedingungen des Anbieters.'],
    ['Kann ich stornieren oder umbuchen?', 'Es gelten die Storno- und Umbuchungsbedingungen des jeweiligen Anbieters. Sie finden sie im Buchungsprozess, bevor Sie verbindlich buchen.'],
  ];
  const sidebar = (
    <Sidenav
      role="region"
      aria-label="Angebot nutzen"
      className="w-full md:w-full lg:sticky lg:top-[96px] lg:w-[340px] lg:self-start [&>div]:!border-0 [&>div:last-of-type]:shadow-[0_8px_16px_-4px_rgba(0,0,0,0.22)] [&_hr]:hidden max-sm:-mx-space-16 max-sm:!w-[calc(100%+32px)] max-sm:!max-w-none max-sm:[&>div:last-of-type]:!rounded-24 max-sm:[&>div:last-of-type]:!rounded-tr-none"
      offerSpecial={<OfferSpecial level="medium">{offer.deal} Mitarbeitervorteil</OfferSpecial>}
    >
      <SidenavSection title="Angebot nutzen" className="[&_h3]:!text-[20px] [&_h3]:!leading-[24px]">
        <div className="flex flex-col gap-space-24">
          {options.map((option, index) => {
            const key = `${offer.id}:${index}`;
            return (
              <div key={option.name} className="flex flex-col gap-space-8">
                <div className="flex flex-col gap-space-4">
                  <h4 className="m-0 cdx-type-heading-h4 text-text-primary">{option.name}</h4>
                  <p className="m-0 cdx-type-body-small text-text-secondary">{option.description}</p>
                </div>
                <Kaufoption
                  layout="compact"
                  headingTag="h4"
                  className="[&>div:first-child]:hidden"
                  name={option.name}
                  code={option.code}
                  status={codes[key] ? 'generated' : 'default'}
                  onStatusChange={() => markCodeGenerated(key)}
                  onGenerate={() => {
                    void copyText(option.code).then((copied) =>
                      toast({
                        variant: 'success',
                        title: copied ? 'Code generiert und kopiert' : 'Vorteilscode generiert',
                        description: copied ? `${option.code} liegt in Ihrer Zwischenablage – gültig für ${offer.title}.` : `${option.code} – gültig für ${offer.title}.`,
                      }),
                    );
                  }}
                  onCopy={() => toast({ variant: 'success', description: 'Code in die Zwischenablage kopiert.' })}
                  onShop={() => toast({ variant: 'info', description: 'Die Seite des Anbieters öffnet sich im Portal in einem neuen Tab. In dieser Vorschau werden keine externen Seiten geöffnet.' })}
                />
              </div>
            );
          })}
          <OfferNote subject={offer.title} />
        </div>
      </SidenavSection>
      <SidebarBookmark bookmarked={Boolean(saved[offer.id])} onToggle={() => onToggle(offer.id)} />
    </Sidenav>
  );
  return (
    <>
    <PageContainer aside={isDesktop ? sidebar : undefined}>
      <article aria-labelledby="exp-angebot-titel" className={`flex flex-col gap-space-32 ${isDesktop ? 'pt-[26px]' : ''}`}>
        <div className="flex flex-col gap-space-12">
          <Button variant="tertiary" size="sm" className="cb-back-link self-start" iconLeft={<Icon name="arrow-left" size="sm" />} onClick={onBack}>
            Zurück zu {city.name}
          </Button>
          <h1 id="exp-angebot-titel" className="m-0 cdx-type-heading-h1 text-balance text-text-primary">
            {offer.title}
          </h1>
          <p className="m-0 flex flex-wrap items-center gap-x-space-16 gap-y-space-4 cdx-type-body-medium font-semibold text-text-primary">
            <span>{offer.kindLabel} in {city.name}</span>
            <span className="flex items-center gap-space-4">
              <Icon name={offer.metaIcon} size="sm" />
              {offer.meta}
            </span>
            {offer.price ? (
              <span>
                ab {offer.price}
                {offer.priceNote ? ` ${offer.priceNote}` : ''}
              </span>
            ) : null}
          </p>
          {offer.rating ? <Rating readonly size="sm" value={Number(offer.rating.replace(',', '.'))} showValue aria-label={`Bewertung ${offer.rating} von 5`} /> : null}
          {/* Das Bild nimmt höchstens die halbe Inhaltsbreite ein (mobil die ganze), wie das Einzelbild der Angebotsdetailseite
              im Vorteilsportal. Gäbe es mehrere Bilder, stünden sie rechts daneben untereinander (dort: `OfferGallery`). */}
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-24 bg-bg-surface sm:w-1/2 sm:min-w-[400px]">
            <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <span className="absolute bottom-space-16 right-space-16">
              <DiscountBadge discount={offer.deal} size="lg" border="white" />
            </span>
          </div>
        </div>

        {!isDesktop ? sidebar : null}

        <section aria-labelledby="exp-angebot-details" className="flex flex-col gap-space-12">
          <h2 id="exp-angebot-details" className="m-0 cdx-type-heading-h2 text-text-primary">
            Angebotsdetails
          </h2>
          <p className="m-0 cdx-type-body-large text-text-primary">{offer.sub}</p>
          <p className="m-0 cdx-type-body-medium text-text-secondary">
            Mit Ihrem Mitarbeitervorteil sparen Sie {offer.deal.replace('−', '')} auf dieses Angebot in {city.name}. Wählen Sie rechts die passende Option, generieren Sie Ihren
            persönlichen Code und lösen Sie ihn direkt beim Anbieter ein.
          </p>
        </section>

        <section aria-labelledby="exp-angebot-bedingungen" className="flex flex-col gap-space-12">
          <h2 id="exp-angebot-bedingungen" className="m-0 cdx-type-heading-h2 text-text-primary">
            Bedingungen
          </h2>
          <p className="m-0 cdx-type-body-medium text-text-secondary">
            Der Vorteil gilt nach Verfügbarkeit und ist nicht mit anderen Aktionen kombinierbar. Es gelten die Geschäftsbedingungen des Anbieters.
          </p>
          <Alert variant="warning" title="Vertrauliche Firmenkonditionen" description={confidentialityNotice} role="note" />
        </section>

        <section aria-labelledby="exp-angebot-fragen" className="flex flex-col">
          <h2 id="exp-angebot-fragen" className="m-0 mb-space-12 cdx-type-heading-h2 text-text-primary">
            Häufige Fragen, schnell beantwortet
          </h2>
          <Accordion type="single" collapsible defaultValue="faq-0">
            {faqs.map(([question, answer], index) => (
              <AccordionItem key={question} value={`faq-${index}`}>
                <AccordionTrigger>{question}</AccordionTrigger>
                <AccordionContent>{answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

      </article>
    </PageContainer>
    {/* Cross-Selling gehört nicht mehr zum Angebot: Es steht unter dem Seitenraster über die volle Inhaltsbreite – die
        Seitennavigation endet mit den häufigen Fragen. Nach unten mit mehr Abstand zum Seitenende. */}
    <div className="mx-auto w-full px-[max(16px,calc((100%-var(--cdx-layout-container-max))/2))] md:px-[max(32px,calc((100%-var(--cdx-layout-container-max))/2))] pb-[72px] pt-space-32 md:pb-[104px] md:pt-space-48">
        {others.length > 0 ? (
          <section aria-labelledby="exp-angebot-mehr" className="flex flex-col gap-space-16">
            <h2 id="exp-angebot-mehr" className="m-0 cdx-type-heading-h2 text-text-primary">
              Das könnte Ihnen auch gefallen
            </h2>
            <ul className="m-0 grid list-none grid-cols-1 gap-space-16 p-0 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((entry) => (
                <li key={entry.id}>
                  <ExperienceCard
                    id={entry.id}
                    image={planImage(city, entry.id)}
                    deal={entry.deal}
                    metaIcon={entry.metaIcon}
                    meta={entry.meta}
                    title={entry.title}
                    sub={entry.sub}
                    {...(entry.price ? { price: entry.price } : {})}
                    {...(entry.priceNote ? { priceNote: entry.priceNote } : {})}
                    {...(entry.rating ? { rating: entry.rating } : {})}
                    saved={Boolean(saved[entry.id])}
                    onToggle={onToggle}
                  />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
    </div>
    </>
  );
}

/**
 * Angebote je Themenwelt (Art und Index im Datensatz der Stadt) samt Einleitung. Die großen Themenwelten zeigen alle
 * Angebote ihrer Art; die weiteren Themenwelten (Subkategorien) eine passende Auswahl.
 */
const THEME_OFFERS: Record<string, { text: string; ids: string[] }> = {
  'Musicals und Shows': { text: 'Große Bühnen, kleine Varietés und Premieren.', ids: ['mus-0', 'mus-1', 'mus-2', 'mus-3'] },
  'Best dinner spots': { text: 'Von Rooftop bis Chef’s Table.', ids: ['din-0', 'din-1', 'din-2', 'din-3'] },
  Sehenswürdigkeiten: { text: 'Die Klassiker, ohne Warteschlange.', ids: ['sight-0', 'sight-1', 'sight-2', 'sight-3'] },
  'Boutique-Hotels': { text: 'Kleine Häuser mit großem Charakter.', ids: ['hot-0', 'hot-1', 'hot-2'] },
  'Besondere Läden': { text: 'Manufakturen, Höfe und Lieblingsläden.', ids: ['shop-0', 'shop-1', 'shop-2', 'shop-3'] },
  'Comedy und Kabarett': { text: 'Kleine Bühnen, große Pointen.', ids: ['mus-3', 'mus-2'] },
  Museen: { text: 'Von alter Kunst bis Technik zum Anfassen.', ids: ['sight-1', 'sight-3'] },
  'Rooftop-Bars': { text: 'Drinks mit Blick über die Dächer.', ids: ['din-0', 'din-2'] },
  'Wellness und Spa': { text: 'Auszeit mit Sauna, Massage und Pool.', ids: ['hot-0', 'hot-2'] },
  Familienausflüge: { text: 'Tierpark, Technik und Abenteuer für alle.', ids: ['sight-0', 'sight-2', 'sight-1'] },
  Nachtleben: { text: 'Clubs, Bars und späte Konzerte.', ids: ['mus-0', 'mus-1', 'din-2'] },
  Stadtführungen: { text: 'Zu Fuß, per Rad oder mit dem Schiff.', ids: ['sight-2', 'sight-3'] },
};

/**
 * Listenansicht einer Themenwelt bzw. Subkategorie: Kopf mit Titel und Angebotszahl, darunter die Angebote als
 * Listenzeilen im Design der Listenansicht des Vorteilsportals – weiße Karte (Radius 24, ohne Rahmen), links das
 * quadratische Bild (140, mobil 132), rechts Titel 18/22, Ort bzw. Termin, Beschreibung; Discount oben rechts, unten
 * rechts Merken (Secondary-Icon-Button) und „Zum Angebot". Die ganze Zeile führt zur Angebotsdetailseite.
 */
function ThemeList({
  city,
  theme,
  saved,
  onToggle,
  onBack,
}: {
  city: ExperienceCity;
  theme: string;
  saved: Record<string, boolean>;
  onToggle: (id: string) => void;
  onBack: () => void;
}) {
  const [, setListParams] = useSearchParams();
  const offers = (THEME_OFFERS[theme]?.ids ?? [])
    .map((id) => resolveOffer(city, `${city.key}-${id}`))
    .filter((entry): entry is DetailOffer => entry !== null);
  const open = (id: string) => {
    setListParams({ stadt: city.name, angebot: id });
    window.scrollTo({ top: 0 });
  };
  return (
    <PageContainer>
      <div className="flex flex-col gap-space-24 pt-space-8">
        <div className="flex flex-col gap-space-8">
          <Button variant="tertiary" size="sm" className="cb-back-link self-start" iconLeft={<Icon name="arrow-left" size="sm" />} onClick={onBack}>
            Zurück zu {city.name}
          </Button>
          <h1 className="m-0 cdx-type-heading-h1 text-balance text-text-primary">
            {theme} in {city.name}
          </h1>
          <p className="m-0 cdx-type-body-large text-text-secondary">{THEME_OFFERS[theme]?.text}</p>
          <p role="status" className="m-0 cdx-type-body-medium text-text-secondary">
            <strong className="font-semibold text-text-primary tabular-nums">{offers.length}</strong> {offers.length === 1 ? 'Angebot' : 'Angebote'}
          </p>
        </div>
        <ul className="m-0 flex list-none flex-col gap-space-12 p-0">
          {offers.map((offer) => (
            <li key={offer.id}>
              <article className="cb-lift relative flex items-stretch gap-space-12 rounded-24 bg-bg-surface p-space-16 sm:gap-space-16">
                <div className="aspect-square w-[132px] shrink-0 self-start overflow-hidden rounded-16 sm:w-[140px]">
                  <img src={planImage(city, offer.id)} alt="" loading="lazy" className="h-full w-full object-cover" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-space-8">
                  <div className="flex min-w-0 flex-col gap-space-4">
                    <div className="flex items-start gap-space-8">
                      <h2 className="m-0 min-w-0 flex-1 cdx-type-heading-h3 !text-[18px] !leading-[22px] text-text-primary">
                        <a
                          href={hashHref(`${paths.world('experience')}?stadt=${encodeURIComponent(city.name)}&angebot=${offer.id}`)}
                          onClick={(event) => {
                            event.preventDefault();
                            open(offer.id);
                          }}
                          className="text-inherit no-underline before:absolute before:inset-0 before:content-[''] hover:underline"
                        >
                          {offer.title}
                        </a>
                      </h2>
                      <span className="shrink-0">
                        <DiscountBadge discount={offer.deal} size="sm" border="white" />
                      </span>
                    </div>
                    {offer.rating ? <Rating readonly size="sm" value={Number(offer.rating.replace(',', '.'))} showValue aria-label={`Bewertung ${offer.rating} von 5`} /> : null}
                    <p className="m-0 flex flex-wrap items-center gap-x-space-12 gap-y-space-4 cdx-type-label-strong text-text-primary">
                      <span className="flex items-center gap-space-4">
                        <Icon name={offer.metaIcon} size="md" />
                        {offer.meta}
                      </span>
                      {offer.price ? (
                        <span>
                          ab {offer.price}
                          {offer.priceNote ? ` ${offer.priceNote}` : ''}
                        </span>
                      ) : null}
                    </p>
                    <p className="m-0 line-clamp-2 cdx-type-body-medium text-text-primary">{offer.sub}</p>
                  </div>
                  <div className="relative z-10 mt-auto flex shrink-0 items-center gap-space-8 self-end">
                    <IconButton
                      variant="secondary"
                      size="sm"
                      label={saved[offer.id] ? `${offer.title} von der Merkliste entfernen` : `${offer.title} merken`}
                      aria-pressed={Boolean(saved[offer.id])}
                      icon={<Icon name={saved[offer.id] ? 'bookmark/filled' : 'bookmark/outline'} size="sm" />}
                      onClick={() => onToggle(offer.id)}
                    />
                    <Button size="sm" iconRight={<Icon name="arrow-right" size="sm" />} aria-label={`Zum Angebot ${offer.title}`} onClick={() => open(offer.id)}>
                      Zum Angebot
                    </Button>
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </PageContainer>
  );
}

/**
 * Kartenreihe als Karussell: horizontal scrollbar (wischen, scrollen) und mit zwei Pfeil-Knöpfen rechts neben dem Titel –
 * je Klick eine Karte weiter; am Anfang bzw. Ende ist der jeweilige Knopf deaktiviert.
 */
function CardCarousel({ title, label, children, loop = false }: { title: string; label: string; children: ReactNode; /** Endlos-Reihe: Die Karten wiederholen sich in beide Richtungen. */ loop?: boolean }) {
  // Endlos-Reihe: Die Karten stehen dreimal hintereinander; die Reihe startet im mittleren Satz und springt beim Scrollen
  // unbemerkt um genau einen Satz zurück bzw. vor, sobald sie den mittleren Satz verlässt.
  const sets = loop ? [0, 1, 2] : [0];
  const items = Children.toArray(children);
  const listRef = useRef<HTMLUListElement>(null);
  const [state, setState] = useState({ scrollable: false, start: true, end: false });
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const update = () =>
      setState({
        scrollable: list.scrollWidth > list.clientWidth + 1,
        start: !loop && list.scrollLeft <= 1,
        end: !loop && list.scrollLeft + list.clientWidth >= list.scrollWidth - 1,
      });
    const first = list.firstElementChild as HTMLElement | null;
    const setWidth = () => (first ? (first.offsetWidth + 16) * (list.children.length / 3) : 0);
    let timer = 0;
    const wrap = () => {
      const width = setWidth();
      if (!width) return;
      if (list.scrollLeft < width * 0.5) list.scrollLeft += width;
      else if (list.scrollLeft > width * 1.5) list.scrollLeft -= width;
    };
    if (loop) list.scrollLeft = setWidth();
    const onScroll = () => {
      update();
      if (!loop) return;
      // Erst nach dem Ausrollen umsetzen, damit das Einrasten nicht gestört wird.
      window.clearTimeout(timer);
      timer = window.setTimeout(wrap, 140);
    };
    update();
    list.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.clearTimeout(timer);
      list.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', update);
    };
  }, [loop]);
  const move = (direction: 1 | -1) => {
    const list = listRef.current;
    const item = list?.firstElementChild as HTMLElement | null;
    if (!list || !item) return;
    list.scrollBy({ left: direction * (item.offsetWidth + 16), behavior: 'smooth' });
  };
  return (
    <div className="flex min-w-0 flex-col gap-space-12 pt-space-32">
      {/* Über der Kartenreihe: Deren Luft für den Schatten ragt nach oben und würde die Knöpfe sonst überdecken. */}
      <div className="relative z-10 flex items-center justify-between gap-space-12">
        <h3 className="m-0 cdx-type-heading-h3 text-text-primary">{title}</h3>
        {state.scrollable ? (
          <div className="flex gap-space-8">
            <IconButton variant="secondary" size="sm" label="Zurück" disabled={state.start} icon={<Icon name="chevron-left" size="sm" />} onClick={() => move(-1)} />
            <IconButton variant="secondary" size="sm" label="Weiter" disabled={state.end} icon={<Icon name="chevron-right" size="sm" />} onClick={() => move(1)} />
          </div>
        ) : null}
      </div>
      {/* Rundum Luft (mit negativem Außenabstand ausgeglichen), damit der Schatten der Karten nicht abgeschnitten wird. */}
      <ul
        ref={listRef}
        aria-label={label}
        // Rechts läuft die Reihe über den Seitenrand hinaus bis an den Rand des Viewports (und beim Scrollen darüber).
        className={BLEED_LIST}
      >
        {loop
          ? sets.flatMap((set) =>
              items.map((item, index) => (isValidElement(item) ? cloneElement(item, { key: `${set}-${index}` }) : item)),
            )
          : children}
      </ul>
    </div>
  );
}

// Die Reihe läuft links und rechts über den Seitenrand hinaus bis an den Rand des Viewports: anfangs steht die erste
// Karte bündig mit dem Inhalt, beim Scrollen wandern die Karten auch links aus dem Viewport.
const BLEED_LIST =
  '-my-space-32 mx-0 -ml-[max(16px,calc((100vw-var(--cdx-layout-container-max))/2))] -mr-[max(16px,calc((100vw-var(--cdx-layout-container-max))/2))] flex snap-x snap-mandatory scroll-px-[max(16px,calc((100vw-var(--cdx-layout-container-max))/2))] list-none gap-space-16 overflow-x-auto py-space-32 pl-[max(16px,calc((100vw-var(--cdx-layout-container-max))/2))] pr-[max(16px,calc((100vw-var(--cdx-layout-container-max))/2))] [scrollbar-width:none] md:-ml-[max(32px,calc((100vw-var(--cdx-layout-container-max))/2))] md:-mr-[max(32px,calc((100vw-var(--cdx-layout-container-max))/2))] md:scroll-px-[max(32px,calc((100vw-var(--cdx-layout-container-max))/2))] md:pl-[max(32px,calc((100vw-var(--cdx-layout-container-max))/2))] md:pr-[max(32px,calc((100vw-var(--cdx-layout-container-max))/2))] [&::-webkit-scrollbar]:hidden';

/**
 * Angebotsreihe eines Abschnitts: wie „Weitere Themenwelten" eine Kartenreihe, die rechts bis an den Rand des Viewports
 * läuft – horizontal scrollbar (wischen) oder mit den Pfeil-Knöpfen oben rechts im Abschnitt, je Klick eine Karte. Passen
 * alle Karten in die Breite, entfallen die Knöpfe.
 */
function Grid({ children }: { children: ReactNode; cols?: 3 | 4 }) {
  const listRef = useRef<HTMLUListElement>(null);
  const [state, setState] = useState({ scrollable: false, start: true, end: false });
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const update = () => {
      const last = list.lastElementChild as HTMLElement | null;
      // Scrollbar erst, wenn die letzte Karte über die Content-Breite hinausragt (nicht schon wegen des Randausgleichs).
      const overflow = last ? last.offsetLeft + last.offsetWidth - list.scrollLeft > list.clientWidth - parseFloat(getComputedStyle(list).paddingRight) + 1 : false;
      setState({ scrollable: overflow || list.scrollLeft > 1, start: list.scrollLeft <= 1, end: list.scrollLeft + list.clientWidth >= list.scrollWidth - 1 });
    };
    update();
    list.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      list.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [children]);
  const move = (direction: 1 | -1) => {
    const list = listRef.current;
    const item = list?.firstElementChild as HTMLElement | null;
    if (!list || !item) return;
    list.scrollBy({ left: direction * (item.offsetWidth + 16), behavior: 'smooth' });
  };
  return (
    <>
      {state.scrollable ? (
        <div className="absolute right-space-0 top-space-0 z-10 hidden gap-space-8 sm:flex">
          <IconButton variant="secondary" size="sm" label="Zurück" disabled={state.start} icon={<Icon name="chevron-left" size="sm" />} onClick={() => move(-1)} />
          <IconButton variant="secondary" size="sm" label="Weiter" disabled={state.end} icon={<Icon name="chevron-right" size="sm" />} onClick={() => move(1)} />
        </div>
      ) : null}
      <ul ref={listRef} className={`${BLEED_LIST} [&>li]:w-[78%] [&>li]:shrink-0 [&>li]:snap-start sm:[&>li]:w-[340px] lg:[&>li]:w-[380px]`}>
        {children}
      </ul>
    </>
  );
}

/**
 * Produktseite cb Experiences nach dem Prototyp „cb Experiences", umgesetzt mit Tokens und Bausteinen von @cb/ui:
 * Bühne mit Stadtwahl (zuerst wählt der Nutzer eine der 16 Landeshauptstädte oder Frankfurt, per Suche oder Schnellauswahl; vorher
 * stehen unter der Bühne nur die Städte zur Wahl) → Filterzeile (Art, Chips, Trefferzahl) → Themenwelten → Musicals und Shows →
 * Restaurants → Redaktionstipp (Tagesplan) → Boutique-Hotels → besondere Läden → Sightseeing → weitere Reiseziele.
 * Die Auswahl „Alles / Erlebnisse / Hotels / Events" blendet die passenden Abschnitte ein.
 */
export function Experiences() {
  // Zuerst wählt der Nutzer eine Stadt (Suche oder Schnellauswahl); erst danach erscheinen deren Angebote.
  // Die gewählte Stadt steht in der Adresse (`?stadt=…`), damit auch die Kopfzeile sie anzeigen und ändern kann.
  const [params, setParams] = useSearchParams();
  const cityName = params.get('stadt');
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  // Wechselt die Stadt (auch über die Kopfzeile) oder beginnt die Seite neu, folgt das Suchfeld.
  // Nach der Stadtwahl sucht das Feld nicht mehr nach dem Reiseziel, sondern in den Angeboten der Stadt
  // (Veranstaltungen, Tickets, Events, Restaurants, Hotels). `term` ist der angewendete Suchbegriff.
  const [term, setTerm] = useState('');
  const resultsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setQuery('');
    setTerm('');
  }, [cityName]);
  const [focus, setFocus] = useState(false);
  const [type, setType] = useState<ExperienceType>('Alles');
  // Filter der Leiste: Zeitraum, Kategorie, Subkategorie (je Mehrfachauswahl) und rechts die Sortierung.
  const noFilters: Record<FilterGroup, string[]> = { Zeitraum: [], Kategorie: [], Subkategorie: [] };
  const [filters, setFilters] = useState<Record<FilterGroup, string[]>>(noFilters);
  const [sort, setSort] = useState('empfohlen');
  const isMobileFilter = useMediaQuery('(max-width: 999px)');
  const [sheetOpen, setSheetOpen] = useState(false);
  const activeFilters = filters.Zeitraum.length + filters.Kategorie.length + filters.Subkategorie.length;
  const toggleFilter = (group: FilterGroup, value: string) =>
    setFilters((state) => ({ ...state, [group]: state[group].includes(value) ? state[group].filter((entry) => entry !== value) : [...state[group], value] }));
  const cat = (name: string) => filters.Kategorie.length === 0 || filters.Kategorie.includes(name);
  // Der Preisfilter ist entfallen; die Prüfung bleibt als Stelle für spätere Karten-Filter stehen.
  const priceOk = (price?: string) => price !== undefined || true;
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const themesRef = useRef<HTMLElement>(null);
  // Höhe der Navigation (Kopfzeile + Kategorie-Zeile): Um sie rückt die Bühne nach oben unter die Navigation.
  const [navHeight, setNavHeight] = useState(0);
  // Unterkante der angedockten Kopfnavigation: Dort dockt die Filterleiste beim Scrollen an (folgt auch dem mobilen
  // Ein- und Ausblenden der Kopfzeile).
  const [dockTop, setDockTop] = useState(72);
  useEffect(() => {
    const header = document.querySelector<HTMLElement>('header.cdx-group-nav');
    if (!header) return;
    const update = () => setDockTop(Math.max(0, Math.round(header.getBoundingClientRect().bottom)));
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  useLayoutEffect(() => {
    const parts = [document.querySelector<HTMLElement>('header.cdx-group-nav'), document.querySelector<HTMLElement>('.cb-category-row')].filter(
      (part): part is HTMLElement => part !== null,
    );
    const measure = () => setNavHeight(parts.reduce((sum, part) => sum + part.offsetHeight, 0));
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    parts.forEach((part) => observer.observe(part));
    return () => observer.disconnect();
  }, []);

  // Themenwelt ohne Stadt (`?welt=events|restaurants|hotels`): eigene Seite mit Angeboten dieser Art aus allen Städten.
  const world = params.get('welt');
  const entry: EntryKey = world === 'events' || world === 'restaurants' || world === 'hotels' || world === 'sights' || world === 'shops' ? world : 'ziel';
  const selected = experienceCityChoices.find((candidate) => candidate.name === cityName);
  const city = selected ?? experienceCities[0]!;
  // Stadtbild, wenn eines vorliegt – sonst (und vor der Wahl) das CI-Hintergrundbild.
  const heroImage = (selected ? (experienceImage(`hero-${city.key}`) ?? experienceImage(`stadt-${city.key}`)) : undefined) ?? ciBackground;
  const pick = (name: string) => {
    // Aus einem Einstieg nach Art (Veranstaltungen, Restaurants, Hotels) zeigt die Stadtseite gleich diese Kategorie.
    const category = selected ? undefined : ENTRIES[entry].category;
    if (category) setFilters((state) => ({ ...state, Kategorie: [category] }));
    setParams({ stadt: name });
    setFocus(false);
    inputRef.current?.blur();
  };
  const needle = query.trim().toLowerCase();
  const suggestions = experienceCityChoices.filter((entry) => !needle || entry.name.toLowerCase().includes(needle));
  // Angebote der gewählten Stadt als Suchvorschläge und Grundlage der Trefferliste.
  const hotels = experienceCityHotels[city.key] ?? experienceHotels;
  const shops: [string, string, string, string?][] = experienceCityShops[city.key] ?? experienceShops;
  // Icon je Art (vorangestellt in den Vorschlägen): Veranstaltung = Kalender, Restaurant = Gäste, Hotel = Nächte,
  // Laden = Einkaufswagen, Sehenswürdigkeit = Standort.
  const offerItems: { id: string; title: string; sub: string; kind: string; icon: 'calendar/outline' | 'guests' | 'nights' | 'shopping-cart' | 'location-pin/outline' }[] = [
    ...city.musicals.map(([title, sub], index) => ({ id: `${city.key}-mus-${index}`, title, sub, kind: 'Show Event Ticket Veranstaltung', icon: 'calendar/outline' as const })),
    ...experienceDinner.map(([title, sub], index) => ({ id: `${city.key}-din-${index}`, title, sub, kind: 'Restaurant', icon: 'guests' as const })),
    ...hotels.map(([title, sub], index) => ({ id: `${city.key}-hot-${index}`, title, sub, kind: 'Hotel', icon: 'nights' as const })),
    ...shops.map(([title, sub], index) => ({ id: `${city.key}-shop-${index}`, title, sub, kind: 'Laden Shop', icon: 'shopping-cart' as const })),
    ...city.sights.map(([title, , sub], index) => ({ id: `${city.key}-sight-${index}`, title, sub, kind: 'Sehenswürdigkeit Ticket', icon: 'location-pin/outline' as const })),
  ];
  // Titel und Unterzeile: Teilwort genügt; die Art (Show, Hotel …) zählt nur ab dem Wortanfang („ho" findet Hotels, nicht „Show").
  const hits = (text: string, title: string, sub: string, kind: string) =>
    !text || `${title} ${sub}`.toLowerCase().includes(text) || kind.toLowerCase().split(' ').some((word) => word.startsWith(text));
  // Treffer, deren Name mit dem Suchbegriff beginnt (auch am Wortanfang), stehen vor Treffern mitten im Wort.
  const startsWord = (title: string) => title.toLowerCase().split(/[^a-zäöüß0-9]+/).some((word) => word.startsWith(needle));
  const offerSuggestions = offerItems
    .filter((item) => hits(needle, item.title, item.sub, item.kind))
    .sort((a, b) => Number(startsWord(b.title)) - Number(startsWord(a.title)))
    .slice(0, 6);
  // Ohne Eingabe: eine Auswahl echter Angebote (je Art das erste) unter den Bereichen.
  const featuredOffers = ['mus-0', 'din-0', 'hot-0', 'sight-1'].map((key) => offerItems.find((item) => item.id === `${city.key}-${key}`)).filter((item) => item !== undefined);
  const openOffer = (id: string) => {
    setFocus(false);
    inputRef.current?.blur();
    setParams({ stadt: city.name, angebot: id });
    window.scrollTo({ top: 0 });
  };
  // Bereiche der Stadt als Vorschläge bei leerem Suchfeld: Ein Klick setzt den Kategorie-Filter bzw. öffnet den Tagesplan.
  const showArea = (category: string) => {
    setFilters((state) => ({ ...state, Kategorie: [category] }));
    setType('Alles');
    setFocus(false);
    inputRef.current?.blur();
    window.setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
  };
  const suggestAreas: { title: string; text: string; icon: SuggestIcon; run: () => void }[] = [
    { title: 'Show und Theater', text: 'Entdecken Sie Musicals, Shows und Konzerte.', icon: 'calendar/outline', run: () => showArea('Shows und Musicals') },
    { title: 'Restaurants', text: 'Vom Brunch bis zum Dinner über den Dächern.', icon: 'guests', run: () => showArea('Restaurants') },
    { title: 'Hotels', text: 'Übernachten zu Ihren Mitarbeiterkonditionen.', icon: 'nights', run: () => showArea('Hotels') },
    { title: 'Sehenswürdigkeiten', text: 'Entdecken Sie Touren, Museen und Ausflugsziele.', icon: 'location-pin/outline', run: () => showArea('Sehenswürdigkeiten') },
    { title: 'Läden', text: 'Kaufhäuser, Höfe und Lieblingsläden der Stadt.', icon: 'shopping-cart', run: () => showArea('Läden') },
    { title: 'Ein perfekter Tag', text: `Der Tagesplan unserer Redaktion für ${city.name}.`, icon: 'alarm', run: () => openPlan(city.name) },
  ];
  const optionCount = (group: FilterGroup, index: number) =>
    Math.max(1, Math.round((city.total * SHARE[type] * [0.34, 0.27, 0.21, 0.11, 0.07, 0.06, 0.05, 0.04][index]!) / (group === 'Zeitraum' ? 1.4 : 1)));
  const applied = term.trim().toLowerCase();
  const matches = (title: string, sub: string, kind: string) => hits(applied, title, sub, kind);
  const matchCount = offerItems.filter((item) => matches(item.title, item.sub, item.kind)).length;
  const search = (value: string) => {
    setTerm(value.trim());
    setQuery(value.trim());
    setFocus(false);
    window.setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
  };
  const share = (selectedCount: number, options: number) => (selectedCount === 0 ? 1 : selectedCount / options);
  const resultCount = Math.round(city.total * SHARE[type] * share(filters.Zeitraum.length, 4) * share(filters.Kategorie.length, 5) * share(filters.Subkategorie.length, 8));
  const toggle = (id: string) => setSaved((state) => ({ ...state, [id]: !state[id] }));
  const show = { events: type === 'Alles' || type === 'Events', erlebnisse: type === 'Alles' || type === 'Erlebnisse', hotels: type === 'Alles' || type === 'Hotels' };
  // „Tagesplan ansehen" öffnet die redaktionelle Landingpage des Tagesplans (`?stadt=…&tagesplan=1`).
  const openPlan = (name: string) => {
    setParams({ stadt: name, tagesplan: '1' });
    window.scrollTo({ top: 0 });
  };

  // Themenwelt-Kacheln öffnen die Listenansicht der Themenwelt (`?stadt=…&thema=…`).
  const openTheme = (theme: string) => {
    if (!selected) return;
    setParams({ stadt: selected.name, thema: theme });
    window.scrollTo({ top: 0 });
  };
  // Kacheln unter der Bühne je Einstieg: Städte oder die beliebtesten Angebote der Art (führen direkt zum Angebot).
  const offerTile = (target: ExperienceCity, id: string, title: string) => ({
    key: id,
    title,
    caption: target.name,
    label: `${title}, ${target.name}`,
    image: planImage(target, id),
    href: `${paths.world('experience')}?stadt=${encodeURIComponent(target.name)}&angebot=${id}`,
    run: () => setParams({ stadt: target.name, angebot: id }),
  });
  const entryTiles: { key: string; title: string; caption?: string; label: string; image: string; href: string; run: () => void }[] =
    entry === 'ziel'
      ? experienceCityChoices
          .filter((candidate) => experienceBannerCities.includes(candidate.name))
          .map((candidate) => ({
            key: candidate.name,
            title: candidate.name,
            label: `${candidate.name}, ${candidate.total} Angebote`,
            image: experienceImage(`stadt-${candidate.key}`) ?? ciBackground,
            href: `${paths.world('experience')}?stadt=${encodeURIComponent(candidate.name)}`,
            run: () => pick(candidate.name),
          }))
      : // Themenseite: viele Angebote der Art aus allen Städten als Kacheln (bis zu zwölf), reihum aus den Unterthemen.
        (() => {
          const groups = worldGroups(entry).map(([, list]) => list);
          const mixed: WorldOffer[] = [];
          for (let index = 0; mixed.length < 12 && groups.some((list) => list[index]); index += 1) {
            for (const list of groups) if (list[index] && mixed.length < 12) mixed.push(list[index]!);
          }
          return mixed.map(({ city: target, offer }) => offerTile(target, offer.id, offer.title));
        })();
  // Städte einer Themenseite: nur die, in denen es Angebote dieses Themas gibt, mit deren Anzahl.
  const worldCities = (() => {
    const counts = new Map<ExperienceCity, number>();
    for (const [, list] of worldGroups(entry)) for (const { city: target } of list) counts.set(target, (counts.get(target) ?? 0) + 1);
    return [...counts].map(([target, count]) => ({ target, count }));
  })();
  // Themenwelten der Stadtseite richten sich nach der gewählten Art (Alles, Erlebnisse, Hotels, Events).
  const allThemes = type === 'Alles';
  const themeList = experienceThemes.filter(([key]) => allThemes || THEME_TYPES[key] === type);
  const moreThemeList = experienceMoreThemes.filter(([label]) => allThemes || MORE_THEME_TYPES[label] === type);
  const detail = selected ? resolveOffer(selected, params.get('angebot')) : null;
  if (selected && detail) {
    return (
      <ExperienceDetail
        key={detail.id}
        city={selected}
        offer={detail}
        saved={saved}
        onToggle={toggle}
        onBack={() => {
          pick(selected.name);
          window.scrollTo({ top: 0 });
        }}
      />
    );
  }

  const theme = params.get('thema');
  if (selected && theme && THEME_OFFERS[theme]) {
    return (
      <ThemeList
        city={selected}
        theme={theme}
        saved={saved}
        onToggle={toggle}
        onBack={() => {
          pick(selected.name);
          window.scrollTo({ top: 0 });
        }}
      />
    );
  }

  if (selected && params.get('tagesplan')) {
    return (
      <DayPlanPage
        city={selected}
        navHeight={navHeight}
        saved={saved}
        onToggle={toggle}
        onBack={() => {
          pick(selected.name);
          window.scrollTo({ top: 0 });
        }}
      />
    );
  }

  return (
    <>
        {/* Bühne: Stadtbild (liegt eines vor) oder Markenverlauf, darauf Frage, Text und die Reiseziel-Suche. */}
        <section
          aria-label={selected ? `Angebote in ${selected.name} suchen` : 'Reiseziel wählen'}
          data-stage-hero
          // Die Bühne schließt unten gerade ab (ohne Rundung).
          // Vollflächig über die ganze Seitenbreite und bis unter die Navigation gezogen (negativer Abstand in Höhe von
          // Kopfzeile und Kategorie-Zeile): Die Navigation liegt transparent auf dem Bild.
          // Headline, Text und Suche stehen vertikal mittig in der Fläche unter der Navigation.
          style={{ marginTop: -navHeight, paddingTop: navHeight + 16 }}
          // Bei geöffneten Vorschlägen liegt die Bühne über der Filterleiste, damit das Dropdown nicht darunter rutscht.
          className={`relative isolate ${focus ? 'z-[calc(var(--cdx-z-sticky)-1)] max-sm:z-overlay' : 'z-[1]'} mx-auto flex min-h-[600px] w-full flex-col justify-center  bg-gradient-brand md:min-h-[540px] px-[max(16px,calc((100%-var(--cdx-layout-container-max))/2))] text-text-inverse md:min-h-[540px] md:px-[max(32px,calc((100%-var(--cdx-layout-container-max))/2))] ${selected ? 'pb-space-48 md:pb-[88px]' : 'pb-[140px] md:pb-[172px]'}`}
        >
          <img src={heroImage} alt="" className={`absolute inset-0 -z-20 h-full w-full  object-cover`} />
          <div aria-hidden="true" className={`absolute inset-0 -z-10  bg-gradient-to-b from-[rgba(15,15,20,0.55)] via-[rgba(15,15,20,0.4)] to-[rgba(15,15,20,0.78)]`} />
          {/* Alles mittig zentriert; die Headline in Light Sky Blue. */}
          {/* Über den Städte-Kacheln, damit die Vorschläge der Suche nicht dahinter liegen. */}
          {/* Themenwelt ohne Stadt: Weg zurück zur Übersicht – links direkt unter der Navigation, als Glas-Button (dunkel). */}
          {!selected && entry !== 'ziel' ? (
            <div className="absolute left-[max(16px,calc((100%-var(--cdx-layout-container-max))/2))] z-20 md:left-[max(32px,calc((100%-var(--cdx-layout-container-max))/2))]" style={{ top: navHeight + 16 }}>
              <Button
                variant="glass"
                theme="dark"
                size="md"
                iconLeft={<Icon name="arrow-left" size="md" />}
                onClick={() => {
                  setParams({});
                  window.scrollTo({ top: 0 });
                }}
              >
                Alle Erlebnisse
              </Button>
            </div>
          ) : null}
          {/* Mobil liegt bei gewählter Stadt die Stadt-Anzeige unter der Kopfzeile auf dem Bild – dafür oben Platz lassen.
              In einer Themenwelt steht dort der Zurück-Button. */}
          <div className={`relative z-10 flex flex-col items-center gap-space-32 text-center md:gap-space-24 ${selected ? 'max-sm:mt-[56px]' : entry !== 'ziel' ? 'mt-[56px]' : ''}`}>
            <div className="flex max-w-[820px] flex-col items-center gap-space-16 md:gap-space-12">
              <h1 className="m-0 cdx-type-heading-h1 text-balance text-brand-light-sky-300 md:!text-[48px] md:!leading-[52px]">
                {selected ? `Was möchten Sie in ${selected.name} erleben?` : ENTRIES[entry].title}
              </h1>
              <p className="m-0 max-w-[640px] cdx-type-body-large">
                {selected
                  ? selected.line
                  : ENTRIES[entry].text}
              </p>
            </div>
            {/* Suchleiste wie im Mitarbeiterautohaus (`FinderDark`): dunkles Glas ohne Rahmen (`glass/black-35`, leichter
                Weichzeichner), Feld mit weißer Schrift und Glas-Hover, CTA Primary im dunklen Theme (hellblau). */}
            <div
              className={`relative flex w-full max-w-[680px] flex-col gap-space-8 rounded-32 bg-glass-black-35 p-space-12 text-left text-neutral-0 backdrop-blur-[6px] max-sm:gap-space-12 sm:h-[64px] sm:flex-row sm:items-center sm:rounded-pill sm:p-space-8 ${
                focus ? 'max-sm:fixed max-sm:inset-0 max-sm:z-overlay max-sm:max-w-none max-sm:rounded-none max-sm:bg-brand-jet-black-300 max-sm:p-space-16 max-sm:backdrop-blur-none' : ''
              }`}
            >
              {/* Mobil öffnet die Suche im Vollbild: Feld ganz oben, Vorschläge darunter – so bleibt über der Tastatur genug zu sehen. */}
              {focus ? (
                <div className="flex items-center justify-between sm:hidden">
                  <span className="cdx-type-heading-h3 text-neutral-0">{selected ? `Suche in ${selected.name}` : 'Reiseziel wählen'}</span>
                  <IconButton variant="glass" theme="dark" size="md" label="Suche schließen" icon={<Icon name="close" size="md" />} onClick={() => setFocus(false)} />
                </div>
              ) : null}
              <label className="flex h-space-56 min-w-0 flex-none cursor-text sm:h-space-48 sm:flex-1 items-center gap-space-12 rounded-pill px-space-20 text-neutral-0 transition-colors duration-press hover:bg-glass-white-15 focus-within:bg-glass-white-15">
                {/* Feld wie in der Suchleiste des Mitarbeiterautohauses (`FinderDark`): Icon 24, Label `body/caption` (12/16) über dem Wert in `body/medium` (Open Sans), Abstand 4. */}
                <Icon name={selected ? 'lens/outline' : 'location-pin/outline'} size="lg" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="cdx-type-body-caption text-neutral-0">{selected ? `Suche in ${selected.name}` : ENTRIES[entry].field}</span>
                  <input
                    ref={inputRef}
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value);
                      setFocus(true);
                    }}
                    onFocus={(event) => {
                      event.target.select();
                      setFocus(true);
                    }}
                    // Auch ein Klick ins bereits fokussierte Feld öffnet die Vorschläge wieder.
                    onClick={() => setFocus(true)}
                    onBlur={() => window.setTimeout(() => (setFocus(false), setQuery(selected ? term : '')), 120)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' && selected) {
                        search(event.currentTarget.value);
                        event.currentTarget.blur();
                      } else if (event.key === 'Enter' && suggestions[0]) {
                        pick(suggestions[0].name);
                        event.currentTarget.blur();
                      }
                      if (event.key === 'Escape') event.currentTarget.blur();
                    }}
                    placeholder={selected ? 'Erlebnis, Hotel oder Event' : 'Stadt suchen, z. B. Berlin'}
                    aria-label={selected ? `Suche in ${selected.name}` : 'Reiseziel'}
                    className="w-full border-0 bg-transparent p-space-0 cdx-type-body-medium text-neutral-0 placeholder:text-glass-white-75 max-sm:!text-[16px] max-sm:!leading-[22px] !shadow-none !outline-none !ring-0 focus:!outline-none focus-visible:!outline-none"
                    style={{ outline: 'none', boxShadow: 'none' }}
                  />
                </span>
              </label>
              <Button
                variant="primary"
                theme="dark"
                className={`h-space-56 w-full shrink-0 justify-center font-headline font-medium max-sm:!text-[16px] sm:h-space-48 sm:w-auto ${focus ? 'max-sm:hidden' : ''}`}
                size="lg"
                iconRight={<Icon name="arrow-right" size="md" />}
                onClick={() => {
                  if (selected) search(query);
                  else if (needle && suggestions[0]) pick(suggestions[0].name);
                  else inputRef.current?.focus();
                }}
              >
                {selected ? 'Suchen' : 'Stadt wählen'}
              </Button>
              {focus && selected ? (
                // Vorschläge in zwei Gruppen: oben die Bereiche als Kacheln (farbiges Icon-Feld, Titel, Beschreibung; beim
                // Tippen nur die passenden), darunter echte Angebote mit Bild, Name und Ort – ein Klick öffnet die
                // Angebotsdetailseite. Zweispaltig; unter 760 px untereinander.
                <div className="absolute inset-x-0 top-full z-overlay mt-space-8 rounded-24 bg-bg-surface p-space-8 text-text-primary shadow-elevation-overlay max-sm:static max-sm:mt-space-0 max-sm:min-h-0 max-sm:flex-1 max-sm:overflow-y-auto max-sm:shadow-none sm:max-h-[520px] sm:overflow-y-auto">
                  {(() => {
                    const areas = suggestAreas.filter((area) => !needle || `${area.title} ${area.text}`.toLowerCase().split(/[^a-zäöüß]+/).some((word) => word.startsWith(needle)));
                    const list = needle ? offerSuggestions : featuredOffers;
                    // Mit Suchbegriff: Treffer über die ganze Breite, eine Zeile je Eintrag – zuerst die echten Angebote,
                    // darunter die passenden Bereiche. Ohne Eingabe: Bereiche zweispaltig, darunter beliebte Angebote.
                    return (
                      <div className="flex flex-col">
                        {areas.length > 0 ? (
                          <ul className={`m-0 grid list-none grid-cols-1 gap-x-space-8 p-0 ${needle ? 'order-3' : 'sm:grid-cols-2'}`}>
                            {areas.map((item) => (
                              <li key={item.title}>
                                <button
                                  type="button"
                                  onMouseDown={(event) => {
                                    event.preventDefault();
                                    item.run();
                                  }}
                                  className="flex w-full cursor-pointer items-start gap-space-12 rounded-16 border-0 bg-transparent p-space-12 text-left hover:bg-bg-hover"
                                >
                                  <span className="flex h-space-44 w-space-44 shrink-0 items-center justify-center rounded-12" style={{ background: SUGGEST_TONES[item.icon].bg, color: SUGGEST_TONES[item.icon].fg }}>
                                    <Icon name={item.icon} size="lg" />
                                  </span>
                                  <span className="flex min-w-0 flex-col gap-space-4">
                                    <span className="cdx-type-label-strong !text-[16px] !leading-[20px] text-text-primary">{item.title}</span>
                                    <span className="cdx-type-body-medium text-text-secondary">{item.text}</span>
                                  </span>
                                </button>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                        {needle && areas.length > 0 && list.length > 0 ? (
                          <p className="order-2 m-0 px-space-12 pb-space-4 pt-space-12 cdx-type-meta-strong text-text-secondary">Bereiche</p>
                        ) : null}
                        {list.length > 0 ? (
                          <div className={needle ? 'order-1' : ''}>
                            <p className={`m-0 px-space-12 pb-space-4 cdx-type-meta-strong text-text-secondary ${needle ? 'pt-space-4' : 'pt-space-12'}`}>
                              {needle ? `Angebote in ${city.name}` : `Beliebte Angebote in ${city.name}`}
                            </p>
                            <ul className={`m-0 grid list-none grid-cols-1 gap-x-space-8 p-0 ${needle ? '' : 'sm:grid-cols-2'}`}>
                              {list.map((item) => (
                                <li key={item.id}>
                                  <button
                                    type="button"
                                    onMouseDown={(event) => {
                                      event.preventDefault();
                                      openOffer(item.id);
                                    }}
                                    className="flex w-full cursor-pointer items-center gap-space-12 rounded-16 border-0 bg-transparent p-space-12 text-left hover:bg-bg-hover"
                                  >
                                    <img src={planImage(city, item.id)} alt="" loading="lazy" className="h-space-44 w-[66px] shrink-0 rounded-8 object-cover" />
                                    <span className="flex min-w-0 flex-col">
                                      <span className="truncate cdx-type-label-strong text-text-primary">{item.title}</span>
                                      <span className="truncate cdx-type-body-small text-text-secondary">
                                        {item.kind.split(' ')[0]} · {item.sub}
                                      </span>
                                    </span>
                                  </button>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : null}
                        {needle && areas.length === 0 && list.length === 0 ? (
                          <p className="m-0 p-space-12 cdx-type-body-medium text-text-secondary">Keine Vorschläge zu „{query.trim()}“. Mit Enter suchen Sie in allen Angeboten.</p>
                        ) : null}
                      </div>
                    );
                  })()}
                </div>
              ) : null}
              {focus && !selected && suggestions.length > 0 ? (
                <div className="absolute inset-x-0 top-full z-overlay mt-space-8 rounded-24 bg-bg-surface p-space-8 text-text-primary shadow-elevation-overlay max-sm:static max-sm:mt-space-0 max-sm:min-h-0 max-sm:flex-1 max-sm:overflow-y-auto max-sm:shadow-none">
                  <p className="m-0 px-space-12 py-space-8 cdx-type-meta-strong text-text-secondary">Städte</p>
                  <ul className="cb-thin-scroll m-0 flex list-none flex-col p-0 sm:max-h-[264px] sm:overflow-y-auto">
                    {suggestions.map((entry) => (
                      <li key={entry.name}>
                        <button
                          type="button"
                          onMouseDown={(event) => {
                            event.preventDefault();
                            pick(entry.name);
                          }}
                          className="flex w-full cursor-pointer flex-col gap-space-0 rounded-12 border-0 bg-transparent px-space-12 py-space-8 text-left hover:bg-bg-hover"
                        >
                          <span className="cdx-type-label-strong text-text-primary">{entry.name}</span>
                          <span className="cdx-type-body-small text-text-secondary">{entry.meta}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {/* Vorschau: nachgebildete iPhone-Tastatur unter der Vollbild-Suche (nur mit Maus im schmalen Viewport). */}
              {focus ? (
                <div className="-mx-space-16 -mb-space-16 mt-auto sm:hidden">
                  <MockKeyboard
                    enterLabel={selected ? 'Suchen' : 'Fertig'}
                    onKey={(char) => setQuery((value) => value + char)}
                    onBackspace={() => setQuery((value) => value.slice(0, -1))}
                    onEnter={() => {
                      if (selected) search(query);
                      else if (suggestions[0]) pick(suggestions[0].name);
                      inputRef.current?.blur();
                    }}
                  />
                </div>
              ) : null}
            </div>

          </div>
          {/* Beliebte Städte: kleine Hochformat-Kacheln (4:5, vollflächiges Stadtfoto, Name als Pille), die zur Hälfte
              auf dem Bühnenbild und zur Hälfte auf der Seitenfläche liegen. Mobil als Wischreihe. */}
          {selected ? null : (
          <div className="absolute inset-x-0 bottom-0 translate-y-1/2">
          {/* Kleine Überschrift direkt über den Kacheln, auf dem Bühnenbild. */}
          <h2 className="absolute inset-x-0 bottom-[calc(100%-20px)] m-0 px-space-16 text-center cdx-type-label-badge uppercase tracking-[0.14em] text-text-inverse">
            {ENTRIES[entry].tiles}
          </h2>
          {/* Oben und unten gleich viel Luft (32), damit der Schatten der Kacheln nicht abgeschnitten wird. */}
          <ul
            aria-label={ENTRIES[entry].tiles}
            className="cb-thin-scroll mx-auto my-0 flex w-fit max-w-full list-none gap-space-12 overflow-x-auto px-space-16 py-space-32 md:justify-center md:gap-space-16 md:overflow-visible md:px-space-32"
          >
            {entryTiles.map((tile) => (
                <li key={tile.key} className="w-[132px] shrink-0 md:w-[180px]">
                  <a
                    href={hashHref(tile.href)}
                    aria-label={tile.label}
                    onClick={(event) => {
                      event.preventDefault();
                      tile.run();
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="group relative block aspect-[4/5] overflow-hidden rounded-24 bg-brand-jet-black-300 no-underline shadow-elevation-overlay cb-lift"
                  >
                    <img src={tile.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                    <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,rgba(15,15,20,0.9)_0%,rgba(15,15,20,0.6)_34%,rgba(15,15,20,0)_66%)]" />
                    {tile.caption ? (
                      // Angebots-Kachel: Stadt klein darüber, der Name des Angebots in Montserrat (bis zu drei Zeilen).
                      <span className="absolute inset-x-space-12 bottom-space-12 flex flex-col gap-space-4 text-left text-text-inverse">
                        <span className="cdx-type-label-badge uppercase tracking-[0.08em]">{tile.caption}</span>
                        <span className="line-clamp-3 font-headline text-[14px] font-extrabold leading-[18px] md:text-[16px] md:leading-[20px]">{tile.title}</span>
                      </span>
                    ) : (
                      // Stadt-Kachel: Stadtname als Versal-Headline (Montserrat) unten auf dem Bild.
                      <span className="absolute inset-x-space-12 bottom-space-12 font-headline text-[15px] font-extrabold uppercase leading-[20px] tracking-[0.02em] text-text-inverse md:text-[18px] md:leading-[22px] md:tracking-[0.04em]">
                        {tile.title}
                      </span>
                    )}
                  </a>
                </li>
              ))}
          </ul>
          </div>
          )}
        </section>
    <PageContainer>
      {selected ? (
      // Die Filterleiste (64 hoch) liegt zur Hälfte auf der Bühne: Der Inhalt rückt um den oberen Seitenabstand (24 + 8)
      // und die halbe Leistenhöhe (32) nach oben.
      <div className="relative z-[2] -mt-[64px] flex flex-col gap-space-64 pt-space-8">
        {/* Filterleiste: Art der Angebote, die Filter Zeitraum, Kategorie und Subkategorien sowie rechts die Sortierung zusammengefasst in einer weißen
            Leiste. Beim Herunterscrollen dockt sie direkt unter der Kopfnavigation an (sticky). Passt nicht alles in
            eine Zeile (mobil), lässt sich die Leiste seitlich wischen. Elemente in der
            größeren Stufe: Segmented Control `md` (48), Filter-Pillen 48. */}
        <div ref={resultsRef} aria-hidden="true" className="-mb-space-64 h-space-0 scroll-mt-[96px]" />
        <div
          role="group"
          aria-label="Filter"
          className="sticky z-[calc(var(--cdx-z-sticky)-2)] flex flex-nowrap items-center gap-space-8 overflow-x-auto rounded-pill bg-bg-surface p-space-8 shadow-[0_10px_24px_-14px_rgba(41,40,45,0.25)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>*]:shrink-0"
          style={{ top: dockTop + 8 }}
        >
          {/* Mobil scrollt nur das Segmented Control; der Filter-Knopf bleibt rechts stehen. */}
          <div className="max-md:min-w-0 max-md:!shrink max-md:flex-1 max-md:overflow-x-auto max-md:rounded-pill max-md:[scrollbar-width:none] max-md:[&::-webkit-scrollbar]:hidden">
            <SegmentedControl
              size="md"
              aria-label="Art der Angebote"
              value={type}
              onValueChange={(value) => setType(value as ExperienceType)}
              options={experienceTypes.map((value) => ({ value, label: value }))}
            />
          </div>
          {isMobileFilter ? (
            // Mobil (unter 1000 px): Das Segmented Control bleibt, alle übrigen Filter und die Sortierung stecken hinter dem
            // Filter-Knopf rechts (mit Zähler). Er öffnet ein Drag-Sheet von unten – Gruppen gestapelt mit Trennlinien,
            // „Zurücksetzen" im Kopf, „n Angebote anzeigen" im Fuß (Regelwerk §4.12, Vorlage Mitarbeiterautohaus).
            <>
              <span className="relative inline-flex">
                {/* Ist Platz (ab 760 px), steht „Filter" neben dem Icon; mobil nur das Icon. */}
                <Button
                  variant="secondary"
                  size="lg"
                  aria-label={`Filter${activeFilters ? ` (${activeFilters} aktiv)` : ''}`}
                  iconLeft={<Icon name="filter" size="md" />}
                  className="max-sm:!w-space-48 max-sm:!gap-space-0 max-sm:!px-space-0 max-sm:[&>span:last-child]:hidden"
                  onClick={() => setSheetOpen(true)}
                >
                  <span>Filter</span>
                </Button>
                {activeFilters ? (
                  <span aria-hidden="true" className="absolute -right-[2px] -top-[2px] inline-grid h-space-20 min-w-[20px] place-items-center rounded-pill bg-brand-jet-black-300 px-[6px] text-[11px] font-bold leading-[20px] tabular-nums text-neutral-0">
                    {activeFilters}
                  </span>
                ) : null}
              </span>
              {/* Das Sheet läuft über die ganze Viewport-Breite (ohne die 480-px-Grenze der Bibliothek) und zeigt keine
                  Scrollbar. Auf dem Tablet ist es nur so hoch wie sein Inhalt; die Gruppen stehen dort nebeneinander in
                  einer mittig begrenzten Fläche, damit nichts unnötig breit oder hoch wird. */}
              <DragSheet
                open={sheetOpen}
                onOpenChange={setSheetOpen}
                ariaLabel="Filter"
                height="l"
                className="!max-w-none sm:!h-auto sm:max-h-[90vh] [&_*]:[scrollbar-width:none] [&_*::-webkit-scrollbar]:hidden"
              >
                <div className="mx-auto flex min-h-0 w-full max-w-[920px] flex-1 flex-col">
                  {/* Kopf: größere Überschrift „Filter", direkt daneben „Zurücksetzen" (rechts bleibt Platz für das Schließen-Icon). */}
                  <div className="-mt-space-4 flex items-baseline gap-space-16 pb-space-16 pr-space-48">
                    <h2 className="m-0 cdx-type-heading-h2 text-text-primary">Filter</h2>
                    <button
                      type="button"
                      disabled={!activeFilters}
                      onClick={() => setFilters(noFilters)}
                      className="shrink-0 cursor-pointer border-0 bg-transparent p-space-0 cdx-type-label-button-m text-text-primary underline underline-offset-4 disabled:cursor-default disabled:text-text-disabled disabled:no-underline"
                    >
                      Zurücksetzen
                    </button>
                  </div>
                  {/* Erste Zeile: Sortierung (links die Zahl der aktiven Filter). */}
                  <section aria-label="Sortieren nach" className="flex flex-wrap items-center justify-between gap-space-12 pb-space-16">
                    <div className="flex items-center gap-space-12">
                      <h3 className="m-0 font-headline text-[16px] font-extrabold leading-[20px] text-text-primary">Sortieren nach</h3>
                      <SortPill className="!h-space-48 !pl-space-16 !text-[14px] !leading-[20px]" prefix="" value={sort} onChange={(event) => setSort(event.target.value)} options={SORT_OPTIONS} />
                    </div>
                    <span className="cdx-type-body-medium text-text-secondary">{activeFilters ? `${activeFilters} Filter aktiv` : 'Keine Filter gesetzt'}</span>
                  </section>
                  <div className="flex flex-col sm:grid sm:grid-cols-3 sm:gap-x-space-32 sm:border-0 sm:border-t sm:border-solid sm:border-border-subtle">
                    {FILTER_GROUPS.map(([group, options]) => (
                      <section key={group} aria-label={group} className="flex flex-col gap-space-8 border-0 border-t border-solid border-border-subtle py-space-24 sm:border-t-0 sm:py-space-16">
                        <h3 className="m-0 font-headline text-[16px] font-extrabold leading-[20px] text-text-primary">{group === 'Subkategorie' ? 'Subkategorien' : group}</h3>
                        <div className="grid gap-space-4">
                          {options.map((option, index) => (
                            <CheckboxRow key={option} label={option} count={optionCount(group, index)} checked={filters[group].includes(option)} onChange={() => toggleFilter(group, option)} />
                          ))}
                        </div>
                      </section>
                    ))}
                  </div>
                  {/* Fuß: nur der Button – mobil über die ganze Breite, ab Tablet rechts. */}
                  <div className="sticky bottom-space-0 mt-auto flex justify-end bg-bg-surface pb-space-8 pt-space-12">
                    <Button size="lg" className="!h-[56px] justify-center !px-space-32 !text-[16px] max-sm:w-full" iconRight={<Icon name="arrow-right" size="md" />} onClick={() => setSheetOpen(false)}>
                      {resultCount} Angebote anzeigen
                    </Button>
                  </div>
                </div>
              </DragSheet>
            </>
          ) : (
            <>
              {FILTER_GROUPS.map(([group, options]) => (
                // Panel wie in der Filterleiste des Mitarbeiterautohauses: Checkbox-Zeilen mit Trefferzahl rechts.
                <FilterPill key={group} label={group === 'Subkategorie' ? 'Subkategorien' : group} count={filters[group].length} className="!h-space-48 !gap-space-8 !pl-space-20 !pr-space-12 !text-[14px] !leading-[20px]">
                  <div className="grid gap-space-4">
                    {options.map((option, index) => (
                      <CheckboxRow key={option} label={option} count={optionCount(group, index)} checked={filters[group].includes(option)} onChange={() => toggleFilter(group, option)} />
                    ))}
                  </div>
                </FilterPill>
              ))}
              {activeFilters > 0 ? (
                <button
                  type="button"
                  onClick={() => setFilters(noFilters)}
                  className="cursor-pointer border-0 bg-transparent px-space-8 text-[14px] font-medium leading-[20px] text-text-primary underline-offset-4 hover:underline"
                >
                  Zurücksetzen
                </button>
              ) : null}
              {/* Rechts: Sortierung (Sortier-Pille der Bibliothek, in der größeren Stufe). */}
              <SortPill className="ml-auto !h-space-48 !pl-space-16 !text-[14px] !leading-[20px]" prefix="Sortieren nach:" value={sort} onChange={(event) => setSort(event.target.value)} options={SORT_OPTIONS} />
            </>
          )}
        </div>
        {/* Unter der Filterleiste: Headline mit der Zahl der Angebote und eine Subline – zusammengefasst aus der früheren
            Trefferzeile und dem Kopf der Themenwelten. Bei einer Suche nennt die Headline die Treffer. */}
        <div className="-mt-space-32 flex flex-col gap-space-4">
          <div className="flex flex-wrap items-center gap-x-space-16 gap-y-space-4">
            <h2 aria-live="polite" className="m-0 cdx-type-heading-h2 text-text-primary">
              <span className="tabular-nums">{applied ? matchCount : resultCount}</span>{' '}
              {applied ? `Treffer für „${term}“ in ${city.name}` : `Angebote in ${city.name}`}
            </h2>
            {applied ? (
              <Button variant="tertiary" size="sm" onClick={() => search('')}>
                Suche zurücksetzen
              </Button>
            ) : null}
          </div>
          {applied ? null : (
            <p className="m-0 max-w-[640px] cdx-type-body-large text-text-secondary">
              Entdecken Sie {city.name}, wie Sie es mögen – von der Premiere bis zum Concept Store, zu Ihren Mitarbeiterkonditionen.
            </p>
          )}
        </div>

        {applied && matchCount === 0 ? (
          <p className="m-0 rounded-24 bg-bg-surface p-space-24 cdx-type-body-large text-text-primary">
            Zu „{term}“ gibt es in {city.name} gerade kein Angebot. Versuchen Sie einen anderen Begriff, zum Beispiel „Musical“, „Hotel“ oder „Dinner“.
          </p>
        ) : null}

        {/* Themenwelten: eine große und vier kleinere Kacheln (nicht bei einer Suche) – großzügig hoch (536 bzw. 260),
            damit die Bildinhalte zur Geltung kommen. */}
        {applied ? null : (
        <section ref={themesRef} aria-label="Themenwelten" className="-mt-space-32 flex scroll-mt-[160px] flex-col gap-space-16">
          {/* Mobil: alle Kacheln in einer Wischreihe, die links und rechts bis an den Rand des Viewports läuft. Tablet: die
              erste Kachel bleibt stehen, die übrigen darunter als Wischreihe. Ab 1100 das Raster (eine große, vier kleine). */}
          <div
            role="list"
            className={`flex gap-space-16 max-sm:-mx-space-16 max-sm:snap-x max-sm:snap-mandatory max-sm:scroll-px-space-16 max-sm:overflow-x-auto max-sm:px-space-16 max-sm:[scrollbar-width:none] max-sm:[&::-webkit-scrollbar]:hidden ${allThemes ? 'sm:flex-col lg:grid lg:grid-cols-3 lg:grid-rows-2' : themeList.length === 1 ? 'sm:grid sm:grid-cols-1' : 'sm:grid sm:grid-cols-3'}`}
          >
            {(() => {
              const tiles = themeList.map(([key, title, line, count], index) => {
              // Themenkachel: Motiv der Stadt, sonst das allgemeine Themenmotiv (bei Sehenswürdigkeiten das Stadtmotiv).
              const image = experienceImage(`tw-${city.key}-${key}`) ?? (key === 'sights' ? experienceImage(`stadt-${city.key}`) : experienceImage(`tw-berlin-${key}`)) ?? ciBackground;
              return (
                <div
                  role="listitem"
                  key={key}
                  className={`max-sm:shrink-0 max-sm:snap-start ${themeList.length === 1 ? 'max-sm:w-full' : 'max-sm:w-[78%]'} ${
                    !allThemes ? '' : index === 0 ? 'lg:row-span-2' : 'sm:max-lg:w-[320px] sm:max-lg:shrink-0 sm:max-lg:snap-start'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => openTheme(title)}
                    className={`cb-lift group relative isolate flex h-full w-full cursor-pointer flex-col justify-end overflow-hidden rounded-24 border-0 bg-gradient-brand p-space-16 text-left text-text-inverse ${
                      !allThemes ? 'min-h-[260px] lg:min-h-[320px]' : index === 0 ? 'min-h-[320px] lg:min-h-[536px]' : 'min-h-[260px]'
                    }`}
                  >
                    {image ? (
                      <img src={image} alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover" />
                    ) : null}
                    {/* Abdunklung für die Schrift: unten fast deckend (88 %), bis zur Kachelmitte auslaufend. Damit hat der weiße Text
                        auf jedem Motiv und in jeder Kachelgröße mindestens 4,5:1 Kontrast (auch auf einem weißen Bild). */}
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(15,15,20,0.88)_0%,rgba(15,15,20,0.8)_30%,rgba(15,15,20,0.45)_55%,rgba(15,15,20,0)_78%)]"
                    />
                    <span className="mb-space-8 self-start rounded-pill bg-bg-surface px-space-12 py-space-4 cdx-type-label-badge text-text-primary">
                      {Math.round((count * city.total) / 642)} Angebote
                    </span>
                    <span className={index === 0 ? 'cdx-type-heading-h1' : 'cdx-type-heading-h2'}>{title}</span>
                    <span className="flex items-center justify-between gap-space-8 cdx-type-body-medium">
                      {line}
                      <Icon name="arrow-right" size="md" className="shrink-0" />
                    </span>
                  </button>
                </div>
              );
              });
              // Gefiltert (Erlebnisse, Hotels, Events): die passenden Kacheln gleich groß nebeneinander.
              if (!allThemes) return tiles;
              return (
                <>
                  {tiles[0]}
                  <div className="contents sm:max-lg:-mx-space-16 sm:max-lg:flex sm:max-lg:snap-x sm:max-lg:snap-mandatory sm:max-lg:scroll-px-space-16 sm:max-lg:gap-space-16 sm:max-lg:overflow-x-auto sm:max-lg:px-space-16 sm:max-lg:[scrollbar-width:none] md:max-lg:-mx-space-32 md:max-lg:scroll-px-space-32 md:max-lg:px-space-32 sm:max-lg:[&::-webkit-scrollbar]:hidden">
                    {tiles.slice(1)}
                  </div>
                </>
              );
            })()}
          </div>
          {/* Weitere Themenwelten als Karten in einer Reihe: horizontal scrollbar (wischen) oder mit den Pfeil-Knöpfen. */}
          {moreThemeList.length > 0 ? (
          <CardCarousel key={type} title="Weitere Themenwelten" label="Weitere Themenwelten" loop={moreThemeList.length > 5}>
            {moreThemeList.map(([label, line, count]) => (
              <li key={label} // Breite so, dass rechts immer eine weitere Karte im Anschnitt steht (3,5 bzw. 4,5 Karten sichtbar).
                className="w-[200px] shrink-0 snap-start sm:w-[232px]">
                {/* Bildkachel wie die Themen auf dem Start: Hochformat, Motiv vollflächig, Titel, Zeile und Angebotszahl
                    gut lesbar unten auf einer Abdunklung. */}
                <button
                  type="button"
                  onClick={() => openTheme(label)}
                  className="group relative isolate flex aspect-[3/4] w-full cursor-pointer flex-col justify-end gap-space-4 overflow-hidden rounded-24 border-0 bg-gradient-brand p-space-16 text-left text-text-inverse cb-lift"
                >
                  <img src={experienceImage(MORE_THEME_IMAGES[label] ?? '') ?? ciBackground} alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover" />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(15,15,20,0.9)_0%,rgba(15,15,20,0.78)_28%,rgba(15,15,20,0.3)_55%,rgba(15,15,20,0)_75%)]"
                  />
                  <span className="absolute left-space-12 top-space-12 rounded-pill bg-bg-surface px-space-12 py-space-4 cdx-type-label-badge tabular-nums text-text-primary">
                    {Math.max(1, Math.round((count * city.total) / 642))} Angebote
                  </span>
                  <span className="cdx-type-heading-h2 text-balance">{label}</span>
                  <span className="cdx-type-body-medium">{line}</span>
                  <span className="mt-space-4 inline-flex items-center gap-space-8 cdx-type-label-button-m">
                    Entdecken
                    <Icon name="arrow-right" size="sm" />
                  </span>
                </button>
              </li>
            ))}
          </CardCarousel>
          ) : null}
        </section>
        )}

        {show.events && cat('Shows und Musicals') && city.musicals.some(([title, sub]) => matches(title, sub, 'Show Event Ticket Veranstaltung')) ? (
          <section aria-label="Musicals und Shows" className="relative flex flex-col gap-space-16 [&:not(:has(li))]:hidden">
            <SectionHead title={`Der Vorhang hebt sich in ${city.name}`} action="Alle Shows ansehen" />
            <Grid cols={4}>
              {city.musicals.map(([title, sub, meta, price, deal], index) => {
                if (!matches(title, sub, 'Show Event Ticket Veranstaltung') || !priceOk(price)) return null;
                const id = `${city.key}-mus-${index}`;
                return (
                  <li key={id}>
                    <ExperienceCard id={id} image={planImage(city, id)} deal={deal} metaIcon="calendar/outline" meta={meta} title={title} sub={sub} price={price} saved={Boolean(saved[id])} onToggle={toggle} />
                  </li>
                );
              })}
            </Grid>
          </section>
        ) : null}

        {show.erlebnisse && cat('Restaurants') && experienceDinner.some(([title, sub]) => matches(title, sub, 'Restaurant')) ? (
          <section aria-label="Best dinner spots" className="relative flex flex-col gap-space-16 [&:not(:has(li))]:hidden">
            <SectionHead title={`Hier isst ${city.name} am besten`} action="Alle Restaurants ansehen" />
            <Grid cols={4}>
              {experienceDinner.map(([title, sub, price, deal], index) => {
                if (!matches(title, sub, 'Restaurant') || !priceOk(price)) return null;
                const id = `${city.key}-din-${index}`;
                return (
                  <li key={id}>
                    <ExperienceCard id={id} image={planImage(city, id)} deal={deal} metaIcon="location-pin/outline" meta={city.districts[index]!} title={title} sub={sub} price={price} priceNote="p. P." saved={Boolean(saved[id])} onToggle={toggle} />
                  </li>
                );
              })}
            </Grid>
          </section>
        ) : null}

        {show.erlebnisse && !applied ? <DayPlan city={city} onAction={() => openPlan(city.name)} /> : null}

        {show.hotels && cat('Hotels') && hotels.some(([title, sub]) => matches(title, sub, 'Hotel')) ? (
          <section aria-label="Boutique-Hotels" className="relative flex flex-col gap-space-16 [&:not(:has(li))]:hidden">
            <SectionHead title="Übernachten mit Charakter" action={`Alle Hotels in ${city.name}`} />
            <Grid cols={3}>
              {(experienceCityHotels[city.key] ?? experienceHotels).map(([title, sub, rating, price, deal, district, address], index) => {
                if (!matches(title, sub, 'Hotel') || !priceOk(price)) return null;
                const id = `${city.key}-hot-${index}`;
                return (
                  <li key={id}>
                    <ExperienceCard id={id} image={planImage(city, id)} deal={deal} metaIcon="location-pin/outline" meta={address ?? district ?? city.districts[index]!} title={title} sub={sub} price={price} priceNote="pro Nacht" rating={rating} saved={Boolean(saved[id])} onToggle={toggle} />
                  </li>
                );
              })}
            </Grid>
          </section>
        ) : null}

        {show.erlebnisse && cat('Läden') && priceOk() && shops.some(([title, sub]) => matches(title, sub, 'Laden Shop')) ? (
          <section aria-label="Besondere Läden" className="relative flex flex-col gap-space-16">
            <SectionHead title={`Hier kauft ${city.name} am liebsten ein`} text="Kaufhäuser, Höfe und Lieblingsläden, die man nur hier findet." />
            <Grid cols={shops.length === 3 ? 3 : 4}>
              {shops.map(([title, sub, deal, place], index) => {
                if (!matches(title, sub, 'Laden Shop')) return null;
                const id = `${city.key}-shop-${index}`;
                return (
                  <li key={id}>
                    <ExperienceCard id={id} image={planImage(city, id)} deal={deal} metaIcon="location-pin/outline" meta={place ?? city.districts[(index + 1) % 4]!} title={title} sub={sub} saved={Boolean(saved[id])} onToggle={toggle} />
                  </li>
                );
              })}
            </Grid>
          </section>
        ) : null}

        {show.erlebnisse && cat('Sehenswürdigkeiten') && city.sights.some(([title, , sub]) => matches(title, sub, 'Sehenswürdigkeit Ticket')) ? (
          <section aria-label="Sightseeing" className="relative flex flex-col gap-space-16 [&:not(:has(li))]:hidden">
            <SectionHead title={`Was Sie in ${city.name} gesehen haben sollten`} action="Alle Attraktionen ansehen" />
            <Grid cols={4}>
              {city.sights.map(([title, meta, sub, price, deal], index) => {
                if (!matches(title, sub, 'Sehenswürdigkeit Ticket') || !priceOk(price)) return null;
                const id = `${city.key}-sight-${index}`;
                return (
                  <li key={id}>
                    <ExperienceCard id={id} image={planImage(city, id)} deal={deal} metaIcon="alarm" meta={meta} title={title} sub={sub} price={price} saved={Boolean(saved[id])} onToggle={toggle} />
                  </li>
                );
              })}
            </Grid>
          </section>
        ) : null}

        {applied ? null : (
        <section aria-label="Weitere Reiseziele" className="flex flex-col gap-space-16">
          <SectionHead title="Lust auf eine andere Stadt?" />
          {/* Gleicher Aufbau wie die Städte-Kacheln der Startseite: Hochformat (4:5), vollflächiges Stadtfoto. */}
          {/* Die Kacheln teilen sich die ganze Breite (mobil zwei je Zeile). */}
          <ul className="m-0 flex list-none flex-wrap gap-space-12 p-0 md:gap-space-16">
            {experienceCityChoices
              .filter((entry) => entry.name !== cityName && experienceBannerCities.includes(entry.name))
              .map((entry) => (
                <li key={entry.name} className="min-w-[calc((100%-12px)/2)] flex-1 sm:min-w-0">
                  <a
                    href={hashHref(`${paths.world('experience')}?stadt=${encodeURIComponent(entry.name)}`)}
                    aria-label={`${entry.name}, ${entry.total} Angebote`}
                    onClick={(event) => {
                      event.preventDefault();
                      pick(entry.name);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="cb-lift group relative block aspect-[4/5] overflow-hidden rounded-24 bg-brand-jet-black-300 no-underline"
                  >
                    <img
                      src={experienceImage(`stadt-${entry.key}`)}
                      alt=""
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    {/* Stadtname als große Headline in Versalien (Montserrat) unten auf dem Bild, mit Abdunklung für den
                        Kontrast – statt der Pille. */}
                    <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,rgba(15,15,20,0.85)_0%,rgba(15,15,20,0.55)_28%,rgba(15,15,20,0)_60%)]" />
                    <span className="absolute inset-x-space-12 bottom-space-12 font-headline text-[17px] font-extrabold uppercase leading-[22px] tracking-[0.02em] text-text-inverse sm:inset-x-space-16 sm:bottom-space-16 sm:text-[24px] sm:leading-[28px] sm:tracking-[0.04em] lg:text-[32px] lg:leading-[36px]">
                      {entry.name}
                    </span>
                  </a>
                </li>
              ))}
          </ul>
        </section>
        )}
      </div>
      ) : (
        // Vor der Stadtwahl: alle wählbaren Städte als Kacheln – ein Klick wählt die Stadt und zeigt ihre Angebote.
        <div className="flex flex-col gap-[64px] pt-[148px] md:gap-[88px] md:pt-[200px]">
        {/* „Noch kein Ziel, aber eine Idee": Themen ohne Stadtbezug, direkt unter den beliebten Reisezielen. Gleich große
            Hochformat-Kacheln nebeneinander (keine ist größer) in einer Wischreihe mit Pfeil-Knöpfen, Titel und Zeile gut
            lesbar unten auf dem Bild. Ein Klick öffnet die Seite des Themas (`?welt=…`), die Stadt wird dort gewählt. */}
        {entry === 'ziel' ? (
          <section aria-labelledby="exp-themen-start" className="flex flex-col gap-space-16">
            <div className="flex flex-col items-center gap-space-8 text-center">
              <h2 id="exp-themen-start" className="m-0 cdx-type-heading-h1 text-balance text-text-primary">
                Noch kein Ziel, aber eine Idee?
              </h2>
              <p className="m-0 max-w-[640px] cdx-type-body-large text-text-secondary">
                Wählen Sie, was Sie erleben möchten – wir zeigen Ihnen die besten Angebote dazu in ganz Deutschland. Wohin es geht, entscheiden Sie danach.
              </p>
            </div>
            {/* Wischreihe mit Pfeil-Knöpfen (rechts über der Reihe); sie läuft bis an den Rand des Viewports. */}
            <div className="-mt-space-32">
              <CardCarousel title="" label="Themen" loop>
              {START_THEMES.map(([key, title, line, image]) => (
                <li key={title} className="w-[200px] shrink-0 snap-start sm:w-[232px]">
                  <button
                    type="button"
                    onClick={() => {
                      setParams({ welt: key });
                      window.scrollTo({ top: 0 });
                    }}
                    className="group relative isolate flex aspect-[3/4] w-full cursor-pointer flex-col justify-end gap-space-4 overflow-hidden rounded-24 border-0 bg-gradient-brand p-space-16 text-left text-text-inverse cb-lift"
                  >
                    <img src={experienceImage(image) ?? ciBackground} alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover" />
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(15,15,20,0.9)_0%,rgba(15,15,20,0.78)_28%,rgba(15,15,20,0.3)_55%,rgba(15,15,20,0)_75%)]"
                    />
                    <span className="cdx-type-heading-h2 text-balance">{title}</span>
                    <span className="cdx-type-body-medium">{line}</span>
                    <span className="mt-space-4 inline-flex items-center gap-space-8 cdx-type-label-button-m">
                      Entdecken
                      <Icon name="arrow-right" size="sm" />
                    </span>
                  </button>
                </li>
              ))}
              </CardCarousel>
            </div>
          </section>
        ) : null}
        {/* Redaktionelle Städtetrips: große Bildkarten mit Dauer, Titel, Text und vier Stationen aus den Angeboten der
            Stadt (Show, Sehenswürdigkeiten, Restaurant) samt Preis und Vorteil – ein Vorgeschmack auf die Stadt. */}
        <section aria-labelledby="exp-trips" className="flex flex-col gap-space-32 md:gap-space-48">
          {/* Auf dem Start steht keine sichtbare Überschrift über den Tagesplänen (nur für Screenreader); die Themenwelt-Seiten
              behalten ihre werbliche Überschrift (h1-Größe, mittig). */}
          <h2 id="exp-trips" className={entry === 'ziel' ? 'sr-only' : 'm-0 text-center cdx-type-heading-h1 text-balance text-text-primary'}>
            {ENTRIES[entry].editorial}
          </h2>
          {entry === 'ziel' ? null : (
            <p className="m-0 mx-auto -mt-space-12 max-w-[640px] text-center cdx-type-body-large text-text-secondary">{ENTRIES[entry].lead}</p>
          )}
        {entry === 'ziel' ? (
          <>
        {/* An erster Stelle des Bereichs: der Tagesplan für Berlin; der Button öffnet die Landingpage des Tagesplans. */}
        <DayPlan
          city={experienceCityChoices[0]!}
          onAction={() => openPlan(experienceCityChoices[0]!.name)}
        />
        {/* Die weiteren Tagespläne (weiße Karten, ohne Reiter) stehen nebeneinander in einer Wischreihe: wischen oder mit
            den Pfeil-Knöpfen blättern; die nächste Karte ist rechts angeschnitten zu sehen. */}
        <div className="-mt-space-32">
          <CardCarousel title="Weitere Tagespläne" label="Weitere Tagespläne">
            {DAY_PLAN_CITIES.map((name) => {
              const entry = experienceCityChoices.find((candidate) => candidate.name === name);
              return entry ? (
                <li key={name} className="w-[88%] shrink-0 snap-start [&>div]:h-full [&>div>section]:h-full">
                  <DayPlan tone="light" rider={false} inCarousel city={entry} onAction={() => openPlan(entry.name)} />
                </li>
              ) : null;
            })}
          </CardCarousel>
        </div>
          </>
        ) : (
          // Themenseite ohne Stadtfilter: Die Angebote dieser Art aus allen Städten stehen nach Unterthemen gruppiert
          // (z. B. Musicals, Shows und Varieté, Konzerte) – je Unterthema eine Kartenreihe; die Stadt steht an jeder Karte.
          worldGroups(entry).map(([head, list]) => (
            <section key={`${entry}-${head}`} aria-label={head} className="relative flex flex-col gap-space-16">
              <div className="relative z-10 flex flex-wrap items-baseline gap-x-space-16 gap-y-space-4">
                <h3 className="m-0 cdx-type-heading-h2 text-text-primary">{head}</h3>
                <span className="cdx-type-body-medium tabular-nums text-text-secondary">{list.length} Angebote</span>
              </div>
              <Grid>
                {list.map(({ city: target, offer }) => (
                  <li key={offer.id}>
                    <ExperienceCard
                      id={offer.id}
                      image={planImage(target, offer.id)}
                      deal={offer.deal}
                      metaIcon={offer.kind === 'mus' ? 'calendar/outline' : 'location-pin/outline'}
                      meta={offer.kind === 'mus' ? `${target.name} · ${offer.meta}` : offer.kind === 'hot' ? offer.meta : `${offer.meta} · ${target.name}`}
                      title={offer.title}
                      sub={offer.sub}
                      {...(offer.price ? { price: offer.price } : {})}
                      {...(offer.priceNote ? { priceNote: offer.priceNote } : {})}
                      {...(offer.rating ? { rating: offer.rating } : {})}
                      saved={Boolean(saved[offer.id])}
                      onToggle={toggle}
                    />
                  </li>
                ))}
              </Grid>
            </section>
          ))
        )}
        </section>
        {entry === 'ziel' ? (
          <ThemeCases
            onOpen={(key) => {
              setParams({ welt: key });
              window.scrollTo({ top: 0 });
            }}
            onOffer={(target, id) => {
              setParams({ stadt: target.name, angebot: id });
              window.scrollTo({ top: 0 });
            }}
            saved={saved}
            onToggle={toggle}
          />
        ) : null}
        <section aria-labelledby="exp-staedte" className="flex flex-col gap-space-16">
          {/* Auf dem Start alle Städte; auf einer Themenseite nur die Städte, in denen es Angebote dieses Themas gibt – mit
              der Zahl dieser Angebote. Städte ohne Angebot erscheinen nicht. */}
          <div className="flex flex-col gap-space-4">
            <h2 id="exp-staedte" className="m-0 cdx-type-heading-h2 text-text-primary">
              {entry === 'ziel' ? 'Alle Städte' : `${ENTRIES[entry].label} in diesen Städten`}
            </h2>
            <p className="m-0 max-w-[640px] cdx-type-body-medium text-text-secondary">
              {entry === 'ziel'
                ? 'Erlebnisse gibt es in allen 16 Landeshauptstädten und in Frankfurt. Nach der Wahl sehen Sie die Angebote vor Ort.'
                : `Angebote aus „${ENTRIES[entry].label}" gibt es aktuell in ${worldCities.length} Städten. Wählen Sie eine Stadt, um nur die Angebote dort zu sehen.`}
            </p>
          </div>
          <ul className="m-0 grid list-none grid-cols-2 gap-space-12 p-0 sm:grid-cols-3 lg:grid-cols-4">
            {(entry === 'ziel' ? experienceCityChoices.map((target) => ({ target, count: target.total })) : worldCities).map(({ target, count }) => (
              <li key={target.name}>
                <button
                  type="button"
                  onClick={() => {
                    pick(target.name);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="group flex h-full w-full cursor-pointer items-center justify-between gap-space-8 rounded-24 border-0 bg-bg-surface p-space-16 text-left cb-lift"
                >
                  <span className="flex min-w-0 flex-col gap-space-4">
                    <span className="cdx-type-heading-h3 text-text-primary">{target.name}</span>
                    <span className="cdx-type-body-small text-text-secondary">
                      {count} {count === 1 ? 'Angebot' : 'Angebote'}
                    </span>
                  </span>
                  <Icon name="arrow-right" size="md" className="shrink-0 text-text-primary" />
                </button>
              </li>
            ))}
          </ul>
        </section>
        </div>
      )}
    </PageContainer>
    </>
  );
}
