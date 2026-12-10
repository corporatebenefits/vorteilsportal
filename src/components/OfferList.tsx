import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { Button, DiscountBadge, Icon, IconButton, ListTeaser, OfferSpecial } from '@cb/ui';
import type { Offer, OfferSection } from '../data/offers';
import { adSlots } from '../data/portal';
import { formatDaysLeft, formatDistance } from '../lib/format';
import { hashHref, paths } from '../lib/paths';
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
  /** Angebotsdetailseite: ab 760 breiter (200 statt 140) und entsprechend höher, mit größerem Discount-Badge. */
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
          <OfferSpecial type={offer.special.type} {...(offer.special.type === "neu" ? { level: "medium" as const } : {})}>{offer.special.label}</OfferSpecial>
        </div>
      ) : null}
      <div className={`relative ${fill ? 'aspect-square' : ''}`}>
        <div
          className={`flex items-center justify-center overflow-hidden rounded-16 bg-bg-surface ${
            fill ? 'absolute inset-0' : `h-[96px] px-space-12 pb-space-16 pt-space-12 ${large ? 'sm:h-[148px] sm:px-space-16' : 'sm:h-[104px]'}`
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
          <span className="absolute bottom-space-0 right-space-0 translate-y-1/2">
            <DiscountBadge discount={offer.discount} size={large ? "lg" : "sm"} border={badgeBorder} />
          </span>
        ) : null}
      </div>
    </div>
  );
}

/**
 * Listenzeile eines Angebots (Kategorie- und Suchseiten, Merkliste): Bild mit Discount-Badge · Titel
 * `heading/h3` in 18/22 (Abweichung: zwischen h3 = 16 und h2 = 24 gibt es keine Stufe), Meta `label/strong`
 * mit Icon 20, Text `body/medium` · Merken (Secondary-Icon-Button) links neben
 * dem Primary-CTA. Die Oberkante des Bilds liegt auf Höhe der Überschrift; ein Reiter sitzt auf der Karte. Merken
 * und CTA stehen rechts unter dem Text, der so die ganze Zeilenbreite nutzt. Für die Zeile gibt es in @cb/ui noch keine Komponente — sie ist aus
 * Tokens und Bibliotheks-Bausteinen gebaut.
 */
export function OfferListRow({ offer, headingLevel = 3 }: { offer: Offer; headingLevel?: 2 | 3 }) {
  const { isBookmarked, toggleBookmark } = usePortalState();
  const bookmarked = isBookmarked(offer.id);
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  const hasMeta = offer.daysLeft !== undefined || offer.distanceKm !== undefined;

  // Karte: weiße Fläche mit Radius, ohne Rahmen – nur um Bild, Text, Meta, Discount und Buttons. Ein Offer-Special
  // sitzt als Reiter auf der Karte: Er ragt 29 px über ihre Oberkante und liegt dahinter (Überlappung 27), wie bei
  // den Bannern.
  return (
    <article className="cb-list-card relative flex flex-col">
      {offer.special ? (
        <div className="relative z-0 -mb-[27px] self-start">
          <OfferSpecial type={offer.special.type} {...(offer.special.type === "neu" ? { level: "medium" as const } : {})}>{offer.special.label}</OfferSpecial>
        </div>
      ) : null}
      <div className="cb-list-card__surface relative z-[1] flex items-stretch gap-space-12 h-[164px] rounded-24 bg-bg-surface p-space-16 sm:h-[172px] sm:gap-space-16">
      <OfferThumb offer={offer} rider={false} badgeBorder="white" fill />
      {/* Die Zeile endet unten immer bündig: Das Bild samt überstehendem Badge (16 px) und die Buttons schließen auf
          einer Linie ab (Buttons am Fuß der Textspalte), so ist der Abstand zur Trennlinie in jeder Zeile gleich. */}
      <div className="flex min-w-0 flex-1 flex-col gap-space-8">
        <div className="flex min-w-0 flex-col gap-space-4">
          {/* Discount oben rechts in der Ecke der Karte: Abstand oben und rechts = Innenabstand der Karte (16), wie
              „Zum Angebot" nach rechts und unten. */}
          <div className="flex items-start gap-space-8">
            <Heading className="line-clamp-2 min-w-0 flex-1 cdx-type-heading-h3 !text-[18px] !leading-[22px] text-text-primary sm:line-clamp-1">
              <Link
                to={paths.offer(offer.id)}
                className="text-inherit no-underline before:absolute before:inset-0 before:content-[''] hover:underline"
              >
                {offer.title}
              </Link>
            </Heading>
            {offer.discount ? (
              <span className="shrink-0">
                <DiscountBadge discount={offer.discount} size="sm" border="white" />
              </span>
            ) : null}
          </div>
          {hasMeta ? (
            <p className="flex flex-wrap items-center gap-x-space-12 gap-y-space-4 cdx-type-label-strong text-text-primary">
              {offer.daysLeft !== undefined ? (
                <span className="flex items-center gap-space-4">
                  <Icon name="alarm" size="md" />
                  {formatDaysLeft(offer.daysLeft)}
                </span>
              ) : null}
              {offer.distanceKm !== undefined ? (
                <span className="flex items-center gap-space-4">
                  <Icon name="location-pin/outline" size="md" />
                  {formatDistance(offer.distanceKm)}
                </span>
              ) : null}
            </p>
          ) : null}
          <p className="line-clamp-1 cdx-type-body-medium text-text-primary sm:line-clamp-2">{offer.teaser}</p>
        </div>

        {/* Merken als Secondary-Icon-Button (Outline) links neben dem CTA, gleiche Höhe – wie bei den Bannern. */}
        <div className="relative z-10 mt-auto flex shrink-0 items-center gap-space-8 self-end">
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
              <h2 id={headingId} className="cdx-type-heading-h2 w-fit border-0 border-b-[5px] border-solid border-text-primary pb-space-4 text-text-primary">
                {section.title}
              </h2>
            ) : null}
            <ul className={`flex flex-col gap-space-12 ${section.title ? 'mt-space-16' : ''}`}>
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
