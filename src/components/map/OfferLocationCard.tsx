import { useNavigate } from 'react-router-dom';
import { Button, Icon, IconButton } from '@cb/ui';
import type { Offer } from '../../data/offers';
import { formatDistance } from '../../lib/format';
import { paths } from '../../lib/paths';
import { OfferBigsize } from '../OfferCards';
import { cn } from '../../lib/cn';

/**
 * Angebot mit Filiale (Figma APP_Karte_Angebote, Vorschaukarte und Listenzeile):
 * Motiv, Marke `heading/h4`, Adresse, Entfernung, Rabatt und „zum Angebot".
 *
 * Die Listenzeile (`row`) ist die Banner-Karte der Angebotslisten (`bigsize-banner`, horizontal).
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
  const store = offer.store;
  if (!store) return null;

  const isPreview = variant === 'preview';
  const distance = distanceKm ?? store.distanceKm;
  const Heading = headingLevel === 2 ? 'h2' : 'h3';

  if (!isPreview) {
    // Listenzeile = Banner-Karte der Angebotslisten (`bigsize-banner`, horizontal mit Bildspalte 140). Der CTA führt zum
    // Angebot; ein Klick auf die übrige Karte wählt das Angebot auf der Karte aus.
    return (
      // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- Mauskomfort; per Tastatur sind CTA und Pins erreichbar
      <div
        data-selected={selected || undefined}
        onClick={
          onSelect
            ? (event) => {
                if (!(event.target as HTMLElement).closest('a, button')) onSelect();
              }
            : undefined
        }
        className={cn(
          'relative rounded-24 p-space-12 transition-colors duration-standard',
          onSelect ? 'cursor-pointer' : '',
          // Auswahlrahmen als Überlagerung: Die Hover-Fläche der Banner-Karte reicht bis an den Rand dieser Hülle.
          selected
            ? "bg-bg-surface after:pointer-events-none after:absolute after:inset-0 after:z-20 after:rounded-24 after:border-2 after:border-solid after:border-action-primary-bg after:content-['']"
            : '',
          // Ohne Motiv steht das Markenlogo im Bildfeld: vollständig sichtbar auf weißer Fläche statt beschnitten.
          offer.image ? '' : '[&_img]:aspect-[196/151] [&_img]:!bg-[#fff] [&_img]:object-contain [&_img]:p-space-8',
          className
        )}
      >
        <OfferBigsize offer={{ ...offer, distanceKm: distance, image: offer.image ?? offer.logo ?? '' }} layout="mobile" cardClickable={false} fluid />
      </div>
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
          className={cn('cb-light shrink-0 rounded-8 border border-border-subtle bg-bg-surface object-contain p-space-4', isPreview ? 'h-space-64 w-space-96' : 'h-space-56 w-space-84')}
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
