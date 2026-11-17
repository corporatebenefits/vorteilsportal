import type { MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { BannerGrid, BigsizeBanner, FullsizeBanner, Icon, IconButton, OfferSpecial } from '@cb/ui';
import type { Offer } from '../data/offers';
import { formatDaysLeft, formatDistance } from '../lib/format';
import { hashHref, paths } from '../lib/paths';
import { useIsTablet, useMediaQuery } from '../lib/useMediaQuery';
import { usePortalState } from '../state/portal';

const rider = (offer: Offer) =>
  offer.special ? <OfferSpecial type={offer.special.type} {...(offer.special.type === "neu" ? { level: "medium" as const } : {})}>{offer.special.label}</OfferSpecial> : undefined;

/**
 * Die ganze Karte eines Banners führt zum Angebot – nicht nur der CTA. Klicks auf Links und Knöpfe in der Karte
 * (CTA, Merken) behalten ihre eigene Wirkung; der CTA bleibt der Link für Tastatur und Screenreader.
 */
function useCardClick() {
  const navigate = useNavigate();
  return (offer: Offer) => (event: MouseEvent<HTMLElement>) => {
    if ((event.target as Element).closest('a, button')) return;
    navigate(paths.offer(offer.id));
  };
}

const distanceOf = (offer: Offer) => (offer.distanceKm === undefined ? undefined : formatDistance(offer.distanceKm));
const durationOf = (offer: Offer) => (offer.daysLeft === undefined ? undefined : formatDaysLeft(offer.daysLeft));

/** `fullsize-banner` mit Merkliste, CTA „Zum Angebot" und Link zur Detailseite. */
export function OfferFullsize({ offer, className }: { offer: Offer; className?: string }) {
  const { isBookmarked, toggleBookmark } = usePortalState();
  return (
    <FullsizeBanner
      // Ohne den 1-px-Rahmen der Bibliothek.
      className={`cursor-pointer !border-0 ${className ?? ''}`}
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
      className={`cursor-pointer ${className ?? ''}`}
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

/**
 * Merken-Knopf der Banner: Icon-Button Secondary (Outline) links neben „Zum Angebot", so hoch wie der
 * CTA (Fullsize 48, Bigsize 40). Die Banner von @cb/ui setzen das Lesezeichen als Glass-Knopf auf das
 * Bild und haben keinen Slot neben dem CTA – der Knopf liegt deshalb als Geschwister über der Karte,
 * und der CTA rückt per CSS um Knopfbreite + 8 px nach rechts (styles.css).
 */
function BannerBookmark({ offer, size, className }: { offer: Offer; size: 'md' | 'lg'; className: string }) {
  const { isBookmarked, toggleBookmark } = usePortalState();
  const bookmarked = isBookmarked(offer.id);
  return (
    <IconButton
      variant="secondary"
      size={size}
      label={bookmarked ? `${offer.brand} von der Merkliste entfernen` : `${offer.brand} merken`}
      aria-pressed={bookmarked}
      icon={<Icon name={bookmarked ? 'bookmark/filled' : 'bookmark/outline'} size="md" />}
      onClick={() => toggleBookmark(offer.id)}
      className={`absolute z-10 ${className}`}
    />
  );
}

/** Fullsize-Raster (`BannerGrid`, 2 Spalten ab 760, Abstand 24). */
export function OfferFullsizeGrid({ offers, label }: { offers: Offer[]; label: string }) {
  const cardClick = useCardClick();
  return (
    <BannerGrid cols={2} role="region" aria-label={label}>
      {offers.map((offer, index) => (
        // Die Karte ist nur zusätzlich per Maus klickbar; Tastatur und Screenreader nutzen den CTA-Link in der Karte.
        // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
        <div key={offer.id} className={`${cellClass(offers, index, 2)} cb-banner-cell--lg`} onClick={cardClick(offer)}>
          <OfferFullsize offer={offer} className="cb-banner-card" />
          {/* Karte: 1 px Rahmen + 16 px Innenabstand. Der Knopf ist 48 hoch wie der CTA (Large). */}
          <BannerBookmark offer={offer} size="lg" className="bottom-[17px] left-[17px] !h-space-48 !w-space-48" />
        </div>
      ))}
    </BannerGrid>
  );
}

/** Bigsize-Raster (`BannerGrid`, 3 Spalten ab 760, Abstand 24). */
export function OfferGrid({ offers, label }: { offers: Offer[]; label: string }) {
  const isTablet = useIsTablet();
  const isNarrow = !useMediaQuery('(min-width: 360px)');
  // Device=Mobile (760 > Breite ≥ 360): Bildspalte 140 + Abstand 12, der CTA steht in der Textspalte.
  const horizontal = !isTablet && !isNarrow;
  const cardClick = useCardClick();
  return (
    <BannerGrid cols={3} role="region" aria-label={label} className="gap-y-space-44">
      {offers.map((offer, index) => (
        // Die Karte ist nur zusätzlich per Maus klickbar; Tastatur und Screenreader nutzen den CTA-Link in der Karte.
        // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
        <div key={offer.id} className={`${cellClass(offers, index, 3)} cb-banner-cell--md`} onClick={cardClick(offer)}>
          <OfferBigsize offer={offer} className="cb-banner-card" />
          <BannerBookmark offer={offer} size="md" className={horizontal ? 'bottom-space-0 left-[152px]' : 'bottom-space-0 left-space-0'} />
        </div>
      ))}
    </BannerGrid>
  );
}
