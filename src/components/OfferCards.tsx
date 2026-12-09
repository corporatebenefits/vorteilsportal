import { BannerGrid, BigsizeBanner, FullsizeBanner, OfferSpecial } from '@cb/ui';
import type { Offer } from '../data/offers';
import { formatDaysLeft, formatDistance } from '../lib/format';
import { hashHref, paths } from '../lib/paths';
import { usePortalState } from '../state/portal';

const rider = (offer: Offer) =>
  offer.special ? <OfferSpecial type={offer.special.type} {...(offer.special.type === "neu" ? { level: "medium" as const } : {})}>{offer.special.label}</OfferSpecial> : undefined;

const distanceOf = (offer: Offer) => (offer.distanceKm === undefined ? undefined : formatDistance(offer.distanceKm));
const durationOf = (offer: Offer) => (offer.daysLeft === undefined ? undefined : formatDaysLeft(offer.daysLeft));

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
export function OfferBigsize({ offer, layout, className }: { offer: Offer; layout?: 'desktop' | 'mobile'; className?: string }) {
  const { isBookmarked, toggleBookmark } = usePortalState();
  return (
    <BigsizeBanner
      {...(className ? { className } : {})}
      // `auto`: 360–759 px horizontal (Bildspalte 140), sonst vertikal.
      layout={layout ?? 'auto'}
      cardClickable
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
