import { Kaufoption, SidenavSection, type KaufoptionProps } from '@cb/ui';
import type { Offer } from '../data/offers';
import { usePortalState } from '../state/portal';
import { useToast } from '../state/toast';
import { copyText } from '../lib/clipboard';
import { OfferNote } from './OfferNote';

/**
 * Kaufoptionen eines Angebots (je Option ein `.sidebar/kaufoption`, Layout Compact) in der Sidenav. Ablauf nach Regelwerk §4.17: „Generieren"
 * zeigt den Code an derselben Stelle (und kopiert ihn), „kopieren" kopiert erneut, „Zum Shop" führt
 * zum Anbieter. Pro Option nur eine Generierung — der Status bleibt gespeichert. Unter jedem Namen steht ein
 * kurzer erklärender Satz, vor und nach dem Generieren.
 */
export function OfferCodes({ offer, className }: { offer: Offer; className?: string }) {
  const { codes, markCodeGenerated, codeFor } = usePortalState();
  const toast = useToast();

  const options: KaufoptionProps[] = offer.options.map((option, index) => {
    const key = `${offer.id}:${index}`;
    const code = codeFor(key, option.code);
    return {
      name: option.name,
      description: option.description,
      code,
      // Bezeichnung überall „Gutscheincode“ (Bibliothek: „Rabattcode“).
      codeLabel: 'Gutscheincode',
      status: codes[key] ? 'generated' : 'default',
      onStatusChange: () => markCodeGenerated(key),
      // „Code generieren" erzeugt den Code und kopiert ihn sofort in die Zwischenablage.
      onGenerate: () => {
        void copyText(code).then((copied) =>
          toast({
            variant: 'success',
            title: copied ? 'Gutscheincode generiert und kopiert' : 'Gutscheincode generiert',
            description: copied ? `${code} liegt in Ihrer Zwischenablage – gültig für ${offer.brand}.` : `${code} – gültig für ${offer.brand}.`,
          }),
        );
      },
      onCopy: () => toast({ variant: 'success', description: 'Gutscheincode in die Zwischenablage kopiert.' }),
      onShop: () =>
        toast({
          variant: 'info',
          description: `Der Onlineshop von ${offer.brand} öffnet sich im Portal in einem neuen Tab. In dieser Vorschau werden keine externen Seiten geöffnet.`,
        }),
    };
  });

  return (
    <SidenavSection
      title="Angebot nutzen"
      // Die Abschnittsüberschrift ist nicht sichtbar (nur für Screenreader): Die Karte beginnt mit der ersten Kaufoption.
      className={`[&>h3]:sr-only ${className ?? ''}`}
    >
      <div className="flex flex-col gap-space-24">
        {options.map((option) => (
          // Name und erklärender Satz stehen hier selbst – immer, auch nach dem Generieren. Die Bibliothek blendet
          // die Beschreibung im Status „generiert" aus; ihr eigener Kopf ist deshalb verborgen.
          <div key={option.name} className="flex flex-col gap-space-8">
            <div className="flex flex-col gap-space-4">
              <h4 className="m-0 cdx-type-heading-h4 text-text-primary">{option.name}</h4>
              {option.description ? <p className="m-0 cdx-type-body-small text-text-secondary">{option.description}</p> : null}
            </div>
            <Kaufoption layout="compact" headingTag="h4" className="cb-light [&>div:first-child]:hidden" {...option} />
          </div>
        ))}
        <OfferNote wide subject={offer.brand} contact={offer.contact} />
      </div>
    </SidenavSection>
  );
}
