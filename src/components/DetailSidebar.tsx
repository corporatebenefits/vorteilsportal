import { createPortal } from 'react-dom';
import { DiscountBadge, OfferSpecial, Rating, Sidenav, SidebarBookmark } from '@cb/ui';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Offer } from '../data/offers';
import { usePortalState } from '../state/portal';
import { OfferCodes } from './OfferCodes';
import { RiderWithDuration, SPECIAL_LABELS } from './OfferCards';
import { formatDaysLeftShort } from '../lib/format';

/**
 * Bewertung im Footer-Slot der Sidenav, aufgebaut wie `sidebar/bewertung` (Frage zentriert, darunter die
 * Sterne) – mit `Rating` in Größe L (Sterne 32 statt 24). Der Wert bleibt im Browser gespeichert.
 */
export function OfferBewertung({ offer }: { offer: Offer }) {
  const { ratings, rate } = usePortalState();
  return (
    <section aria-label="Angebot bewerten" className="flex flex-col items-center gap-space-12 pt-space-12">
      {/* Überschrift im Stil der Abschnitte der Seitenleiste („Online bis zu …", „Merkliste"). */}
      <h3 className="m-0 cdx-type-heading-h4 text-center text-text-primary">
        {/* Immer zweizeilig: fester Umbruch nach „Sie". */}
        Wie bewerten Sie
        <br />
        unser Angebot von {offer.brand}?
      </h3>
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
  // Discount-Badge oben rechts an der Karte der Seitennavigation: bündig am rechten Rand, zur Hälfte über der Oberkante
  // (im Anschnitt, wie am Fullsize-Banner). Es hängt an der Seitennavigation selbst und läuft so mit, wenn sie beim
  // Scrollen im Fenster stehen bleibt. Die Oberkante der Karte liegt unter dem Reiter (Offer Special), wenn es einen gibt.
  const [cardTop, setCardTop] = useState<{ root: HTMLElement; top: number } | null>(null);
  const showBadge = Boolean(offer.discount);
  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame || !showBadge) return;
    const measure = () => {
      const root = frame.querySelector<HTMLElement>('.cb-detail-sidenav');
      const card = root?.querySelector<HTMLElement>(':scope > div:nth-last-of-type(2)');
      if (!root || !card) return setCardTop(null);
      setCardTop({ root, top: Math.round(card.getBoundingClientRect().top - root.getBoundingClientRect().top) });
    };
    measure();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    observer?.observe(frame);
    return () => observer?.disconnect();
  }, [showBadge, offer.id]);
  return (
    <div ref={frameRef} className="relative lg:min-h-full" style={frameHeight ? { height: frameHeight, minHeight: 0 } : undefined}>
      {showBadge && cardTop
        ? createPortal(
            <span className="pointer-events-none absolute right-space-0 z-20 origin-right -translate-y-1/2 scale-[1.125] max-lg:right-space-16 md:max-lg:right-space-32" style={{ top: cardTop.top }}>
              <DiscountBadge discount={offer.discount ?? ''} size="lg" border="canvas" />
            </span>,
            cardTop.root,
          )
        : null}
      <Sidenav
        // `PageLayout` liefert bereits das `aside`-Landmark; ein zweites darin wäre verschachtelt (axe).
        role="region"
        // Den Schatten setzt das Portal selbst an der Karte (siehe `className`); der Standardschatten der Bibliothek
        // (seit 0.7 `raised`) läge zusätzlich am ganzen Block und stünde oben rechts neben dem Reiter über.
        elevation="none"
        aria-label="Angebot nutzen"
        // Ohne den 1-px-Rahmen der Bibliothek.
        // Die Karte wirft einen Schatten nach unten auf die Bewertungsfläche – sie liegt sichtbar darüber.
        // Desktop: Die Seitenleiste bleibt beim Scrollen oben im Fenster stehen (die Kopfzeile scrollt weg) – auf Höhe der Inhalte unter den Sprungmarken.
        // Smartphone und Tablet (unter 1100): Die Seitennavigation läuft von Rand zu Rand des Viewports; Reiter und Rundungen der Karte bleiben –
        // nur oben rechts schließt die Karte eckig am Viewport-Rand ab.
        // Mehr Luft: Karte und Bewertungsfläche mit 24 Innenabstand (Bibliothek 16), der Reiter-Text steht bündig darüber.
        // Reiter-Zeile nur so breit wie der Reiter: Sonst zeigt sich der Schatten, den die Karte auf den Reiter wirft
        // (Bibliothek 0.7.1), als grauer Streifen über die ganze Kartenbreite bis oben rechts.
        className={`cb-detail-sidenav relative ${offer.special ? '' : 'mt-[32px]'} [&>div:nth-last-of-type(2)]:!p-space-24 [&>div:last-of-type]:!px-space-24 [&>div:last-of-type]:!pb-space-32 [&>div.overflow-hidden>span:first-child]:!px-space-24 [&>div.overflow-hidden>span:first-child]:!pb-[38px] [&>div.overflow-hidden]:w-fit w-full md:w-full lg:sticky lg:top-[24px] lg:w-[340px] lg:self-start [&>div]:!border-0 [&_hr]:hidden [&>div:nth-last-of-type(2)]:shadow-[0_8px_16px_-4px_rgba(0,0,0,0.22)] max-lg:[&>div:nth-last-of-type(2)]:shadow-[0_0_20px_-2px_rgba(0,0,0,0.22)] max-lg:-mx-space-16 max-lg:!w-[calc(100%+32px)] md:max-lg:-mx-space-32 md:max-lg:!w-[calc(100%+64px)] max-lg:!max-w-none max-lg:[&>div:nth-last-of-type(2)]:!rounded-24 max-lg:[&>div:nth-last-of-type(2)]:!rounded-tr-none max-lg:[&>div:last-of-type]:!rounded-b-24 [&>div:last-of-type]:!bg-bg-surface`}
        {...(offer.special ? { offerSpecial: <OfferSpecial className="cb-light" type={offer.special.type} {...(offer.special.type === "neu" ? { level: "low" as const } : {})}>{offer.daysLeft !== undefined ? <RiderWithDuration label={offer.special.label ?? SPECIAL_LABELS[offer.special.type] ?? ''} duration={formatDaysLeftShort(offer.daysLeft)} /> : offer.special.label}</OfferSpecial> } : {})}
        footer={<OfferBewertung offer={offer} />}
      >
        <OfferCodes offer={offer} />
        {/* Mehr Luft zwischen den Abschnitten: Merkliste mit 16 zusätzlichem Abstand zu den Serviceinformationen. */}
        <SidebarBookmark className="mt-space-16" bookmarked={isBookmarked(offer.id)} onToggle={() => toggleBookmark(offer.id)} />
      </Sidenav>
    </div>
  );
}
