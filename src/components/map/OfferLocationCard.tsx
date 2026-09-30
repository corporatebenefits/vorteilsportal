import { useNavigate } from 'react-router-dom';
import { Button, Icon, IconButton } from '@cb/ui';
import type { Offer } from '../../data/offers';
import { discountLabel, formatDistance } from '../../lib/format';
import { paths } from '../../lib/paths';
import { cn } from '../../lib/cn';

/**
 * Angebot mit Filiale (Figma APP_Karte_Angebote, Vorschaukarte und Listenzeile):
 * Motiv, Marke `heading/h4`, Adresse, Entfernung, Rabatt und „zum Angebot".
 */
export function OfferLocationCard({
  offer,
  variant = 'row',
  selected = false,
  onSelect,
  onClose,
  headingLevel = 3,
  className,
}: {
  offer: Offer;
  /** Überschriftenebene je nach Kontext (Liste unter h1 → 2, im Sheet unter dem Titel → 3). */
  headingLevel?: 2 | 3;
  variant?: 'row' | 'preview';
  selected?: boolean;
  onSelect?: () => void;
  onClose?: () => void;
  className?: string;
}) {
  const navigate = useNavigate();
  const store = offer.store;
  if (!store) return null;

  const isPreview = variant === 'preview';
  const Heading = headingLevel === 2 ? 'h2' : 'h3';

  return (
    <article
      aria-label={`${offer.brand}, ${store.street}`}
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
          src={offer.image}
          alt=""
          className={cn('shrink-0 rounded-8 object-cover', isPreview ? 'h-space-64 w-space-96' : 'h-space-56 w-space-84')}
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
          <p className="flex items-start gap-space-4 cdx-type-body-small text-text-primary">
            <Icon name="location-pin/outline" size="sm" className="mt-px shrink-0" />
            <span>
              {store.street}, {store.zipCity}
            </span>
          </p>
          <p className="cdx-type-body-small text-text-secondary">{formatDistance(store.distanceKm)}</p>
        </div>
      </div>
      <div className="relative flex items-center justify-between gap-space-12">
        <span className="flex items-center gap-space-4 cdx-type-label-strong text-text-primary">
          <Icon name="percent-discount" size="md" />
          {discountLabel(offer.discount)}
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
