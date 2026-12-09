import { useId } from 'react';
import { Kaufoption, type KaufoptionProps } from '@cb/ui';
import { cn } from '../lib/cn';
import type { Offer } from '../data/offers';
import { usePortalState } from '../state/portal';
import { useToast } from '../state/toast';

/**
 * Vorteilscodes eines Angebots: Titel + Untertitel und je Option eine `Kaufoption` (Compact, Erklärtext
 * bleibt nach dem Generieren stehen), Abstand `space/24` — seit @cb/ui 0.6 ersetzt das das entfernte
 * Bündel `sidebar/kaufoptionen`. Ablauf nach Regelwerk §4.17: „Generieren"
 * zeigt den Code an derselben Stelle (und kopiert ihn), „kopieren" kopiert erneut, „Zum Shop" führt
 * zum Anbieter. Pro Option nur eine Generierung — der Status bleibt gespeichert.
 */
export function OfferCodes({ offer, className }: { offer: Offer; className?: string }) {
  const { codes, markCodeGenerated } = usePortalState();
  const toast = useToast();
  const titleId = useId();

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
    <section aria-labelledby={titleId} className={cn('flex flex-col gap-space-24', className)}>
      <div className="flex flex-col gap-space-4">
        <h3 id={titleId} className="m-0 cdx-type-heading-h4 text-text-primary">
          Ihre Vorteilscodes
        </h3>
        <p className="cdx-type-body-small text-text-secondary">Bei der Bestellung auf der Anbieterseite eingeben</p>
      </div>
      <div className="flex flex-col gap-space-24">
        {options.map((option, index) => (
          <Kaufoption key={index} keepDescription descriptionSize="small" {...option} />
        ))}
      </div>
    </section>
  );
}
