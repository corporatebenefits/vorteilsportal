import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { Button, DiscountBadge, Icon, IconButton, ListTeaser, OfferSpecial } from '@cb/ui';
import type { Offer, OfferSection } from '../data/offers';
import { adSlots } from '../data/portal';
import { formatDaysLeft, formatDistance } from '../lib/format';
import { hashHref, paths } from '../lib/paths';
import { useIsTablet } from '../lib/useMediaQuery';
import { usePortalState } from '../state/portal';

/**
 * Bild einer Listenzeile, angelehnt an das mobile `bigsize-banner`: Markenlogo (oder das Banner, wenn kein Logo
 * vorliegt) auf weißer Fläche mit `radius/16`, ohne Rahmen. Ein Offer-Special-Reiter sitzt wie bei den Bannern
 * hinter dem Bild (Überlappung 27, sichtbar 29) und ist so breit wie es. Das Discount-Badge liegt rechts unten zur Hälfte
 * auf dem Bild.
 */
export function OfferThumb({
  offer,
  rider = true,
  badgeBorder = 'canvas',
  fill = false,
  large = false,
}: {
  offer: Offer;
  rider?: boolean;
  /** Angebotsdetailseite: ab 760 breiter (200 statt 140) und entsprechend höher; das Logo steht mit mehr Rand kleiner darin, das Discount-Badge ist größer (L, um 20 % vergrößert). */
  large?: boolean;
  /** Ring des Discount-Badges in der Farbe der Fläche darunter: Seitenfläche oder weiße Karte. */
  badgeBorder?: 'canvas' | 'white';
  /** In der Listen-Karte: feste quadratische Bildfläche (132 mobil, 140 ab 760), so hoch wie der Karteninhalt; das Discount-Badge sitzt dort oben rechts in der Karte. */
  fill?: boolean;
}) {
  const src = offer.logo ?? offer.image;
  return (
    <div
      className={`shrink-0 ${large ? 'sm:w-[200px]' : 'sm:w-[140px]'} ${fill ? 'w-[132px] self-start' : `w-[116px] self-start ${offer.discount ? 'pb-space-16' : ''}`}`}
    >
      {rider && offer.special ? (
        <div className="-mb-[27px] [&>*]:w-full [&>*]:max-w-none">
          <OfferSpecial className="cb-light" type={offer.special.type} {...(offer.special.type === "neu" ? { level: "low" as const } : {})}>{offer.special.label}</OfferSpecial>
        </div>
      ) : null}
      <div className={`relative ${fill ? 'aspect-square' : ''}`}>
        <div
          className={`cb-light flex items-center justify-center overflow-hidden rounded-16 bg-bg-surface ${
            fill ? 'absolute inset-0' : `h-[96px] px-space-12 pb-space-16 pt-space-12 ${large ? 'sm:h-[148px] sm:px-space-32 sm:pt-space-24 sm:pb-space-32' : 'sm:h-[104px]'}`
          }`}
        >
          {src ? (
            <img
              src={src}
              alt=""
              loading="lazy"
              // In der Karte füllt das Bild die Fläche ohne Innenabstand (das Badge liegt darauf und zählt nicht zum
              // Abstand); es ist leicht abgerundet und wird eingepasst, nie beschnitten.
              className={fill ? 'h-full w-full rounded-12 object-contain' : 'max-h-full max-w-full object-contain'}
            />
          ) : (
            <span className="cdx-type-heading-h4 text-center text-text-primary">{offer.brand}</span>
          )}
        </div>
        {offer.discount && !fill ? (
          <span className={`absolute bottom-space-0 right-space-0 translate-y-1/2 ${large ? 'origin-right sm:scale-[1.2]' : ''}`}>
            <DiscountBadge discount={offer.discount} size={large ? "lg" : "sm"} border={badgeBorder} />
          </span>
        ) : null}
      </div>
    </div>
  );
}

/**
 * Listenzeile eines Angebots (Kategorie- und Suchseiten, Merkliste) nach der Figma-Vorgabe „List-Banner"
 * (CDX-Token 2564:18607): weiße Karte, Innenabstand 12, `radius/24` (oben rechts eckig, dort sitzt das
 * Discount-Badge) · Bildkachel 140×108 mit Rahmen `neutral/100` und `radius/16`, Logo eingepasst · Markenname
 * `heading/h4`, darunter (Abstand 8) optional die Meta-Zeile und der Text in `body/small`, zwei Zeilen · unten rechts
 * Merken (Secondary-Icon-Button 40) und „Zum Angebot" (Primary 40), Abstand 8 · Discount-Badge S mit Ring in der
 * Seitenfarbe, 4 px über die obere rechte Ecke hinaus · Reiter (Offer-Special) so breit wie die Bildkachel, hinter
 * der Karte. Unter 760 px ist die Bildkachel schmaler und die Buttons sind 32 hoch (dafür gibt es keine Vorgabe).
 * Für die Zeile gibt es in @cb/ui noch keine Komponente – sie ist aus Tokens und Bibliotheks-Bausteinen gebaut.
 */
