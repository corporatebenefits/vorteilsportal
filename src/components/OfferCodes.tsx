import { Kaufoption, SidenavSection, type KaufoptionProps } from '@cb/ui';
import type { Offer } from '../data/offers';
import { usePortalState } from '../state/portal';
import { useToast } from '../state/toast';

/**
 * Kaufoptionen eines Angebots (je Option ein `.sidebar/kaufoption`, Layout Compact) in der Sidenav. Ablauf nach Regelwerk §4.17: „Generieren"
 * zeigt den Code an derselben Stelle (und kopiert ihn), „kopieren" kopiert erneut, „Zum Shop" führt
 * zum Anbieter. Pro Option nur eine Generierung — der Status bleibt gespeichert.
 */
export function OfferCodes({ offer, className }: { offer: Offer; className?: string }) {
  const { codes, markCodeGenerated } = usePortalState();
  const toast = useToast();

  const options: KaufoptionProps[] = offer.options.map((option, index) => {
    const key = `${offer.id}:${index}`;
    return {
      name: option.name,
      description: option.description,
      code: option.code,
      status: codes[key] ? 'generated' : 'default',
      onStatusChange: () => markCodeGenerated(key),
      onGenerate: () =>
        toast({ variant: 'success', title: 'Vorteilscode generiert', description: `${option.code} – gültig für ${offer.brand}.` }),
      onCopy: () => toast({ variant: 'success', description: 'Code in die Zwischenablage kopiert.' }),
      onShop: () =>
        toast({
          variant: 'info',
          description: `Der Onlineshop von ${offer.brand} öffnet sich im Portal in einem neuen Tab. In dieser Vorschau werden keine externen Seiten geöffnet.`,
        }),
    };
  });

  return (
    <SidenavSection title="Angebot nutzen" className={className}>
      <div className="flex flex-col gap-space-24">
        {options.map((option) => (
          <Kaufoption key={option.name} layout="compact" headingTag="h4" {...option} />
        ))}
      </div>
    </SidenavSection>
  );
}
