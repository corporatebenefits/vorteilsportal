import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { Button, DiscountBadge, Icon, IconButton, ListTeaser, OfferSpecial } from '@cb/ui';
import type { Offer, OfferSection } from '../data/offers';
import { adSlots } from '../data/portal';
import { formatDaysLeft, formatDistance } from '../lib/format';
import { hashHref, paths } from '../lib/paths';
import { usePortalState } from '../state/portal';

/**
 * Logo-Kachel einer Listenzeile: Markenlogo (oder das Banner, wenn kein Logo vorliegt) auf weißer
 * Fläche, 1px `border/subtle`, `radius/8`. Ein Offer-Special-Reiter sitzt wie bei den Bannern
 * hinter der Kachel (Überlappung 27, sichtbar 29) und ist so breit wie sie.
 */
function OfferThumb({ offer }: { offer: Offer }) {
  const src = offer.logo ?? offer.image;
  return (
    <div className="w-[116px] shrink-0 sm:w-[132px]">
      {offer.special ? (
        <div className="-mb-[27px] [&>*]:w-full [&>*]:max-w-none">
          <OfferSpecial type={offer.special.type}>{offer.special.label}</OfferSpecial>
        </div>
      ) : null}
      <div className="relative flex h-space-72 items-center justify-center overflow-hidden rounded-8 border border-border-subtle bg-bg-surface p-space-8">
        {src ? (
          <img src={src} alt="" loading="lazy" className="max-h-full max-w-full object-contain" />
        ) : (
          <span className="cdx-type-heading-h4 text-center text-text-primary">{offer.brand}</span>
        )}
      </div>
    </div>
  );
}

/**
 * Listenzeile eines Angebots (Kategorie- und Suchseiten, Merkliste): Logo · Titel `heading/h3`,
 * Meta `meta/strong` mit Icon 16, Text `body/small` · Discount-Badge S, darunter Merken (Secondary-Icon-Button)
 * links neben dem Primary-CTA.
 * Mobil rückt die Aktionszeile unter den Text. Für die Zeile gibt es in @cb/ui noch keine
 * Komponente — sie ist aus Tokens und Bibliotheks-Bausteinen gebaut.
 */
export function OfferListRow({ offer, headingLevel = 3 }: { offer: Offer; headingLevel?: 2 | 3 }) {
  const { isBookmarked, toggleBookmark } = usePortalState();
  const bookmarked = isBookmarked(offer.id);
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  const hasMeta = offer.daysLeft !== undefined || offer.distanceKm !== undefined;

  return (
    <article className="relative flex flex-col gap-space-12 py-space-16 sm:flex-row sm:items-center sm:gap-space-16">
      <div className="flex min-w-0 flex-1 items-start gap-space-12 sm:items-center sm:gap-space-16">
        <OfferThumb offer={offer} />
        <div className="flex min-w-0 flex-1 flex-col gap-space-4">
          <Heading className="cdx-type-heading-h3 text-text-primary">
            <Link
              to={paths.offer(offer.id)}
              className="text-inherit no-underline before:absolute before:inset-0 before:content-[''] hover:underline"
            >
              {offer.title}
            </Link>
          </Heading>
          {hasMeta ? (
            <p className="flex flex-wrap items-center gap-x-space-12 gap-y-space-4 cdx-type-meta-strong text-text-primary">
              {offer.daysLeft !== undefined ? (
                <span className="flex items-center gap-space-4">
                  <Icon name="alarm" size="sm" />
                  {formatDaysLeft(offer.daysLeft)}
                </span>
              ) : null}
              {offer.distanceKm !== undefined ? (
                <span className="flex items-center gap-space-4">
                  <Icon name="location-pin/outline" size="sm" />
                  {formatDistance(offer.distanceKm)}
                </span>
              ) : null}
            </p>
          ) : null}
          <p className="cdx-type-body-small text-text-primary">{offer.teaser}</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-between gap-space-12 sm:flex-col sm:items-end sm:justify-center">
        {/* Ohne Rabattwert steht kein Ersatz-Element – nur Merken und CTA. */}
        {offer.discount ? <DiscountBadge discount={offer.discount} size="sm" border="canvas" /> : null}
        {/* Merken als Secondary-Icon-Button (Outline) links neben dem CTA, gleiche Höhe – wie bei den Bannern. */}
        <div className="relative z-10 ml-auto flex items-center gap-space-8">
          <IconButton
            variant="secondary"
            size="sm"
            label={bookmarked ? `${offer.brand} von der Merkliste entfernen` : `${offer.brand} merken`}
            aria-pressed={bookmarked}
            icon={<Icon name={bookmarked ? 'bookmark/filled' : 'bookmark/outline'} size="sm" />}
            onClick={() => toggleBookmark(offer.id)}
          />
          <Button asChild size="sm" iconRight={<Icon name="arrow-right" size="sm" />}>
            <a href={hashHref(paths.offer(offer.id))} aria-label={`Zum Angebot von ${offer.brand}`}>
              Zum Angebot
            </a>
          </Button>
        </div>
      </div>
    </article>
  );
}

/**
 * Listenansicht: Abschnitte mit Titel `heading/h2`, Zeilen durch `divider/default` getrennt. Hinter
 * einzelnen Angeboten steht wie im Portal ein `list-teaser` (688×58) als Werbemittel.
 */
export function OfferList({ sections }: { sections: OfferSection[] }) {
  return (
    <div className="flex flex-col gap-space-32">
      {sections.map((section, index) => {
        const headingId = `abschnitt-${index}`;
        return (
          <section key={section.title ?? index} aria-labelledby={section.title ? headingId : undefined} aria-label={section.title ? undefined : 'Angebote'}>
            {section.title ? (
              <h2 id={headingId} className="cdx-type-heading-h2 border-b border-divider-default pb-space-12 text-text-primary">
                {section.title}
              </h2>
            ) : null}
            <ul className="flex flex-col divide-y divide-divider-default">
              {section.offers.map((offer) => {
                const teaser = adSlots.listTeasers[offer.id];
                return (
                  <Fragment key={offer.id}>
                    <li>
                      <OfferListRow offer={offer} headingLevel={section.title ? 3 : 2} />
                    </li>
                    {teaser ? (
                      <li className="py-space-16">
                        <ListTeaser
                          fluid
                          imageSrc={teaser.image}
                          imageAlt={teaser.alt}
                          href={hashHref(paths.offer(teaser.offerId))}
                        />
                      </li>
                    ) : null}
                  </Fragment>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
