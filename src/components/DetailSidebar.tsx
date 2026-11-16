import { OfferSpecial, Rating, Sidenav, SidebarBookmark, SidebarHinweis } from '@cb/ui';
import type { Offer } from '../data/offers';
import { usePortalState } from '../state/portal';
import { OfferCodes } from './OfferCodes';

/** Hinweis-Baustein (`sidebar/hinweis`) — Text je Anbieter. */
export function OfferHinweis({ offer }: { offer: Offer }) {
  return (
    <SidebarHinweis
      title="Hinweis"
      text={`Bei Rückfragen zum Angebot steht Ihnen das Team von ${offer.brand} gerne zur Verfügung.`}
    />
  );
}

/**
 * Bewertung im Footer-Slot der Sidenav, aufgebaut wie `sidebar/bewertung` (Frage zentriert, darunter die
 * Sterne) – mit `Rating` in Größe L (Sterne 32 statt 24). Der Wert bleibt im Browser gespeichert.
 */
export function OfferBewertung({ offer }: { offer: Offer }) {
  const { ratings, rate } = usePortalState();
  return (
    <section aria-label="Angebot bewerten" className="flex flex-col items-center gap-space-12">
      <p className="cdx-type-body-small text-center text-text-secondary">Wie bewerten Sie unser Angebot von {offer.brand}?</p>
      <Rating
        size="lg"
        aria-label={`Angebot von ${offer.brand} bewerten`}
        value={ratings[offer.id] ?? 0}
        onValueChange={(value) => rate(offer.id, value)}
      />
    </section>
  );
}

/**
 * Sidenav der Angebotsdetailseite (Seitentyp `vorteilsportal-angebot`, Regelwerk §4.17):
 * Kaufoptionen · Hinweis · Merkliste, Bewertung im Footer-Slot. Ein Offer-Special-Reiter sitzt
 * über der Karte, wenn das Angebot einen hat.
 */
export function DetailSidebar({ offer }: { offer: Offer }) {
  const { isBookmarked, toggleBookmark } = usePortalState();
  return (
    <Sidenav
      // `PageLayout` liefert bereits das `aside`-Landmark; ein zweites darin wäre verschachtelt (axe).
      role="region"
      aria-label="Angebot nutzen"
      // Ohne den 1-px-Rahmen der Bibliothek.
      // Die Karte wirft einen Schatten nach unten auf die Bewertungsfläche – sie liegt sichtbar darüber.
      // Desktop: Die Seitenleiste bleibt beim Scrollen unter Kopf- und Kategorie-Zeile im Fenster stehen.
      className="w-full md:w-full lg:sticky lg:top-[148px] lg:w-[340px] lg:self-start [&>div]:!border-0 [&>div:nth-last-of-type(2)]:shadow-[0_8px_16px_-4px_rgba(0,0,0,0.22)]"
      {...(offer.special ? { offerSpecial: <OfferSpecial type={offer.special.type}>{offer.special.label}</OfferSpecial> } : {})}
      footer={<OfferBewertung offer={offer} />}
    >
      <OfferCodes offer={offer} />
      <OfferHinweis offer={offer} />
      <SidebarBookmark bookmarked={isBookmarked(offer.id)} onToggle={() => toggleBookmark(offer.id)} />
    </Sidenav>
  );
}
