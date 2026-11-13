import { BigsizeBanner, FullsizeBanner, OfferSpecial } from '@cb/ui';
import type { Offer } from '../data/offers';
import { formatDaysLeft, formatDistance } from '../lib/format';
import { hashHref, paths } from '../lib/paths';
import { useIsTablet } from '../lib/useMediaQuery';
import { usePortalState } from '../state/portal';

const rider = (offer: Offer) =>
  offer.special ? <OfferSpecial type={offer.special.type}>{offer.special.label}</OfferSpecial> : undefined;

const distanceOf = (offer: Offer) => (offer.distanceKm === undefined ? undefined : formatDistance(offer.distanceKm));
const durationOf = (offer: Offer) => (offer.daysLeft === undefined ? undefined : formatDaysLeft(offer.daysLeft));

/** `fullsize-banner` mit Merkliste, CTA „Zum Angebot" und Link zur Detailseite. */
export function OfferFullsize({ offer, className }: { offer: Offer; className?: string }) {
  const { isBookmarked, toggleBookmark } = usePortalState();
  return (
    <FullsizeBanner
      className={className}
      title={offer.brand}
      description={offer.teaser}
      imageSrc={offer.image}
      discount={offer.discount || undefined}
      offerSpecial={rider(offer)}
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
 * `bigsize-banner` — ab 768 im vertikalen Desktop-Aufbau (Device=Desktop), darunter horizontal
 * mit Bildspalte 140 (Device=Mobile).
 */
export function OfferBigsize({ offer, layout }: { offer: Offer; layout?: 'desktop' | 'mobile' }) {
  const { isBookmarked, toggleBookmark } = usePortalState();
  const isTablet = useIsTablet();
  return (
    <BigsizeBanner
      layout={layout ?? (isTablet ? 'desktop' : 'mobile')}
      title={offer.brand}
      description={offer.teaser}
      imageSrc={offer.image}
      discount={offer.discount || undefined}
      offerSpecial={rider(offer)}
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
 * Sichtbare Höhe des Offer-Special-Reiters über der Karte: 56 (Padding 8/16/32/16 + `label/badge` 16)
 * minus 27 Überlappung (Regelwerk §4.10) = 29. Eine Karte ohne Reiter reserviert diesen Platz nur,
 * wenn eine andere Karte derselben Reihe einen hat: So stehen die Bilder einer Reihe auf einer Linie,
 * ohne Leerraum über Reihen ganz ohne Reiter. Einspaltig (mobil) gibt es nichts auszurichten.
 */
function itemClass(offers: Offer[], index: number, columns: number): string {
  const base = 'min-w-0';
  if (offers[index]?.special) return base;
  const start = index - (index % columns);
  const rowHasRider = offers.slice(start, start + columns).some((offer) => Boolean(offer.special));
  return `${base} ${rowHasRider ? 'md:pt-[29px]' : 'md:pt-0'}`;
}

/** Raster aus Fullsize-Karten: mobil untereinander, ab 768 zwei Spalten (Figma 2×2, Gutter 32). */
export function OfferFullsizeGrid({ offers }: { offers: Offer[] }) {
  return (
    <ul className="grid grid-cols-1 gap-x-space-32 gap-y-space-44 md:grid-cols-2">
      {offers.map((offer, index) => (
        <li key={offer.id} className={itemClass(offers, index, 2)}>
          <OfferFullsize offer={offer} />
        </li>
      ))}
    </ul>
  );
}

/** Raster aus Bigsize-Karten: mobil untereinander, ab 768 drei Spalten (Figma 3×2, Gutter 32). */
export function OfferGrid({ offers }: { offers: Offer[] }) {
  return (
    <ul className="grid grid-cols-1 gap-x-space-32 gap-y-space-44 md:grid-cols-3">
      {offers.map((offer, index) => (
        <li key={offer.id} className={itemClass(offers, index, 3)}>
          <OfferBigsize offer={offer} />
        </li>
      ))}
    </ul>
  );
}
