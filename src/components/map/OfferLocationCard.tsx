import { useNavigate } from 'react-router-dom';
import { Button, Icon, IconButton, Logo, OfferSpecial } from '@cb/ui';
import { usePortalState } from '../../state/portal';
import type { Offer } from '../../data/offers';
import { formatDistance } from '../../lib/format';
import { paths } from '../../lib/paths';
import { cn } from '../../lib/cn';

/**
 * Angebot mit Filiale (Figma APP_Karte_Angebote, Vorschaukarte und Listenzeile):
 * Motiv, Marke `heading/h4`, Adresse, Entfernung, Rabatt und „zum Angebot".
 *
 * Die Listenzeile (`row`) folgt der Ergebnisliste neben der Karte aus Figma (CDX-Token 2568:22651): Reiter über der
 * Karte, Karte mit Rahmen und Radius 24, links das Motiv über die ganze Höhe (100 px) mit dem Merken-Knopf darauf,
 * rechts Name, Entfernung, Rabatt-Pill mit cb-Signet, Trennlinie und Kurztext. Die hotel-spezifischen Teile der
 * Vorlage (Sterne, Preisblock, Hotelmerkmale) gibt es bei Angeboten nicht.
 */
export function OfferLocationCard({
  offer,
  variant = 'row',
  selected = false,
  onSelect,
  onClose,
  headingLevel = 3,
  className,
  distanceKm,
  showTeaser = false,
}: {
  offer: Offer;
  /** Überschriftenebene je nach Kontext (Liste unter h1 → 2, im Sheet unter dem Titel → 3). */
  headingLevel?: 2 | 3;
  variant?: 'row' | 'preview';
  selected?: boolean;
  onSelect?: () => void;
  onClose?: () => void;
  className?: string;
  /** Entfernung zum gewählten Standort (sonst die hinterlegte zum Standard-Standort). */
  distanceKm?: number | undefined;
  /** Kurzer Beschreibungstext des Angebots unter Marke und Entfernung. */
  showTeaser?: boolean;
}) {
  const navigate = useNavigate();
  const { isBookmarked, toggleBookmark } = usePortalState();
  const store = offer.store;
  if (!store) return null;

  const isPreview = variant === 'preview';
  const distance = distanceKm ?? store.distanceKm;
  const Heading = headingLevel === 2 ? 'h2' : 'h3';

  if (!isPreview) {
    const bookmarked = isBookmarked(offer.id);
    return (
      <article aria-label={`${offer.brand}, ${formatDistance(distance)}`} className={cn('relative flex flex-col', className)}>
        {offer.special ? (
          <div className="relative z-0 -mb-[27px] w-[116px] self-start">
            <OfferSpecial fullWidth type={offer.special.type} {...(offer.special.type === 'neu' ? { level: 'low' as const } : {})}>
              {offer.special.label}
            </OfferSpecial>
          </div>
        ) : null}
        <div
          className={cn(
            'relative z-[1] flex items-stretch overflow-hidden rounded-24 border border-solid bg-bg-surface transition-colors duration-standard',
            selected ? 'border-action-primary-bg ring-1 ring-inset ring-action-primary-bg' : 'border-[var(--cdx-color-neutral-400)]'
          )}
        >
          <div className="relative w-[100px] shrink-0 self-stretch bg-bg-surface">
            {offer.image ? (
              <img src={offer.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            ) : offer.logo ? (
              <img src={offer.logo} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-contain p-space-8" />
            ) : null}
            <IconButton
              variant="secondary"
              size="sm"
              label={bookmarked ? `${offer.brand} von der Merkliste entfernen` : `${offer.brand} merken`}
              aria-pressed={bookmarked}
              icon={<Icon name={bookmarked ? 'bookmark/filled' : 'bookmark/outline'} size="sm" />}
              onClick={() => toggleBookmark(offer.id)}
              className="absolute right-[7px] top-[5px] z-10 !bg-bg-surface"
            />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-space-8 py-space-16">
            <div className="flex flex-col gap-space-4 px-space-12">
              <Heading className="m-0 font-headline text-[16px] font-extrabold leading-[18px] tracking-[-0.14px] text-text-primary">
                {onSelect ? (
                  <button
                    type="button"
                    onClick={onSelect}
                    aria-pressed={selected}
                    className="cursor-pointer border-0 bg-transparent p-space-0 text-left [font:inherit] [letter-spacing:inherit] text-inherit before:absolute before:inset-0 before:content-['']"
                  >
                    {offer.brand}
                  </button>
                ) : (
                  offer.brand
                )}
              </Heading>
              <p className="m-0 flex items-center gap-space-4 cdx-type-body-small text-text-primary">
                <Icon name="location-pin/outline" size="sm" className="shrink-0" />
                <span>{formatDistance(distance)} entfernt</span>
              </p>
            </div>
            <span className="mr-space-12 flex h-[38px] items-center gap-space-8 self-end rounded-pill bg-[var(--cdx-color-discount-surface)] px-space-12">
              <Logo signetOnly design="dark" height={20} />
              <span className="whitespace-nowrap font-headline text-[14px] font-extrabold leading-[18px] tracking-[-0.14px] text-text-primary">
                {offer.discountText}
              </span>
            </span>
            <span aria-hidden="true" className="block h-px w-full bg-divider-default" />
            <div className="flex flex-col gap-space-8 px-space-12">
              <p className="m-0 line-clamp-2 cdx-type-body-small text-text-primary">{offer.teaser}</p>
              <Button
                size="sm"
                iconRight={<Icon name="arrow-right" size="sm" />}
                onClick={() => navigate(paths.offer(offer.id))}
                className="relative z-10 self-end"
              >
                Zum Angebot
              </Button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      aria-label={`${offer.brand}, ${formatDistance(distance)}`}
      className={cn(
        'relative flex flex-col gap-space-12',
        isPreview
          ? 'rounded-24 bg-bg-surface p-space-16 shadow-elevation-modal'
          : cn(
              'rounded-16 border bg-bg-surface p-space-12 transition-colors duration-standard',
              selected ? 'border-action-primary-bg ring-1 ring-inset ring-action-primary-bg' : 'border-border-subtle'
            ),
        className
      )}
    >
      <div className="flex gap-space-12">
        <img
          src={offer.logo ?? offer.image}
          alt=""
          className={cn('shrink-0 rounded-8 border border-border-subtle bg-bg-surface object-contain p-space-4', isPreview ? 'h-space-64 w-space-96' : 'h-space-56 w-space-84')}
        />
        <div className="flex min-w-0 flex-1 flex-col gap-space-4 pr-space-32">
          <Heading className="cdx-type-heading-h4 text-text-primary">
            {onSelect ? (
              <button
                type="button"
                onClick={onSelect}
                aria-pressed={selected}
                className="cursor-pointer border-0 bg-transparent p-space-0 text-left [font:inherit] text-inherit before:absolute before:inset-0 before:content-['']"
              >
                {offer.brand}
              </button>
            ) : (
              offer.brand
            )}
          </Heading>
          <p className="flex items-center gap-space-4 cdx-type-body-small text-text-primary">
            <Icon name="location-pin/outline" size="sm" className="shrink-0" />
            <span>{formatDistance(distance)} entfernt</span>
          </p>
        </div>
      </div>
      {showTeaser ? <p className="m-0 line-clamp-2 cdx-type-body-small text-text-secondary">{offer.teaser}</p> : null}
      <div className="relative flex items-center justify-between gap-space-12">
        <span className="flex items-center gap-space-4 cdx-type-label-strong text-text-primary">
          <Icon name="percent-discount" size="md" />
          {offer.discountText}
        </span>
        <Button
          size="sm"
          iconRight={<Icon name="arrow-right" size="sm" />}
          onClick={() => navigate(paths.offer(offer.id))}
          className="relative z-10"
        >
          zum Angebot
        </Button>
      </div>
      {onClose ? (
        <IconButton
          variant="tertiary"
          size="md"
          label="Vorschau schließen"
          icon={<Icon name="close" size="lg" />}
          onClick={onClose}
          className="absolute right-space-8 top-space-8 text-icon-primary"
        />
      ) : null}
    </article>
  );
}
