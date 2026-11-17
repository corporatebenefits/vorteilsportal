import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button, Chip, DiscountBadge, Icon, IconButton, OfferSpecial, Rating, SegmentedControl } from '@cb/ui';
import ciBackground from '../assets/hero/buehne-start.jpg';
import { PageContainer } from '../layout/PageContainer';
import { hashHref, paths } from '../lib/paths';
import {
  experienceBannerCities,
  experienceChips,
  experienceCityChoices,
  experienceCityHotels,
  experienceQuickCities,
  experienceCities,
  experienceDinner,
  experienceHotels,
  experienceImage,
  experienceMoreThemes,
  experienceShops,
  experienceThemes,
  experienceTrips,
  experienceTypes,
  type ExperienceCity,
  type ExperienceType,
} from '../data/experiences';
import { useToast } from '../state/toast';

const SHARE: Record<ExperienceType, number> = { Alles: 1, Erlebnisse: 0.58, Hotels: 0.17, Events: 0.25 };

/** Abschnittskopf: Kicker, Überschrift, optional Text und Link rechts. */
function SectionHead({ kicker, title, text, action }: { kicker: string; title: string; text?: string; action?: string }) {
  const toast = useToast();
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-space-24 gap-y-space-8">
      <div className="flex min-w-0 flex-col gap-space-4">
        <p className="m-0 cdx-type-label-badge uppercase tracking-[0.1em] text-text-secondary">{kicker}</p>
        <h2 className="m-0 cdx-type-heading-h2 text-text-primary">{title}</h2>
        {text ? <p className="m-0 max-w-[640px] cdx-type-body-medium text-text-secondary">{text}</p> : null}
      </div>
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
}) {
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
    <p className="m-0 flex items-center gap-space-4 cdx-type-meta-strong text-text-secondary">
      <Icon name={metaIcon} size="sm" />
      {meta}
    </p>
  );
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-24 bg-bg-surface">
      {image ? (
        // Bildformat wie beim `fullsize-banner` der Bibliothek (316:150).
        <div className="relative aspect-[316/150]">
          <img src={image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          <span className="absolute right-space-12 top-space-12">{bookmark}</span>
          {/* Discount größer und ganz rechts: Der weiße Rand der Pille schließt mit dem Kartenrand ab. */}
          <span className="absolute bottom-space-0 right-space-0 translate-y-1/2">
            <DiscountBadge discount={deal} size="lg" border="white" />
          </span>
        </div>
      ) : null}
      <div className="flex flex-1 flex-col gap-space-8 p-space-16">
        {image ? null : (
          // Ohne Bild: Merken links, der Discount groß ganz rechts am Kartenrand – wie bei den Karten mit Bild.
          <div className="-mr-space-16 flex items-center justify-between gap-space-8">
            {bookmark}
            <DiscountBadge discount={deal} size="lg" border="white" />
          </div>
        )}
        {/* Hotels (mit Bewertung): Name → Sterne → Adresse → Beschreibung. Sonst: Meta-Zeile → Titel → Unterzeile. */}
        {rating ? null : metaLine}
        <h3 className="m-0 cdx-type-heading-h3 !leading-[20px] text-text-primary">{title}</h3>
        {rating ? (
          <Rating readonly size="sm" value={Number(rating.replace(',', '.'))} showValue aria-label={`Bewertung ${rating} von 5`} />
        ) : null}
        {rating ? metaLine : null}
        <p className="m-0 cdx-type-body-medium text-text-secondary">{sub}</p>
        {price || rating ? (
          // Preis rechts unten in der Ecke der Karte, groß (`heading/h2`); eine Bewertung steht links davon.
          <p className="m-0 mt-auto flex items-baseline justify-between gap-space-8 pt-space-8">
            <span />
            {price ? (
              <span className="flex items-baseline gap-space-4">
                <span className="cdx-type-body-small text-text-secondary">ab</span>
                <span className="cdx-type-heading-h2 text-text-primary">{price}</span>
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
 * Nummer im Kreis und Titel darunter. `tone="light"` setzt dieselbe Karte auf eine weiße Fläche. Statt einer Eyebrow sitzt links oben ein hellblaues Offer-Special
 * „Redaktionstipp" als Reiter hinter der Karte (Überlappung 27, sichtbar 29 – wie bei den Bannern).
 */
function DayPlan({ city, onAction, tone = 'dark' }: { city: ExperienceCity; onAction: () => void; tone?: 'dark' | 'light' }) {
  const light = tone === 'light';
  return (
    <div className="flex flex-col">
      <div className="relative z-0 -mb-[27px] self-start">
        <OfferSpecial level="medium">Redaktionstipp</OfferSpecial>
      </div>
    <section
      aria-label="Redaktionstipp"
      className={`relative isolate z-[1] grid gap-space-32 overflow-hidden rounded-32 p-space-24 md:p-space-48 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-space-48 ${
          light ? 'bg-bg-surface text-text-primary' : 'bg-brand-jet-black-300 text-text-inverse'
        }`}
    >
      {light ? null : (
          <>
            <img src={ciBackground} alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[rgba(15,15,20,0.35)]" />
          </>
        )}
      <div className="flex flex-col justify-between gap-space-24">
        <div className="flex flex-col gap-space-16">
          <h2 className="m-0 cdx-type-heading-h1 text-balance md:!text-[40px] md:!leading-[44px]">Ein perfekter Tag in {city.name}</h2>
          <p className="m-0 cdx-type-body-large">
            Vier Stationen vom ersten Kaffee bis zum letzten Applaus. Jede Station ist einzeln buchbar, mit Ihrem Mitarbeitervorteil.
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
      <ol className="m-0 grid list-none grid-cols-2 gap-space-16 p-0 md:grid-cols-4">
        {city.day.map(([time, title, text], index) => {
          const image = experienceImage(`${city.key}-day-${index}`);
          return (
            <li key={time} className="flex flex-col gap-space-12">
              <div className={`relative aspect-[4/5] overflow-hidden rounded-24 ${light ? 'bg-neutral-100' : 'bg-glass-white-15'}`}>
                {image ? <img src={image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" /> : null}
                <span className="absolute left-space-12 top-space-12 rounded-pill bg-bg-surface px-space-12 py-space-4 cdx-type-label-strong tabular-nums text-text-primary">
                  {time} Uhr
                </span>
              </div>
              <h3 className="m-0 flex items-center gap-space-8 cdx-type-heading-h3 !leading-[20px]">
                <span className={`flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-pill border border-solid cdx-type-label-strong ${light ? 'border-border-strong' : 'border-glass-white-50'}`}>
                  {index + 1}
                </span>
                {title}
              </h3>
              <p className="m-0 cdx-type-body-medium">{text}</p>
            </li>
          );
        })}
      </ol>
    </section>
    </div>
  );
}

/**
 * Kartenreihe eines Städtetrips: drei Karten nebeneinander; gibt es mehr, lässt sich die Reihe als Karussell bewegen
 * (wischen, scrollen oder mit den Pfeil-Knöpfen – je Klick eine Karte weiter).
 */
function TripCarousel({ label, children }: { label: string; children: ReactNode }) {
  const listRef = useRef<HTMLUListElement>(null);
  const [state, setState] = useState({ scrollable: false, start: true, end: false });
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const update = () =>
      setState({
        scrollable: list.scrollWidth > list.clientWidth + 1,
        start: list.scrollLeft <= 1,
        end: list.scrollLeft + list.clientWidth >= list.scrollWidth - 1,
      });
    update();
    list.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      list.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  const move = (direction: 1 | -1) => {
    const list = listRef.current;
    const item = list?.firstElementChild as HTMLElement | null;
    if (!list || !item) return;
    list.scrollBy({ left: direction * (item.offsetWidth + 16), behavior: 'smooth' });
  };
  return (
    <div className="flex min-w-0 flex-col gap-space-12">
      <ul
        ref={listRef}
        aria-label={label}
        className="m-0 flex snap-x snap-mandatory list-none gap-space-16 overflow-x-auto p-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </ul>
      {state.scrollable ? (
        <div className="flex justify-end gap-space-8">
          <IconButton variant="secondary" size="sm" label="Vorherige Karte" disabled={state.start} icon={<Icon name="chevron-left" size="sm" />} onClick={() => move(-1)} />
          <IconButton variant="secondary" size="sm" label="Nächste Karte" disabled={state.end} icon={<Icon name="chevron-right" size="sm" />} onClick={() => move(1)} />
        </div>
      ) : null}
    </div>
  );
}

const Grid = ({ children, cols }: { children: ReactNode; cols: 3 | 4 }) => (
  <ul className={`m-0 grid list-none grid-cols-1 gap-space-16 p-0 sm:grid-cols-2 ${cols === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>{children}</ul>
);

/**
 * Produktseite cb Experiences nach dem Prototyp „cb Experiences", umgesetzt mit Tokens und Bausteinen von @cb/ui:
 * Bühne mit Stadtwahl (zuerst wählt der Nutzer eine der 16 Landeshauptstädte, per Suche oder Schnellauswahl; vorher
 * stehen unter der Bühne nur die Städte zur Wahl) → Filterzeile (Art, Chips, Trefferzahl) → Themenwelten → Musicals und Shows →
 * Restaurants → Redaktionstipp (Tagesplan) → Boutique-Hotels → besondere Läden → Sightseeing → weitere Reiseziele.
 * Die Auswahl „Alles / Erlebnisse / Hotels / Events" blendet die passenden Abschnitte ein.
 */
export function Experiences() {
  const toast = useToast();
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
  const [chips, setChips] = useState<Record<string, boolean>>({});
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const themesRef = useRef<HTMLElement>(null);
  // Höhe der Navigation (Kopfzeile + Kategorie-Zeile): Um sie rückt die Bühne nach oben unter die Navigation.
  const [navHeight, setNavHeight] = useState(0);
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

  const selected = experienceCityChoices.find((entry) => entry.name === cityName);
  const city = selected ?? experienceCities[0]!;
  // Stadtbild, wenn eines vorliegt – sonst (und vor der Wahl) das CI-Hintergrundbild.
  const heroImage = (selected ? experienceImage(`hero-${city.key}`) : undefined) ?? ciBackground;
  const pick = (name: string) => {
    setParams({ stadt: name });
    setFocus(false);
  };
  const needle = query.trim().toLowerCase();
  const suggestions = experienceCityChoices.filter((entry) => !needle || entry.name.toLowerCase().includes(needle));
  // Angebote der gewählten Stadt als Suchvorschläge und Grundlage der Trefferliste.
  const hotels = experienceCityHotels[city.key] ?? experienceHotels;
  // Icon je Art (vorangestellt in den Vorschlägen): Veranstaltung = Kalender, Restaurant = Gäste, Hotel = Nächte,
  // Laden = Einkaufswagen, Sehenswürdigkeit = Standort.
  const offerItems: { title: string; sub: string; kind: string; icon: 'calendar/outline' | 'guests' | 'nights' | 'shopping-cart' | 'location-pin/outline' }[] = [
    ...city.musicals.map(([title, sub]) => ({ title, sub, kind: 'Show Event Ticket Veranstaltung', icon: 'calendar/outline' as const })),
    ...experienceDinner.map(([title, sub]) => ({ title, sub, kind: 'Restaurant', icon: 'guests' as const })),
    ...hotels.map(([title, sub]) => ({ title, sub, kind: 'Hotel', icon: 'nights' as const })),
    ...experienceShops.map(([title, sub]) => ({ title, sub, kind: 'Laden Shop', icon: 'shopping-cart' as const })),
    ...city.sights.map(([title, , sub]) => ({ title, sub, kind: 'Sehenswürdigkeit Ticket', icon: 'location-pin/outline' as const })),
  ];
  // Titel und Unterzeile: Teilwort genügt; die Art (Show, Hotel …) zählt nur ab dem Wortanfang („ho" findet Hotels, nicht „Show").
  const hits = (text: string, title: string, sub: string, kind: string) =>
    !text || `${title} ${sub}`.toLowerCase().includes(text) || kind.toLowerCase().split(' ').some((word) => word.startsWith(text));
  const offerSuggestions = offerItems.filter((item) => hits(needle, item.title, item.sub, item.kind)).slice(0, 7);
  const applied = term.trim().toLowerCase();
  const matches = (title: string, sub: string, kind: string) => hits(applied, title, sub, kind);
  const matchCount = offerItems.filter((item) => matches(item.title, item.sub, item.kind)).length;
  const search = (value: string) => {
    setTerm(value.trim());
    setQuery(value.trim());
    setFocus(false);
    window.setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
  };
  const activeChips = Object.values(chips).filter(Boolean).length;
  const resultCount = Math.round(city.total * SHARE[type] * Math.pow(0.62, activeChips));
  const toggle = (id: string) => setSaved((state) => ({ ...state, [id]: !state[id] }));
  const show = { events: type === 'Alles' || type === 'Events', erlebnisse: type === 'Alles' || type === 'Erlebnisse', hotels: type === 'Alles' || type === 'Hotels' };
  const soon = (label: string) => toast({ variant: 'info', description: `„${label}“ ist in dieser Vorschau noch nicht hinterlegt.` });

  return (
    <>
        {/* Bühne: Stadtbild (liegt eines vor) oder Markenverlauf, darauf Frage, Text und die Reiseziel-Suche. */}
        <section
          aria-label={selected ? `Angebote in ${selected.name} suchen` : 'Reiseziel wählen'}
          data-stage-hero
          // Vollflächig über die ganze Seitenbreite und bis unter die Navigation gezogen (negativer Abstand in Höhe von
          // Kopfzeile und Kategorie-Zeile): Die Navigation liegt transparent auf dem Bild.
          // Headline, Text und Suche stehen vertikal mittig in der Fläche unter der Navigation.
          style={{ marginTop: -navHeight, paddingTop: navHeight + 16 }}
          className={`relative isolate z-[1] mx-auto flex min-h-[460px] w-full flex-col justify-center bg-gradient-brand px-[max(16px,calc((100%-var(--cdx-layout-container-max))/2))] text-text-inverse md:min-h-[540px] md:px-[max(32px,calc((100%-var(--cdx-layout-container-max))/2))] ${selected ? 'pb-space-48 md:pb-[88px]' : 'pb-[140px] md:pb-[172px]'}`}
        >
          <img src={heroImage} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-[rgba(15,15,20,0.55)] via-[rgba(15,15,20,0.4)] to-[rgba(15,15,20,0.78)]" />
          {/* Alles mittig zentriert; die Headline in Light Sky Blue. */}
          <div className="flex flex-col items-center gap-space-24 text-center">
            <div className="flex max-w-[820px] flex-col items-center gap-space-12">
              {selected?.kicker ? <p className="m-0 cdx-type-label-badge uppercase tracking-[0.14em]">{selected.kicker}</p> : null}
              <h1 className="m-0 cdx-type-heading-h1 text-balance text-brand-light-sky-300 md:!text-[48px] md:!leading-[52px]">
                {selected ? `Was möchten Sie in ${selected.name} erleben?` : 'Wo möchten Sie etwas erleben?'}
              </h1>
              <p className="m-0 max-w-[640px] cdx-type-body-large">
                {selected
                  ? selected.line
                  : 'Wählen Sie zuerst Ihre Stadt – wir zeigen Ihnen dann Shows, Restaurants, Hotels und Sehenswürdigkeiten vor Ort zu Ihren Mitarbeiterkonditionen.'}
              </p>
            </div>

            <div className="relative flex w-full max-w-[680px] text-left flex-col gap-space-8 rounded-24 bg-bg-surface p-space-8 text-text-primary sm:flex-row sm:items-center sm:rounded-pill">
              <label className="flex min-w-0 flex-1 cursor-text items-center gap-space-12 rounded-pill px-space-16 py-space-8 focus-within:shadow-[inset_0_0_0_2px_var(--cdx-color-border-strong)]">
                <Icon name={selected ? 'lens/outline' : 'location-pin/outline'} size="md" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="cdx-type-meta-strong text-text-secondary">{selected ? `Suche in ${selected.name}` : 'Reiseziel'}</span>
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
                    placeholder={selected ? 'Veranstaltung, Ticket, Event oder Hotel' : 'Stadt suchen, z. B. Berlin'}
                    aria-label={selected ? `Suche in ${selected.name}` : 'Reiseziel'}
                    className="w-full border-0 bg-transparent p-space-0 cdx-type-label-button-l font-semibold text-text-primary !shadow-none !outline-none !ring-0 focus:!outline-none focus-visible:!outline-none"
                    style={{ outline: 'none', boxShadow: 'none' }}
                  />
                </span>
              </label>
              <Button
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
              {focus && selected && offerSuggestions.length > 0 ? (
                <div className="absolute inset-x-0 top-full z-overlay mt-space-8 rounded-24 bg-bg-surface p-space-8 shadow-elevation-overlay">
                  <p className="m-0 px-space-12 py-space-8 cdx-type-meta-strong text-text-secondary">
                    {needle ? `Vorschläge in ${selected.name}` : `Beliebt in ${selected.name}`}
                  </p>
                  <ul className="cb-thin-scroll m-0 flex max-h-[264px] list-none flex-col overflow-y-auto p-0">
                    {offerSuggestions.map((item) => (
                      <li key={`${item.kind}-${item.title}`}>
                        <button
                          type="button"
                          onMouseDown={(event) => {
                            event.preventDefault();
                            search(item.title);
                          }}
                          className="flex w-full cursor-pointer items-center gap-space-12 rounded-12 border-0 bg-transparent px-space-12 py-space-8 text-left hover:bg-neutral-100"
                        >
                          <span className="flex h-space-32 w-space-32 shrink-0 items-center justify-center rounded-pill bg-brand-light-sky-100 text-text-primary">
                            <Icon name={item.icon} size="sm" />
                          </span>
                          <span className="min-w-0 flex-1 cdx-type-label-strong text-text-primary">{item.title}</span>
                          <span className="shrink-0 cdx-type-body-small text-text-secondary">{item.kind.split(' ')[0]}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {focus && !selected && suggestions.length > 0 ? (
                <div className="absolute inset-x-0 top-full z-overlay mt-space-8 rounded-24 bg-bg-surface p-space-8 shadow-elevation-overlay">
                  <p className="m-0 px-space-12 py-space-8 cdx-type-meta-strong text-text-secondary">Landeshauptstädte</p>
                  <ul className="cb-thin-scroll m-0 flex max-h-[264px] list-none flex-col overflow-y-auto p-0">
                    {suggestions.map((entry) => (
                      <li key={entry.name}>
                        <button
                          type="button"
                          onMouseDown={(event) => {
                            event.preventDefault();
                            pick(entry.name);
                          }}
                          className="flex w-full cursor-pointer flex-col gap-space-0 rounded-12 border-0 bg-transparent px-space-12 py-space-8 text-left hover:bg-neutral-100"
                        >
                          <span className="cdx-type-label-strong text-text-primary">{entry.name}</span>
                          <span className="cdx-type-body-small text-text-secondary">{entry.meta}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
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
            Beliebte Reiseziele
          </h2>
          {/* Oben und unten gleich viel Luft (32), damit der Schatten der Kacheln nicht abgeschnitten wird. */}
          <ul
            aria-label="Beliebte Reiseziele"
            className="cb-thin-scroll m-0 flex list-none gap-space-12 overflow-x-auto px-space-16 py-space-32 md:justify-center md:gap-space-16 md:overflow-visible md:px-space-32"
          >
            {experienceCityChoices
              .filter((entry) => experienceBannerCities.includes(entry.name))
              .map((entry) => (
                <li key={entry.name} className="w-[132px] shrink-0 md:w-[180px]">
                  <a
                    href={hashHref(`${paths.world('experience')}?stadt=${encodeURIComponent(entry.name)}`)}
                    aria-label={`${entry.name}, ${entry.total} Angebote`}
                    onClick={(event) => {
                      event.preventDefault();
                      pick(entry.name);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="group relative block aspect-[4/5] overflow-hidden rounded-24 bg-brand-jet-black-300 no-underline shadow-elevation-overlay"
                  >
                    <img
                      src={experienceImage(`stadt-${entry.key}`)}
                      alt=""
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-emphasized ease-standard group-hover:scale-105"
                    />
                    <span className="absolute left-space-12 top-space-12 rounded-pill bg-bg-surface px-space-12 py-space-4 cdx-type-label-strong text-text-primary">
                      {entry.name}
                    </span>
                  </a>
                </li>
              ))}
          </ul>
          </div>
          )}
        </section>
    <PageContainer>
      {selected ? (
      <div className="flex flex-col gap-space-44 pt-space-8">
        {/* Filterzeile: Art der Angebote, Schnellfilter, Trefferzahl. */}
        <div ref={resultsRef} className="flex scroll-mt-[96px] flex-wrap items-center gap-space-12">
          {/* Segmented Control der Bibliothek. Seine Standardfläche hat die Farbe der Seitenfläche und wäre hier
              unsichtbar – deshalb weiße Fläche (Pille-in-Pille klar erkennbar), Segmente beim Überfahren neutral/100. */}
          <SegmentedControl
            size="sm"
            className="!bg-bg-surface [&_button:not([data-state=on]):hover]:!bg-neutral-100"
            aria-label="Art der Angebote"
            value={type}
            onValueChange={(value) => setType(value as ExperienceType)}
            options={experienceTypes.map((value) => ({ value, label: value }))}
          />
          {experienceChips.map((label) => (
            <Chip key={label} size="md" selected={Boolean(chips[label])} onClick={() => setChips((state) => ({ ...state, [label]: !state[label] }))}>
              {label}
            </Chip>
          ))}
          <p role="status" className="m-0 ml-auto cdx-type-body-medium text-text-secondary">
            {applied ? (
              <>
                <strong className="font-semibold text-text-primary tabular-nums">{matchCount}</strong> Treffer für „{term}“ in {city.name}
              </>
            ) : (
              <>
                <strong className="font-semibold text-text-primary tabular-nums">{resultCount}</strong> Angebote in {city.name}
              </>
            )}
          </p>
          {applied ? (
            <Button variant="tertiary" size="sm" onClick={() => search('')}>
              Suche zurücksetzen
            </Button>
          ) : null}
          <Button variant="secondary" size="sm" onClick={() => soon('Alle Filter')}>
            Alle Filter
          </Button>
        </div>

        {applied && matchCount === 0 ? (
          <p className="m-0 rounded-24 bg-bg-surface p-space-24 cdx-type-body-large text-text-primary">
            Zu „{term}“ gibt es in {city.name} gerade kein Angebot. Versuchen Sie einen anderen Begriff, zum Beispiel „Musical“, „Hotel“ oder „Dinner“.
          </p>
        ) : null}

        {/* Themenwelten: eine große und vier kleinere Kacheln (nicht bei einer Suche). */}
        {applied ? null : (
        <section ref={themesRef} aria-labelledby="exp-themen" className="flex scroll-mt-[160px] flex-col gap-space-16">
          <div className="flex flex-col gap-space-4">
            <p className="m-0 cdx-type-label-badge uppercase tracking-[0.1em] text-text-secondary">Themenwelten</p>
            <h2 id="exp-themen" className="m-0 cdx-type-heading-h2 text-text-primary">
              {city.name}, wie Sie es mögen
            </h2>
            <p className="m-0 max-w-[640px] cdx-type-body-medium text-text-secondary">
              Von der Premiere bis zum Concept Store: kuratiert von unserer Redaktion, mit Vorteilspreisen für Sie.
            </p>
          </div>
          <ul className="m-0 grid list-none grid-cols-1 gap-space-16 p-0 sm:grid-cols-2 lg:grid-cols-3 lg:grid-rows-2">
            {experienceThemes.map(([key, title, line, count], index) => {
              const image = experienceImage(`tw-${city.key}-${key}`);
              return (
                <li key={key} className={index === 0 ? 'sm:col-span-2 lg:col-span-1 lg:row-span-2' : ''}>
                  <button
                    type="button"
                    onClick={() => soon(title)}
                    className={`group relative isolate flex h-full w-full cursor-pointer flex-col justify-end overflow-hidden rounded-24 border-0 bg-gradient-brand p-space-16 text-left text-text-inverse ${
                      index === 0 ? 'min-h-[260px] lg:min-h-[416px]' : 'min-h-[200px]'
                    }`}
                  >
                    {image ? (
                      <img src={image} alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover transition-transform duration-emphasized ease-standard group-hover:scale-105" />
                    ) : null}
                    <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-image-shade" />
                    <span className="mb-space-8 self-start rounded-pill bg-bg-surface px-space-12 py-space-4 cdx-type-label-badge text-text-primary">
                      {Math.round((count * city.total) / 642)} Angebote
                    </span>
                    <span className={index === 0 ? 'cdx-type-heading-h1' : 'cdx-type-heading-h2'}>{title}</span>
                    <span className="flex items-center justify-between gap-space-8 cdx-type-body-medium">
                      {line}
                      <Icon name="arrow-right" size="md" className="shrink-0" />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="flex flex-wrap items-center gap-space-8">
            <span className="cdx-type-label-strong text-text-primary">Weitere Themenwelten</span>
            {experienceMoreThemes.map((label) => (
              <Chip key={label} size="md" onClick={() => soon(label)}>
                {label}
              </Chip>
            ))}
          </div>
        </section>
        )}

        {show.events && city.musicals.some(([title, sub]) => matches(title, sub, 'Show Event Ticket Veranstaltung')) ? (
          <section aria-label="Musicals und Shows" className="flex flex-col gap-space-16">
            <SectionHead kicker="Musicals und Shows" title={`Der Vorhang hebt sich in ${city.name}`} action="Alle Shows ansehen" />
            <Grid cols={4}>
              {city.musicals.map(([title, sub, meta, price, deal], index) => {
                if (!matches(title, sub, 'Show Event Ticket Veranstaltung')) return null;
                const id = `${city.key}-mus-${index}`;
                return (
                  <li key={id}>
                    <ExperienceCard id={id} image={experienceImage(id)} deal={deal} metaIcon="calendar/outline" meta={meta} title={title} sub={sub} price={price} saved={Boolean(saved[id])} onToggle={toggle} />
                  </li>
                );
              })}
            </Grid>
          </section>
        ) : null}

        {show.erlebnisse && experienceDinner.some(([title, sub]) => matches(title, sub, 'Restaurant')) ? (
          <section aria-label="Best dinner spots" className="flex flex-col gap-space-16">
            <SectionHead kicker="Best dinner spots" title={`Hier isst ${city.name} am besten`} action="Alle Restaurants ansehen" />
            <Grid cols={4}>
              {experienceDinner.map(([title, sub, price, deal], index) => {
                if (!matches(title, sub, 'Restaurant')) return null;
                const id = `${city.key}-din-${index}`;
                return (
                  <li key={id}>
                    <ExperienceCard id={id} image={experienceImage(id)} deal={deal} metaIcon="location-pin/outline" meta={city.districts[index]!} title={title} sub={sub} price={price} priceNote="p. P." saved={Boolean(saved[id])} onToggle={toggle} />
                  </li>
                );
              })}
            </Grid>
          </section>
        ) : null}

        {show.erlebnisse && !applied ? <DayPlan city={city} onAction={() => soon('Tagesplan ansehen')} /> : null}

        {show.hotels && hotels.some(([title, sub]) => matches(title, sub, 'Hotel')) ? (
          <section aria-label="Boutique-Hotels" className="flex flex-col gap-space-16">
            <SectionHead kicker="Boutique-Hotels" title="Übernachten mit Charakter" action={`Alle Hotels in ${city.name}`} />
            <Grid cols={3}>
              {(experienceCityHotels[city.key] ?? experienceHotels).map(([title, sub, rating, price, deal, district, address], index) => {
                if (!matches(title, sub, 'Hotel')) return null;
                const id = `${city.key}-hot-${index}`;
                return (
                  <li key={id}>
                    <ExperienceCard id={id} image={experienceImage(id)} deal={deal} metaIcon="location-pin/outline" meta={address ?? district ?? city.districts[index]!} title={title} sub={sub} price={price} priceNote="pro Nacht" rating={rating} saved={Boolean(saved[id])} onToggle={toggle} />
                  </li>
                );
              })}
            </Grid>
          </section>
        ) : null}

        {show.erlebnisse && experienceShops.some(([title, sub]) => matches(title, sub, 'Laden Shop')) ? (
          <section aria-label="Besondere Läden" className="flex flex-col gap-space-16">
            <SectionHead kicker="Besondere Läden" title="Shopping abseits der Ketten" text="Manufakturen, Concept Stores und Lieblingsläden, die man nur hier findet." />
            <Grid cols={4}>
              {experienceShops.map(([title, sub, deal], index) => {
                if (!matches(title, sub, 'Laden Shop')) return null;
                const id = `${city.key}-shop-${index}`;
                return (
                  <li key={id}>
                    <ExperienceCard id={id} image={experienceImage(id)} deal={deal} metaIcon="location-pin/outline" meta={city.districts[(index + 1) % 4]!} title={title} sub={sub} saved={Boolean(saved[id])} onToggle={toggle} />
                  </li>
                );
              })}
            </Grid>
          </section>
        ) : null}

        {show.erlebnisse && city.sights.some(([title, , sub]) => matches(title, sub, 'Sehenswürdigkeit Ticket')) ? (
          <section aria-label="Sightseeing" className="flex flex-col gap-space-16">
            <SectionHead kicker="Sightseeing" title={`Was Sie in ${city.name} gesehen haben sollten`} action="Alle Attraktionen ansehen" />
            <Grid cols={4}>
              {city.sights.map(([title, meta, sub, price, deal], index) => {
                if (!matches(title, sub, 'Sehenswürdigkeit Ticket')) return null;
                const id = `${city.key}-sight-${index}`;
                return (
                  <li key={id}>
                    <ExperienceCard id={id} image={experienceImage(id)} deal={deal} metaIcon="alarm" meta={meta} title={title} sub={sub} price={price} saved={Boolean(saved[id])} onToggle={toggle} />
                  </li>
                );
              })}
            </Grid>
          </section>
        ) : null}

        {applied ? null : (
        <section aria-label="Weitere Reiseziele" className="flex flex-col gap-space-16">
          <SectionHead kicker="Weitere Reiseziele" title="Lust auf eine andere Stadt?" />
          <ul className="m-0 grid list-none grid-cols-1 gap-space-16 p-0 sm:grid-cols-3">
            {experienceCityChoices
              .filter((entry) => entry.name !== cityName && experienceQuickCities.includes(entry.name))
              .slice(0, 3)
              .map((entry) => (
                <li key={entry.name}>
                  <button
                    type="button"
                    onClick={() => {
                      pick(entry.name);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="flex min-h-[120px] w-full cursor-pointer flex-col justify-end gap-space-4 rounded-24 border-0 bg-gradient-brand p-space-16 text-left text-text-inverse hover:opacity-90"
                  >
                    <span className="cdx-type-heading-h2">{entry.name}</span>
                    <span className="flex items-center justify-between gap-space-8 cdx-type-body-medium">
                      {entry.meta}
                      <Icon name="arrow-right" size="md" className="shrink-0" />
                    </span>
                  </button>
                </li>
              ))}
          </ul>
        </section>
        )}
      </div>
      ) : (
        // Vor der Stadtwahl: alle wählbaren Städte als Kacheln – ein Klick wählt die Stadt und zeigt ihre Angebote.
        <div className="flex flex-col gap-space-44 pt-[100px] md:pt-[136px]">
        {/* Redaktionelle Städtetrips: große Bildkarten mit Dauer, Titel, Text und vier Stationen aus den Angeboten der
            Stadt (Show, Sehenswürdigkeiten, Restaurant) samt Preis und Vorteil – ein Vorgeschmack auf die Stadt. */}
        <section aria-labelledby="exp-trips" className="flex flex-col gap-space-24">
          {/* Nur eine werbliche Überschrift – ohne Eyebrow und Unterzeile; eine Stufe größer (h1) und mittig. */}
          <h2 id="exp-trips" className="m-0 text-center cdx-type-heading-h1 text-balance text-text-primary">
            Von unserer Redaktion für Sie ausgearbeitet
          </h2>
        {/* An erster Stelle des Bereichs: der Tagesplan für Berlin; der Button wählt die Stadt. */}
        <DayPlan
          city={experienceCityChoices[0]!}
          onAction={() => {
            pick(experienceCityChoices[0]!.name);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
        {/* Darunter dieselbe Karte für Hamburg – auf weißer Fläche. */}
        <DayPlan
          tone="light"
          city={experienceCityChoices[1]!}
          onAction={() => {
            pick(experienceCityChoices[1]!.name);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
          {/* Je Stadt eine Zeile: links Dauer, Titel, Text und Button, rechts die Angebote des Trips als Karten mit Bild,
              Vorteil und Preis (Karussell ab vier Karten) – so ist zu sehen, was einen erwartet. */}
          <ul className="m-0 flex list-none flex-col gap-space-24 p-0">
            {experienceTrips.map((trip) => {
              const entry = experienceCityChoices.find((candidate) => candidate.name === trip.city);
              if (!entry) return null;
              const choose = () => {
                pick(entry.name);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              };
              return (
                // Ohne umfassende Karte: links oben nur Text (Stadt und Dauer, Titel, Teaser, Button), rechts die
                // Karten des Trips – bei mehr als drei als Karussell.
                <li key={trip.city} className="grid items-start gap-space-24 lg:grid-cols-[minmax(0,4fr)_minmax(0,9fr)]">
                  <article className="flex flex-col gap-space-12">
                    <p className="m-0 cdx-type-label-badge uppercase tracking-[0.1em] text-text-secondary">
                      {trip.city} · {trip.duration}
                    </p>
                    <h3 className="m-0 cdx-type-heading-h2 text-balance text-text-primary">{trip.title}</h3>
                    <p className="m-0 cdx-type-body-medium text-text-secondary">{trip.text}</p>
                    <Button size="md" className="self-start" iconRight={<Icon name="arrow-right" size="md" />} onClick={choose}>
                      {entry.name} entdecken
                    </Button>
                  </article>
                  <TripCarousel label={`Angebote für ${entry.name}`}>
                    {trip.stops.map((stop) => {
                      const id = `trip-${entry.key}-${stop.kind}-${stop.index}`;
                      const image = experienceImage(stop.image);
                      const card =
                        stop.kind === 'mus'
                          ? (([title, sub, meta, price, deal]) => ({ title, sub, meta, price, deal, icon: 'calendar/outline' as const, note: undefined }))(entry.musicals[stop.index]!)
                          : stop.kind === 'sight'
                            ? (([title, meta, sub, price, deal]) => ({ title, sub, meta, price, deal, icon: 'alarm' as const, note: undefined }))(entry.sights[stop.index]!)
                            : (([title, sub, price, deal]) => ({ title, sub, meta: entry.districts[stop.index]!, price, deal, icon: 'location-pin/outline' as const, note: 'p. P.' }))(
                                experienceDinner[stop.index]!,
                              );
                      return (
                        <li key={id} className="w-[78%] shrink-0 snap-start sm:w-[calc((100%-32px)/3)]">
                          <ExperienceCard
                            id={id}
                            image={image}
                            deal={card.deal}
                            metaIcon={card.icon}
                            meta={card.meta}
                            title={card.title}
                            sub={card.sub}
                            price={card.price}
                            {...(card.note ? { priceNote: card.note } : {})}
                            saved={Boolean(saved[id])}
                            onToggle={toggle}
                          />
                        </li>
                      );
                    })}
                  </TripCarousel>
                </li>
              );
            })}
          </ul>
        </section>
        <section aria-labelledby="exp-staedte" className="flex flex-col gap-space-16">
          <div className="flex flex-col gap-space-4">
            <p className="m-0 cdx-type-label-badge uppercase tracking-[0.1em] text-text-secondary">Reiseziele</p>
            <h2 id="exp-staedte" className="m-0 cdx-type-heading-h2 text-text-primary">
              Alle Städte
            </h2>
            <p className="m-0 max-w-[640px] cdx-type-body-medium text-text-secondary">
              Erlebnisse gibt es in allen 16 Landeshauptstädten. Nach der Wahl sehen Sie die Angebote vor Ort.
            </p>
          </div>
          <ul className="m-0 grid list-none grid-cols-2 gap-space-12 p-0 sm:grid-cols-3 lg:grid-cols-4">
            {experienceCityChoices.map((entry) => (
              <li key={entry.name}>
                <button
                  type="button"
                  onClick={() => {
                    pick(entry.name);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="group flex h-full w-full cursor-pointer items-center justify-between gap-space-8 rounded-24 border-0 bg-bg-surface p-space-16 text-left hover:shadow-elevation-overlay"
                >
                  <span className="flex min-w-0 flex-col gap-space-4">
                    <span className="cdx-type-heading-h3 text-text-primary">{entry.name}</span>
                    <span className="cdx-type-body-small text-text-secondary">{entry.total} Angebote</span>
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
