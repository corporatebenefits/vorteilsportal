import type * as React from 'react';
import { BigsizeBanner, FullsizeBanner, OfferSpecial } from '@cb/ui';
import type { Offer } from '../data/offers';
import { formatDistance } from '../lib/format';
import { hashHref, paths } from '../lib/paths';
import { useIsTablet } from '../lib/useMediaQuery';
import { usePortalState } from '../state/portal';

const rider = (offer: Offer) =>
  offer.special ? <OfferSpecial type={offer.special.type}>{offer.special.label}</OfferSpecial> : undefined;

/** Laufzeit nur zeigen, wenn sie begrenzt ist („dauerhaft" ist der Normalfall). */
const durationOf = (offer: Offer) => (offer.duration === 'dauerhaft' ? undefined : offer.duration);

/** `fullsize-banner` mit Merkliste und Link zur Detailseite. */
export function OfferFullsize({ offer, className }: { offer: Offer; className?: string }) {
  const { isBookmarked, toggleBookmark } = usePortalState();
  return (
    <div className={className ? `cb-fullsize-fix ${className}` : 'cb-fullsize-fix'}>
      <FullsizeBanner
        title={offer.brand}
        description={offer.teaser}
        imageSrc={offer.image}
        discount={offer.discount}
        offerSpecial={rider(offer)}
        distance={offer.store ? formatDistance(offer.store.distanceKm) : undefined}
        duration={durationOf(offer)}
        href={hashHref(paths.offer(offer.id))}
        isFavorited={isBookmarked(offer.id)}
        onFavoriteToggle={() => toggleBookmark(offer.id)}
      />
    </div>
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
      discount={offer.discount}
      offerSpecial={rider(offer)}
      distance={offer.store ? formatDistance(offer.store.distanceKm) : undefined}
      duration={durationOf(offer)}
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
function itemClass(offers: Offer[], index: number, columns: { md: number; xl: number }): string {
  if (offers[index]?.special) return 'min-w-0';
  const rowHasRider = (count: number) => {
    const start = index - (index % count);
    return offers.slice(start, start + count).some((offer) => Boolean(offer.special));
  };
  return [
    'min-w-0',
    rowHasRider(columns.md) ? 'md:pt-[29px]' : 'md:pt-0',
    rowHasRider(columns.xl) ? 'xl:pt-[29px]' : 'xl:pt-0',
  ].join(' ');
}

/** Raster aus Fullsize-Karten: mobil untereinander, ab 768 zwei Spalten (Figma 2×2, Gutter 32). */
export function OfferFullsizeGrid({ offers, wide = false }: { offers: Offer[]; wide?: boolean }) {
  return (
    <ul
      className={
        wide
          ? 'grid grid-cols-1 gap-x-space-32 gap-y-space-44 md:grid-cols-2 xl:grid-cols-3'
          : 'grid grid-cols-1 gap-x-space-32 gap-y-space-44 md:grid-cols-2'
      }
    >
      {offers.map((offer, index) => (
        <li key={offer.id} className={itemClass(offers, index, { md: 2, xl: wide ? 3 : 2 })}>
          <OfferFullsize offer={offer} />
        </li>
      ))}
    </ul>
  );
}

/** Raster aus Bigsize-Karten: mobil untereinander, ab 768 drei Spalten (Figma 3×2, Gutter 32). */
export function OfferGrid({ offers, columns = 3 }: { offers: Offer[]; columns?: 3 | 4 }) {
  return (
    <ul
      className={
        columns === 4
          ? 'grid grid-cols-1 gap-x-space-32 gap-y-space-44 md:grid-cols-3 xl:grid-cols-4'
          : 'grid grid-cols-1 gap-x-space-32 gap-y-space-44 md:grid-cols-3'
      }
    >
      {offers.map((offer, index) => (
        <li key={offer.id} className={itemClass(offers, index, { md: 3, xl: columns })}>
          <OfferBigsize offer={offer} />
        </li>
      ))}
    </ul>
  );
}

/**
 * Angebotsliste nach dem Aufbau der Startseite: Fullsize- und Bigsize-Banner werden nie gemischt —
 * erst die Fullsize-Karten, dann der Trenner (Premium-Banner), dann die Bigsize-Karten. Die
 * Reihenfolge innerhalb der Gruppen folgt der Sortierung.
 */
export function OfferResults({
  offers,
  separator,
  wide = false,
}: {
  offers: Offer[];
  /** Trenner zwischen den Gruppen, in der Regel `<PremiumDealBanner />`. */
  separator?: React.ReactNode;
  /** Ohne Sidebar: Fullsize bis 3, Bigsize bis 4 Spalten. */
  wide?: boolean;
}) {
  const fullsize = offers.filter((offer) => offer.format === 'fullsize');
  const bigsize = offers.filter((offer) => offer.format === 'bigsize');
  return (
    <div className="flex flex-col gap-space-44">
      {fullsize.length > 0 ? <OfferFullsizeGrid offers={fullsize} wide={wide} /> : null}
      {separator}
      {bigsize.length > 0 ? <OfferGrid offers={bigsize} columns={wide ? 4 : 3} /> : null}
    </div>
  );
}
