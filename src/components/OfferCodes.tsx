import { SidebarKaufoptionen, type KaufoptionProps } from '@cb/ui';
import type { Offer } from '../data/offers';
import { usePortalState } from '../state/portal';
import { useToast } from '../state/toast';

/**
 * `sidebar/kaufoptionen` mit den Codes eines Angebots. Ablauf nach Regelwerk §4.17: „Generieren"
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
          description: `Hier geht es im fertigen Portal zu ${offer.website}. Der Prototyp öffnet keine externen Seiten.`,
        }),
    };
  });

  return (
    <SidebarKaufoptionen
      className={className}
      title="Ihre Vorteilscodes"
      subtitle="Bei der Bestellung auf der Anbieterseite eingeben"
      options={options}
    />
  );
}
