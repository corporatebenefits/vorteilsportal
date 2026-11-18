import { Icon } from '@cb/ui';

/**
 * Hinweis zum Angebot, direkt unter den Kaufoptionen (im selben Abschnitt, ohne Trennlinie): Fläche in hellem Light Sky (hebt sich vom grauen Seitenhintergrund ab) mit
 * Headset-Icon (ohne Kreis) und einer Überschrift, die sagt, worauf sich der Hinweis bezieht.
 */
export function OfferNote({ subject }: { subject: string }) {
  return (
    // Die Fläche läuft von Rand zu Rand der Seitenleiste (negativer Außenabstand = deren Innenabstand), ohne Radius.
    <div role="note" className="-mx-space-16 flex items-start gap-space-12 bg-brand-light-sky-100 px-space-16 py-space-16">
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
