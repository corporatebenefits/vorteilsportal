import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BannerGrid, BigsizeBanner, FullsizeBanner, Icon, OfferSpecial } from '@cb/ui';
import type { Offer } from '../data/offers';
import { formatDaysLeft, formatDaysLeftShort, formatDistance } from '../lib/format';
import { hashHref, paths } from '../lib/paths';
import { usePortalState } from '../state/portal';

/**
 * Laufzeit rechts neben dem Reiter (Offer-Special), auf der Höhe seines Textes – Wecker-Icon und „nur noch … Tage" wie
 * beim Premium-Deal. Der Reiter-Bereich der Karte schneidet alles neben dem Reiter ab (und trägt dessen Schatten);
 * die Laufzeit hängt deshalb per Portal an der Karte selbst und steht 12 px rechts vom Reiter-Bereich.
 * Ragt der volle Text über den rechten Kartenrand (das Bild) hinaus, steht die Kurzform „noch … Tage".
 */
function RiderDuration({ days }: { days: number }) {
  const markerRef = useRef<HTMLSpanElement>(null);
  const fullRef = useRef<HTMLSpanElement>(null);
  const [place, setPlace] = useState<{ root: HTMLElement; left: number } | null>(null);
  const [short, setShort] = useState(false);
  useLayoutEffect(() => {
    const slot = markerRef.current?.closest<HTMLElement>('[data-part="offer-special"]');
    const root = slot?.parentElement;
    if (!slot || !root) return;
    const update = () => setPlace({ root, left: slot.offsetLeft + slot.offsetWidth + 12 });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(slot);
    observer.observe(root);
    return () => observer.disconnect();
  }, []);
  // Passt der volle Text (unsichtbar mitgemessen) rechts neben den Reiter? Sonst die Kurzform.
  useLayoutEffect(() => {
    const full = fullRef.current;
    if (!place || !full) return;
    const check = () => setShort(place.left + full.offsetWidth > place.root.clientWidth);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(place.root);
    observer.observe(full);
    return () => observer.disconnect();
  }, [place]);
  return (
    <>
      <span ref={markerRef} hidden />
      {place
        ? createPortal(
            <span
              className="pointer-events-none absolute top-[6px] z-10 flex items-center gap-space-4 whitespace-nowrap cdx-type-label-badge text-text-primary"
              style={{ left: place.left }}
            >
              <Icon name="alarm" size="sm" />
              {short ? formatDaysLeftShort(days) : formatDaysLeft(days)}
              <span ref={fullRef} aria-hidden="true" className="invisible absolute left-0 top-0 flex items-center gap-space-4 whitespace-nowrap">
                <Icon name="alarm" size="sm" />
                {formatDaysLeft(days)}
              </span>
            </span>,
            place.root,
          )
        : null}
    </>
  );
}

/** Reiter der Karte; hat das Angebot dazu eine Laufzeit, steht sie rechts daneben (nicht in der Meta-Zeile). */
const rider = (offer: Offer) =>
  offer.special ? (
    <>
      <OfferSpecial className="cb-light" type={offer.special.type} {...(offer.special.type === "neu" ? { level: "low" as const } : {})}>
        {offer.special.label}
      </OfferSpecial>
      {offer.daysLeft !== undefined ? <RiderDuration days={offer.daysLeft} /> : null}
    </>
  ) : undefined;

const distanceOf = (offer: Offer) => (offer.distanceKm === undefined ? undefined : formatDistance(offer.distanceKm));
// Mit Reiter steht die Laufzeit neben dem Reiter (siehe `rider`), sonst in der Meta-Zeile der Karte.
const durationOf = (offer: Offer) => (offer.daysLeft === undefined || offer.special ? undefined : formatDaysLeft(offer.daysLeft));

/** `fullsize-banner` mit Merkliste, CTA „Zum Angebot" und Link zur Detailseite. */
export function OfferFullsize({ offer, className }: { offer: Offer; className?: string }) {
  const { isBookmarked, toggleBookmark } = usePortalState();
  return (
    <FullsizeBanner
      {...(className ? { className } : {})}
      border={false}
      cardClickable
      bookmarkLabel={(bookmarked) => (bookmarked ? `${offer.brand} von der Merkliste entfernen` : `${offer.brand} merken`)}
      title={offer.brand}
      description={offer.teaser}
      imageSrc={offer.image}
      discount={offer.discount || undefined}
      offerSpecial={rider(offer)}
      showOfferSpecial={Boolean(offer.special)}
      distance={distanceOf(offer)}
      duration={durationOf(offer)}
      cta="Zum Angebot"
      href={hashHref(paths.offer(offer.id))}
      isFavorited={isBookmarked(offer.id)}
      onFavoriteToggle={() => toggleBookmark(offer.id)}
    />
  );
}

/**
 * `bigsize-banner` — ab 760 im vertikalen Desktop-Aufbau (Device=Desktop), darunter horizontal
 * mit Bildspalte 140 (Device=Mobile).
 */
export function OfferBigsize({
  offer,
  layout,
  className,
  cardClickable = true,
  fluid = false,
}: {
  offer: Offer;
  layout?: 'desktop' | 'mobile';
  className?: string;
  /** Aus: Nur der CTA führt zum Angebot – die Kartenfläche bleibt frei (Kartenseite: Klick wählt den Pin). */
  cardClickable?: boolean;
  /** Karte füllt die Breite ihres Containers. */
  fluid?: boolean;
}) {
  const { isBookmarked, toggleBookmark } = usePortalState();
  return (
    <BigsizeBanner
      {...(className ? { className } : {})}
      // `auto`: 360–759 px horizontal (Bildspalte 140), sonst vertikal.
      layout={layout ?? 'auto'}
      cardClickable={cardClickable}
      fluid={fluid}
      bookmarkLabel={(bookmarked) => (bookmarked ? `${offer.brand} von der Merkliste entfernen` : `${offer.brand} merken`)}
      badgeBorder="canvas"
      title={offer.brand}
      description={offer.teaser}
      imageSrc={offer.image}
      discount={offer.discount || undefined}
      offerSpecial={rider(offer)}
      showOfferSpecial={Boolean(offer.special)}
      distance={distanceOf(offer)}
      duration={durationOf(offer)}
      cta="Zum Angebot"
      href={hashHref(paths.offer(offer.id))}
      isFavorited={isBookmarked(offer.id)}
      onFavoriteToggle={() => toggleBookmark(offer.id)}
    />
  );
}

/** Fullsize-Raster (`BannerGrid`, 2 Spalten ab 760, Abstand 24): Karten einer Reihe gleich hoch, CTAs auf einer Linie. */
export function OfferFullsizeGrid({ offers, label, cols = 2 }: { offers: Offer[]; label: string; cols?: 2 | 3 }) {
  return (
    <BannerGrid cols={cols} role="region" aria-label={label}>
      {offers.map((offer) => (
        <OfferFullsize key={offer.id} offer={offer} />
      ))}
    </BannerGrid>
  );
}

/** Bigsize-Raster (`BannerGrid`, 3 Spalten ab 760, Zeilenabstand 44). */
export function OfferGrid({ offers, label }: { offers: Offer[]; label: string }) {
  return (
    <BannerGrid cols={3} rowGap={44} role="region" aria-label={label}>
      {offers.map((offer) => (
        <OfferBigsize key={offer.id} offer={offer} />
      ))}
    </BannerGrid>
  );
}
