import { OfferSpecial, Rating, Sidenav, SidebarBookmark } from '@cb/ui';
import { useEffect, useRef, useState } from 'react';
import type { Offer } from '../data/offers';
import { usePortalState } from '../state/portal';
import { OfferCodes } from './OfferCodes';

/**
 * Bewertung im Footer-Slot der Sidenav, aufgebaut wie `sidebar/bewertung` (Frage zentriert, darunter die
 * Sterne) – mit `Rating` in Größe L (Sterne 32 statt 24). Der Wert bleibt im Browser gespeichert.
 */
export function OfferBewertung({ offer }: { offer: Offer }) {
  const { ratings, rate } = usePortalState();
  return (
    <section aria-label="Angebot bewerten" className="flex flex-col items-center gap-space-12 pt-space-12">
      {/* Überschrift im Stil der Abschnitte der Seitenleiste („Online bis zu …", „Merkliste"). */}
      <h3 className="m-0 cdx-type-heading-h4 text-center text-text-primary">Wie bewerten Sie unser Angebot von {offer.brand}?</h3>
      <Rating
        size="lg"
        // Sterne um 30 % vergrößert (die Glyphe füllt nur etwa zwei Drittel des Icons): Die Klickflächen der Bibliothek (44)
        // stoßen aneinander – mit der größeren Glyphe rücken die Sterne sichtbar enger zusammen.
        className="[&_svg]:scale-[1.3]"
        aria-label={`Angebot von ${offer.brand} bewerten`}
        value={ratings[offer.id] ?? 0}
        onValueChange={(value) => rate(offer.id, value)}
      />
    </section>
  );
}

/**
 * Sidenav der Angebotsdetailseite (Seitentyp `vorteilsportal-angebot`, Regelwerk §4.17):
 * Kaufoptionen mit Hinweis zum Angebot · Merkliste (ohne Trennlinien dazwischen), Bewertung im Footer-Slot. Ein Offer-Special-Reiter sitzt
 * über der Karte, wenn das Angebot einen hat.
 */
export function DetailSidebar({ offer }: { offer: Offer }) {
  const { isBookmarked, toggleBookmark } = usePortalState();
  // Die Seitenleiste läuft beim Scrollen mit – aber nur bis zum Ende der „Häufigen Fragen" (`#fragen`), nicht in
  // den Bereich darunter („Das könnte Ihnen auch gefallen"). Dafür ist der Rahmen, in dem sie andockt, genau so hoch.
  const frameRef = useRef<HTMLDivElement>(null);
  const [frameHeight, setFrameHeight] = useState<number | undefined>(undefined);
  useEffect(() => {
    const frame = frameRef.current;
    const end = document.getElementById('fragen');
    if (!frame || !end) return;
    const measure = () => {
      const height = end.getBoundingClientRect().bottom - frame.getBoundingClientRect().top;
      // Nur am Desktop (ab 1100 px) dockt die Leiste an; darunter steht sie im Inhalt und braucht keinen Rahmen.
      const desktop = window.matchMedia('(min-width: 1100px)').matches;
      setFrameHeight(desktop && height > 0 ? Math.round(height) : undefined);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    if (end.parentElement) observer.observe(end.parentElement);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [offer.id]);
  return (
    <div ref={frameRef} className="lg:min-h-full" style={frameHeight ? { height: frameHeight, minHeight: 0 } : undefined}>
      <Sidenav
        // `PageLayout` liefert bereits das `aside`-Landmark; ein zweites darin wäre verschachtelt (axe).
        role="region"
        // Den Schatten setzt das Portal selbst an der Karte (siehe `className`); der Standardschatten der Bibliothek
        // (seit 0.7 `raised`) läge zusätzlich am ganzen Block und stünde oben rechts neben dem Reiter über.
        elevation="none"
        aria-label="Angebot nutzen"
        // Ohne den 1-px-Rahmen der Bibliothek.
        // Die Karte wirft einen Schatten nach unten auf die Bewertungsfläche – sie liegt sichtbar darüber.
        // Desktop: Die Seitenleiste bleibt beim Scrollen unter Kopf- und Kategorie-Zeile im Fenster stehen.
        // Smartphone: Die Seitennavigation läuft von Rand zu Rand des Viewports; Reiter und Rundungen der Karte bleiben –
        // nur oben rechts schließt die Karte eckig am Viewport-Rand ab.
        // Reiter-Zeile nur so breit wie der Reiter: Sonst zeigt sich der Schatten, den die Karte auf den Reiter wirft
        // (Bibliothek 0.7.1), als grauer Streifen über die ganze Kartenbreite bis oben rechts.
        className="[&>div.overflow-hidden]:w-fit w-full md:w-full lg:sticky lg:top-[148px] lg:w-[340px] lg:self-start [&>div]:!border-0 [&_hr]:hidden [&>div:nth-last-of-type(2)]:shadow-[0_8px_16px_-4px_rgba(0,0,0,0.22)] max-sm:[&>div:nth-last-of-type(2)]:shadow-[0_0_20px_-2px_rgba(0,0,0,0.22)] max-sm:-mx-space-16 max-sm:!w-[calc(100%+32px)] max-sm:!max-w-none max-sm:[&>div:nth-last-of-type(2)]:!rounded-24 max-sm:[&>div:nth-last-of-type(2)]:!rounded-tr-none max-sm:[&>div:last-of-type]:!rounded-b-24 [&>div:last-of-type]:!bg-bg-surface"
        {...(offer.special ? { offerSpecial: <OfferSpecial type={offer.special.type} {...(offer.special.type === "neu" ? { level: "medium" as const } : {})}>{offer.special.label}</OfferSpecial> } : {})}
        footer={<OfferBewertung offer={offer} />}
      >
        {/* Marke über „Angebot nutzen": Logo und Name – die Karte bleibt beim Scrollen stehen, so ist immer klar,
            um wessen Angebot es geht. Kein eigener Abschnitt: rückt dicht an die Überschrift darunter. */}
        <div className="-mb-space-8 flex items-center gap-space-12">
          {offer.logo ? (
            <span className="flex h-[48px] w-[72px] shrink-0 items-center justify-center rounded-12 border border-solid border-border-subtle bg-bg-surface p-space-4">
              <img src={offer.logo} alt="" className="max-h-full max-w-full object-contain" />
            </span>
          ) : null}
          <span className="min-w-0 cdx-type-heading-h3 text-text-primary">{offer.title}</span>
        </div>
        <OfferCodes offer={offer} />
        <SidebarBookmark bookmarked={isBookmarked(offer.id)} onToggle={() => toggleBookmark(offer.id)} />
      </Sidenav>
    </div>
  );
}
