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
 * minus 27 Überlappung (Regelwerk §4.10). Karten ohne Reiter reservieren diesen Platz, damit die
 * Bilder einer Reihe auf einer Linie stehen.
 */
const RIDER_SPACE = 'pt-[29px]';

/** Raster aus Bigsize-Karten: mobil untereinander, ab 768 drei Spalten (Figma 3×2, Gutter 32). */
export function OfferGrid({ offers, columns = 3 }: { offers: Offer[]; columns?: 3 | 4 }) {
  return (
    <ul
      className={
        columns === 4
          ? 'grid grid-cols-1 gap-space-32 md:grid-cols-3 xl:grid-cols-4'
          : 'grid grid-cols-1 gap-space-32 md:grid-cols-3'
      }
    >
      {offers.map((offer) => (
        <li key={offer.id} className={offer.special ? 'min-w-0' : `min-w-0 ${RIDER_SPACE}`}>
          <OfferBigsize offer={offer} />
        </li>
      ))}
    </ul>
  );
}
