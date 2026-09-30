import { OfferSpecial, Sidebar, SidebarBewertung, SidebarBookmark, SidebarHinweis } from '@cb/ui';
import type { Offer } from '../data/offers';
import { hashHref, paths } from '../lib/paths';
import { usePortalState } from '../state/portal';
import { OfferCodes } from './OfferCodes';

/** Hinweis-Baustein (`sidebar/hinweis`) — Text je Anbieter. */
export function OfferHinweis({ offer }: { offer: Offer }) {
  return (
    <SidebarHinweis
      title="Hinweis zur Nutzung"
      text={`Bei Fragen zu Bestellung, Lieferung oder Umtausch hilft Ihnen das Team von ${offer.brand} über die Kundenservice-Seite weiter.`}
      link={{ label: 'Zum Kundenservice', href: hashHref(paths.info('kundenservice')) }}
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
 * Sidebar der Angebotsdetailseite (Figma `sidebar`, Konfiguration „Angebotsdetail Vorteilsportal"):
 * Kaufoptionen · Hinweis · Merkliste, Bewertung im Footer-Slot. Ein Offer-Special-Reiter sitzt
 * über der Karte, wenn das Angebot einen hat.
 */
export function DetailSidebar({ offer }: { offer: Offer }) {
  const { isBookmarked, toggleBookmark } = usePortalState();
  return (
    <Sidebar
      aria-label="Angebot nutzen"
      className="lg:sticky lg:top-space-24"
      offerSpecial={
        offer.special ? <OfferSpecial type={offer.special.type}>{offer.special.label}</OfferSpecial> : undefined
      }
      footer={<OfferBewertung offer={offer} />}
    >
      <OfferCodes offer={offer} />
      <OfferHinweis offer={offer} />
      <SidebarBookmark bookmarked={isBookmarked(offer.id)} onToggle={() => toggleBookmark(offer.id)} />
    </Sidebar>
  );
}
