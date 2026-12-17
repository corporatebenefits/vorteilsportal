import { Icon } from '@cb/ui';
import type { OfferContact } from '../data/offers';
import { useToast } from '../state/toast';

const linkClass = 'cdx-type-label-strong text-text-primary underline underline-offset-2 hover:no-underline';

/**
 * Hinweis zum Angebot, direkt unter den Kaufoptionen: Headline „Serviceinformationen", ein Satz mit Link zum Kundenservice
 * des Anbieters und – wenn hinterlegt – die E-Mail-Adresse und/oder Telefonnummer des Anbieters. Auf der Angebotsdetailseite
 * (`wide`) im Stil des Abschnitts „Merkliste“, in Experiences als graue Fläche mit Headset-Icon. Die E-Mail-Adresse öffnet das E-Mail-Programm (`mailto:`), die Nummer die Telefon-App.
 */
export function OfferNote({ subject, contact, wide = false }: { subject: string; contact?: OfferContact | undefined; wide?: boolean }) {
  const toast = useToast();
  const text = (
    <>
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
    </>
  );
  // Kontaktlinks nie größer als der Text, in dem sie stehen: auf der Detailseite (`wide`) wie der Fließtext `body/small`.
  const kontaktClass = wide
    ? 'cdx-type-body-small text-text-primary underline underline-offset-2 hover:no-underline'
    : linkClass;
  const kontakt = (
    <>
      {contact?.email ? (
        <a
          href={`mailto:${contact.email}?subject=${encodeURIComponent(`Frage zum Angebot von ${subject}`)}`}
          className={`${kontaktClass} break-all`}
        >
          {contact.email}
        </a>
      ) : null}
      {contact?.phone ? (
        <a href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`} className={kontaktClass}>
          {contact.phone}
        </a>
      ) : null}
    </>
  );
  if (wide) {
    // Angebotsdetailseite: zurückhaltend wie der Abschnitt „Merkliste“ darunter (`SidebarBookmark`) – ohne Fläche und
    // ohne Icon, Headline `heading/h4`, Text `body/small` in `text/secondary` dicht darunter.
    return (
      <section aria-label="Serviceinformationen" className="mt-space-16 flex w-full flex-col gap-space-12">
        <h3 className="m-0 cdx-type-heading-h4 text-text-primary">Serviceinformationen</h3>
        <p className="m-0 -mt-space-8 cdx-type-body-small text-text-secondary">{text}</p>
        {contact?.email || contact?.phone ? <span className="-mt-space-8 flex flex-col gap-space-4">{kontakt}</span> : null}
      </section>
    );
  }
  return (
    // Die Fläche läuft von Rand zu Rand der Seitenleiste (negativer Außenabstand = deren Innenabstand), ohne Radius.
    <div role="note" className="cb-offer-note -mx-space-16 flex items-start gap-space-12 bg-neutral-100 px-space-16 py-space-16">
      <Icon name="headset" size="lg" className="shrink-0 text-text-primary" />
      <span className="flex min-w-0 flex-col gap-space-8">
        <strong className="flex min-h-[24px] items-center cdx-type-heading-h4 text-text-primary">Serviceinformationen</strong>
        <span className="-mt-[6px] cdx-type-body-small text-text-primary">{text}</span>
        {kontakt}
      </span>
    </div>
  );
}
