import { BannerGrid, BigsizeBanner, FullsizeBanner, OfferSpecial } from '@cb/ui';
import type { Offer } from '../data/offers';
import { formatDaysLeft, formatDistance } from '../lib/format';
import { hashHref, paths } from '../lib/paths';
import { useIsTablet, useMediaQuery } from '../lib/useMediaQuery';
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
  const isTablet = useIsTablet();
  // Unter 360 px reicht die Textspalte neben dem 140er-Bild nicht für den CTA: Karte gestapelt.
  const isNarrow = !useMediaQuery('(min-width: 360px)');
  return (
    <BigsizeBanner
      className={className}
      layout={layout ?? (isTablet || isNarrow ? 'desktop' : 'mobile')}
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

/**
 * Zelle im Banner-Raster. Banner einer Reihe sind immer gleich hoch und ihre CTAs stehen auf einer
 * Linie: Die Karte füllt die Zeilenhöhe (`cb-banner-card`, siehe styles.css). Der Offer-Special-Reiter
 * ragt 29 px über die Karte (56 hoch minus 27 Überlappung, Regelwerk §4.10); eine Karte ohne Reiter
 * hält diesen Platz frei, wenn eine andere Karte derselben Reihe einen trägt – der Reiter verändert
 * so nie die Höhe der Nachbarkarte. Einspaltig (unter 760) gibt es nichts auszurichten.
 */
function cellClass(offers: Offer[], index: number, columns: number): string {
  const start = index - (index % columns);
  const rowHasRider = offers.slice(start, start + columns).some((offer) => Boolean(offer.special));
  return rowHasRider && !offers[index]?.special ? 'cb-banner-cell sm:pt-[29px]' : 'cb-banner-cell';
}

/** Fullsize-Raster (`BannerGrid`, 2 Spalten ab 760, Abstand 24). */
export function OfferFullsizeGrid({ offers, label }: { offers: Offer[]; label: string }) {
  return (
    <BannerGrid cols={2} role="region" aria-label={label}>
      {offers.map((offer, index) => (
        <div key={offer.id} className={cellClass(offers, index, 2)}>
          <OfferFullsize offer={offer} className="cb-banner-card" />
        </div>
      ))}
    </BannerGrid>
  );
}

/** Bigsize-Raster (`BannerGrid`, 3 Spalten ab 760, Abstand 24). */
export function OfferGrid({ offers, label }: { offers: Offer[]; label: string }) {
  return (
    <BannerGrid cols={3} role="region" aria-label={label}>
      {offers.map((offer, index) => (
        <div key={offer.id} className={cellClass(offers, index, 3)}>
          <OfferBigsize offer={offer} className="cb-banner-card" />
        </div>
      ))}
    </BannerGrid>
  );
}
