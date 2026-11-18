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
        aria-label="Angebot nutzen"
        // Ohne den 1-px-Rahmen der Bibliothek.
        // Die Karte wirft einen Schatten nach unten auf die Bewertungsfläche – sie liegt sichtbar darüber.
        // Desktop: Die Seitenleiste bleibt beim Scrollen unter Kopf- und Kategorie-Zeile im Fenster stehen.
        // Smartphone: Die Seitennavigation läuft von Rand zu Rand des Viewports; Reiter und Rundungen der Karte bleiben –
        // nur oben rechts schließt die Karte eckig am Viewport-Rand ab.
        className="w-full md:w-full lg:sticky lg:top-[148px] lg:w-[340px] lg:self-start [&>div]:!border-0 [&_hr]:hidden [&>div:nth-last-of-type(2)]:shadow-[0_8px_16px_-4px_rgba(0,0,0,0.22)] max-sm:[&>div:nth-last-of-type(2)]:shadow-[0_0_20px_-2px_rgba(0,0,0,0.22)] max-sm:-mx-space-16 max-sm:!w-[calc(100%+32px)] max-sm:!max-w-none max-sm:[&>div:nth-last-of-type(2)]:!rounded-24 max-sm:[&>div:nth-last-of-type(2)]:!rounded-tr-none max-sm:[&>div:last-of-type]:!rounded-b-24 [&>div:last-of-type]:!bg-bg-surface"
        {...(offer.special ? { offerSpecial: <OfferSpecial type={offer.special.type} {...(offer.special.type === "neu" ? { level: "medium" as const } : {})}>{offer.special.label}</OfferSpecial> } : {})}
        footer={<OfferBewertung offer={offer} />}
      >
        <OfferCodes offer={offer} />
        <SidebarBookmark bookmarked={isBookmarked(offer.id)} onToggle={() => toggleBookmark(offer.id)} />
      </Sidenav>
    </div>
  );
}
