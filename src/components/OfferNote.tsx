import { Icon } from '@cb/ui';

/**
 * Hinweis zum Angebot, direkt unter den Kaufoptionen (im selben Abschnitt, ohne Trennlinie): graue Fläche mit
 * Headset-Icon (ohne Kreis) und einer Überschrift, die sagt, worauf sich der Hinweis bezieht.
 */
export function OfferNote({ subject }: { subject: string }) {
  return (
    <div role="note" className="flex items-start gap-space-12 rounded-16 bg-neutral-100 p-space-12">
      <Icon name="headset" size="lg" className="mt-[2px] shrink-0 text-text-primary" />
      <span className="flex min-w-0 flex-col gap-space-4">
        <span className="cdx-type-label-strong text-text-primary">Fragen zum Angebot von {subject}?</span>
        <span className="cdx-type-body-small text-text-primary">
          Zu Bestellung, Lieferung oder Einlösung des Codes hilft Ihnen das Team von {subject} direkt weiter.
        </span>
      </span>
    </div>
  );
}
