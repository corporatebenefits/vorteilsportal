import { OfferSpecial, Sidenav, SidebarBewertung, SidebarBookmark, SidebarHinweis } from '@cb/ui';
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

/** Bewertung (`sidebar/bewertung`) — Wert bleibt im Browser gespeichert. */
export function OfferBewertung({ offer }: { offer: Offer }) {
  const { ratings, rate } = usePortalState();
  return (
    <SidebarBewertung
      question={`Wie bewerten Sie unser Angebot von ${offer.brand}?`}
      ratingLabel={`Angebot von ${offer.brand} bewerten`}
      value={ratings[offer.id] ?? 0}
      onValueChange={(value) => rate(offer.id, value)}
    />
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
      className="w-full md:w-full lg:w-[340px] [&>div]:!border-0"
      {...(offer.special ? { offerSpecial: <OfferSpecial type={offer.special.type}>{offer.special.label}</OfferSpecial> } : {})}
      footer={<OfferBewertung offer={offer} />}
    >
      <OfferCodes offer={offer} />
      <OfferHinweis offer={offer} />
      <SidebarBookmark bookmarked={isBookmarked(offer.id)} onToggle={() => toggleBookmark(offer.id)} />
    </Sidenav>
  );
}
