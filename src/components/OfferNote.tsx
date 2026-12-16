import { Icon } from '@cb/ui';
import type { OfferContact } from '../data/offers';
import { useToast } from '../state/toast';

const linkClass = 'cdx-type-label-strong text-text-primary underline underline-offset-2 hover:no-underline';

/**
 * Hinweis zum Angebot, direkt unter den Kaufoptionen (im selben Abschnitt, ohne Trennlinie): graue Fläche mit
 * Headset-Icon (ohne Kreis), der Headline „Serviceinformationen", einem Satz mit Link zum Kundenservice des Anbieters und – wenn hinterlegt – der E-Mail-Adresse und/oder
 * Telefonnummer des Anbieters. Die E-Mail-Adresse öffnet das E-Mail-Programm (`mailto:`), die Nummer die Telefon-App.
 */
export function OfferNote({ subject, contact, wide = false }: { subject: string; contact?: OfferContact | undefined; wide?: boolean }) {
  const toast = useToast();
  return (
    // Die Fläche läuft von Rand zu Rand der Seitenleiste (negativer Außenabstand = deren Innenabstand), ohne Radius. `wide`: in der Seitenleiste der Angebotsdetailseite steht der Hinweis als abgerundete Box innerhalb des Innenabstands.
    <div role="note" className={`cb-offer-note flex items-start gap-space-12 bg-neutral-100 ${wide ? 'rounded-24 p-space-16' : '-mx-space-16 px-space-16 py-space-16'}`}>
      <Icon name="headset" size="lg" className="shrink-0 text-text-primary" />
      <span className="flex min-w-0 flex-col gap-space-8">
        {/* Headline wie „Merkliste" darunter; ihre Zeile ist so hoch wie das Icon (24) und steht oben bündig mit ihm. */}
        <strong className="flex min-h-[24px] items-center cdx-type-heading-h4 text-text-primary">Serviceinformationen</strong>
        {/* Text dicht an der Headline (2 statt 8), wie bei „Merkliste" darunter. */}
        <span className="-mt-[6px] cdx-type-body-small text-text-primary">
          Bei Fragen zu diesem Angebot steht Ihnen das Team von {subject} gerne über den{' '}
          <button
            type="button"
            className="m-0 cursor-pointer border-0 bg-transparent p-space-0 font-[inherit] text-inherit underline underline-offset-2 hover:no-underline"
            onClick={() =>
              toast({
                variant: 'info',
                description: `Der Kundenservice von ${subject} öffnet sich im Portal in einem neuen Tab. In dieser Vorschau werden keine externen Seiten geöffnet.`,
              })
            }
          >
            Kundenservice
          </button>{' '}
          zur Verfügung.
        </span>
        {contact?.email ? (
          <a
            href={`mailto:${contact.email}?subject=${encodeURIComponent(`Frage zum Angebot von ${subject}`)}`}
            className={`${linkClass} break-all`}
          >
            {contact.email}
          </a>
        ) : null}
        {contact?.phone ? (
          <a href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`} className={linkClass}>
            {contact.phone}
          </a>
        ) : null}
      </span>
    </div>
  );
}