export function OfferListRow({ offer, headingLevel = 3 }: { offer: Offer; headingLevel?: 2 | 3 }) {
  const { isBookmarked, toggleBookmark } = usePortalState();
  const isTablet = useIsTablet();
  const bookmarked = isBookmarked(offer.id);
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  const hasMeta = offer.daysLeft !== undefined || offer.distanceKm !== undefined;
  const src = offer.logo ?? offer.image;
  const size = isTablet ? 'md' : 'sm';

  return (
    <article className="cb-list-card relative flex flex-col">
      {offer.special ? (
        <div className="relative z-0 -mb-[27px] w-[116px] self-start sm:w-[140px]">
          <OfferSpecial className="cb-light" fullWidth type={offer.special.type} {...(offer.special.type === "neu" ? { level: "low" as const } : {})}>{offer.special.label}</OfferSpecial>
        </div>
      ) : null}
      <div
        className={`cb-list-card__surface relative z-[1] flex items-stretch gap-space-12 rounded-24 bg-bg-surface p-space-12 ${offer.discount ? 'rounded-tr-none' : ''}`}
      >
        <div className="cb-light relative h-[108px] w-[92px] shrink-0 overflow-hidden rounded-16 border border-solid border-neutral-100 bg-bg-surface sm:w-[140px]">
          {src ? (
            <img src={src} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-contain" />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center p-space-8 text-center cdx-type-heading-h4 text-text-primary">{offer.brand}</span>
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-between gap-space-12">
          <div className="flex min-w-0 flex-col gap-space-8">
            {/* Rechts bleibt Platz für das Discount-Badge, das über der Ecke der Karte liegt. */}
            <Heading className={`line-clamp-1 cdx-type-heading-h4 text-text-primary ${offer.discount ? 'pr-[52px]' : ''}`}>
              <Link
                to={paths.offer(offer.id)}
                className="text-inherit no-underline before:absolute before:inset-0 before:content-[''] hover:underline"
              >
                {offer.title}
              </Link>
            </Heading>
            {hasMeta ? (
              <p className="flex flex-wrap items-center gap-x-space-12 gap-y-space-4 cdx-type-meta-strong text-text-primary">
                {offer.distanceKm !== undefined ? (
                  <span className="flex items-center gap-space-4">
                    <Icon name="location-pin/outline" size="sm" />
                    {formatDistance(offer.distanceKm)}
                  </span>
                ) : null}
                {offer.daysLeft !== undefined ? (
                  <span className="flex items-center gap-space-4">
                    <Icon name="alarm" size="sm" />
                    {formatDaysLeft(offer.daysLeft)}
                  </span>
                ) : null}
              </p>
            ) : null}
            <p className={`cdx-type-body-small text-text-primary ${hasMeta ? 'line-clamp-1' : 'line-clamp-2'}`}>{offer.teaser}</p>
          </div>

          <div className="relative z-10 flex shrink-0 items-center justify-end gap-space-8">
            <IconButton
              variant="secondary"
              size={size}
              label={bookmarked ? `${offer.brand} von der Merkliste entfernen` : `${offer.brand} merken`}
              aria-pressed={bookmarked}
              icon={<Icon name={bookmarked ? 'bookmark/filled' : 'bookmark/outline'} size={size} />}
              onClick={() => toggleBookmark(offer.id)}
            />
            <Button asChild size={size} iconRight={<Icon name="arrow-right" size={size} />}>
              <a href={hashHref(paths.offer(offer.id))} aria-label={`Zum Angebot von ${offer.brand}`}>
                Zum Angebot
              </a>
            </Button>
          </div>
        </div>
        {offer.discount ? (
          <span className="absolute -right-[4px] -top-[4px] z-[2]">
            <DiscountBadge discount={offer.discount} size="sm" border="canvas" />
          </span>
        ) : null}
      </div>
    </article>
  );
}

/**
 * Listenansicht: Abschnitte mit Titel `heading/h2`, darunter die Angebote als weiße Karten (ohne Rahmen und
 * Trennlinien, Abstand 12). Hinter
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
              <h2 id={headingId} tabIndex={-1} className="outline-none cdx-type-heading-h3 text-text-primary">
                {section.title}
              </h2>
            ) : null}
            <ul className={`flex flex-col gap-space-12 ${section.title ? 'mt-space-12' : ''}`}>
              {section.offers.map((offer) => {
                const teaser = adSlots.listTeasers[offer.id];
                return (
                  <Fragment key={offer.id}>
                    <li>
                      <OfferListRow offer={offer} headingLevel={section.title ? 3 : 2} />
                    </li>
                    {teaser ? (
                      <li>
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
