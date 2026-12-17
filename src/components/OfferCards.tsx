import { BannerGrid, BigsizeBanner, FullsizeBanner, Icon, OfferSpecial } from '@cb/ui';
import type { Offer } from '../data/offers';
import { formatDaysLeft, formatDaysLeftShort, formatDistance } from '../lib/format';
import { hashHref, paths } from '../lib/paths';
import { usePortalState } from '../state/portal';
import { useIsTablet } from '../lib/useMediaQuery';

export const SPECIAL_LABELS: Record<string, string> = { 'extra-vorteil': 'Extra Vorteil', neu: 'Neu', 'premium-deal': 'Premium-Deal', blackweek: 'Black Week' };

/**
 * Inhalt eines Reiters (Offer Special) mit Laufzeit: Bezeichnung, feine Trennlinie, Wecker-Icon und Laufzeit stehen
 * gemeinsam im Reiter – die Laufzeit gehört damit sichtbar zum Offer Special und schwebt nicht daneben.
 */
export function RiderWithDuration({ label, duration }: { label: string; duration: string }) {
  return (
    <span className="inline-flex items-center gap-space-8 align-bottom">
      {label}
      <span aria-hidden="true" className="h-[12px] w-px bg-current opacity-40" />
      <span className="inline-flex items-center gap-space-4">
        <Icon name="alarm" size="sm" />
        {duration}
      </span>
    </span>
  );
}

/** Reiter der Karte; hat das Angebot dazu eine Laufzeit, steht sie mit im Reiter (nicht in der Meta-Zeile) – außer mit
 *  `durationInRider: false` (Bigsize mobil): Dann steht nur die Bezeichnung im Reiter. */
const rider = (offer: Offer, durationInRider = true) =>
  offer.special ? (
    <>
      <OfferSpecial className="cb-light" type={offer.special.type} {...(offer.special.type === "neu" ? { level: "low" as const } : {})}>
        {offer.daysLeft !== undefined && durationInRider ? (
          <RiderWithDuration label={offer.special.label ?? SPECIAL_LABELS[offer.special.type] ?? ''} duration={formatDaysLeftShort(offer.daysLeft)} />
        ) : (
          offer.special.label ?? (durationInRider ? undefined : SPECIAL_LABELS[offer.special.type])
        )}
      </OfferSpecial>
    </>
  ) : undefined;

const distanceOf = (offer: Offer) => (offer.distanceKm === undefined ? undefined : formatDistance(offer.distanceKm));
// Mit Reiter steht die Laufzeit neben dem Reiter (siehe `rider`), sonst in der Meta-Zeile der Karte.
const durationOf = (offer: Offer, durationInRider = true) =>
  offer.daysLeft === undefined || (offer.special && durationInRider) ? undefined : formatDaysLeft(offer.daysLeft);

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
  // Mobil (horizontaler Aufbau unter 760): Die Laufzeit steht unter der Headline, nicht im Reiter.
  const isTablet = useIsTablet();
  const horizontal = layout === 'mobile' || (layout !== 'desktop' && !isTablet);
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
      offerSpecial={rider(offer, !horizontal)}
      showOfferSpecial={Boolean(offer.special)}
      distance={distanceOf(offer)}
      duration={durationOf(offer, !horizontal)}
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

/** Bigsize-Raster (`BannerGrid`, immer 3 Spalten ab 760, über die volle Contentbreite, Zeilenabstand 44). */
export function OfferGrid({ offers, label }: { offers: Offer[]; label: string }) {
  return (
    <BannerGrid cols={3} rowGap={44} className="cb-bigsize-grid" role="region" aria-label={label}>
      {offers.map((offer) => (
        <OfferBigsize key={offer.id} offer={offer} />
      ))}
    </BannerGrid>
  );
}
